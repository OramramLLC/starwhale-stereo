"""Repack the licensed recordings using Python 3.12, numpy and imageio-ffmpeg.

Pass a folder containing the original recordings and the unpacked FreePats
FSBS Clean #1 small FLAC bank. Track filenames may vary, hashes must match.
"""
import audioop
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

import imageio_ffmpeg
import numpy as np

OUT = Path(__file__).parent
RATE = 32000


def decode(path, channels, rate, start, seconds):
    data = subprocess.check_output([
        imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-ss", str(start),
        "-i", str(path), "-t", str(seconds), "-ac", str(channels),
        "-ar", str(rate), "-f", "f32le", "-"
    ])
    return np.frombuffer(data, "<f4").reshape(-1, channels)


def pack_loops(folder):
    tracks = json.loads((OUT / "loops.json").read_text())
    files = {hashlib.sha256(p.read_bytes()).hexdigest(): p
             for p in folder.rglob("*") if p.suffix.lower() in (".wav", ".mp3", ".m4a")}
    bank = bytearray()
    for track in tracks:
        length = round(RATE * 240 * track["bars"] / track["bpm"] / 2) * 2
        # Blend into the pre-roll so the downbeat transient stays intact.
        overlap = 256
        audio = decode(files[track["sha256"]], 2, RATE, track["start"] - overlap / RATE,
                       (length + overlap) / RATE + .05)
        loop = audio[overlap:overlap + length].copy()
        assert len(loop) == length
        w = np.linspace(0, 1, overlap)[:, None]
        loop[-overlap:] += (audio[:overlap] - loop[-overlap:]) * w
        loop *= min(.92 / np.max(np.abs(loop)), .15 / loop.std())
        for channel in loop.T:
            pcm = np.rint(channel * 32767).astype("<i2").tobytes()
            bank.extend(audioop.lin2adpcm(pcm, 2, None)[0])
    (OUT / "loops.adpcm").write_bytes(bank)


def pack_guitar(folder):
    sfz = next(folder.rglob("EGuitarFSBS-clean bridge small 20260807.sfz"))
    index, bank = [], bytearray()
    for root, sample in re.findall(r"pitch_keycenter=(\d+)[^<]*?sample=(\S+)", sfz.read_text()):
        path = sfz.parent / sample
        wave = decode(path, 1, 24000, 0, 3.2)[:, 0].copy()
        wave *= min(.94 / np.max(np.abs(wave)), .26 / wave[:12000].std())
        wave[-2400:] *= np.linspace(1, 0, 2400)
        index.append(dict(file=path.name, root=int(root), rate=24000, frames=len(wave),
                          sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
        bank.extend(np.rint(wave * 32767).astype("<i2").tobytes())
    assert len(index) == 13
    (OUT / "guitars.pcm").write_bytes(bank)
    (OUT / "guitars.json").write_text(json.dumps({"bridge": index}, indent=2) + "\n")


if __name__ == "__main__":
    pack_loops(Path(sys.argv[1]))
    pack_guitar(Path(sys.argv[1]))
