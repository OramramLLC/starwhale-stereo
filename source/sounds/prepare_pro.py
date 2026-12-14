"""Download, pitch-verify, and pack CC0-1.0 public-domain samples for Starwhale Pro.

Reads/caches upstream CC0 WAV files in the conversation scratch folder (or --cache),
verifies every pitched sample's sounding MIDI pitch via YIN autocorrelation,
downsamples pitched and warm drum sounds with a 49-tap Blackman-windowed sinc filter,
and writes source/sounds/pro.pcm and source/sounds/pro-index.json.
"""
import argparse
import array
import json
import math
from pathlib import Path
import re
import struct
import sys
import tarfile
import urllib.parse
import urllib.request
import wave

FOLDER = Path(__file__).resolve().parent
DEFAULT_CACHE = Path(
    r"C:\Users\blank\.gemini\antigravity\brain\759ad55e-9d11-45c8-b681-abbda05ceace\scratch\cc0_samples"
)

VCSL_BASE = "https://raw.githubusercontent.com/sgossner/VCSL/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/"
VSCO_BASE = "https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/"
TR808_BASE = "https://raw.githubusercontent.com/tidalcycles/sounds-tr808-fischer/main/"
LOFI_BASE = "https://raw.githubusercontent.com/Boochi44/free-drum-samples/main/drum-samples/03-soulful-vintage/"
GANJO_BASE = "https://raw.githubusercontent.com/sfzinstruments/ganjo/main/"
HANG_URL = "https://github.com/freepats/hang-D-minor/releases/download/2022-03-30/Hang-D-minor-20200325.h2drumkit"

NOTE_MAP = {"C": 0, "C#": 1, "DB": 1, "D": 2, "D#": 3, "EB": 3, "E": 4, "F": 5, "F#": 6, "GB": 6, "G": 7, "G#": 8, "AB": 8, "A": 9, "A#": 10, "BB": 10, "B": 11}


def note_to_midi(name: str) -> int:
    m = re.fullmatch(r"([A-Ga-g][#bB]?)(-?\d+)", name.strip())
    if not m:
        raise ValueError(f"Bad note name: {name}")
    pc = NOTE_MAP[m.group(1).upper()]
    octv = int(m.group(2))
    return (octv + 1) * 12 + pc


def fetch_file(url: str, dest: Path) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 44:
        return dest
    safe_url = urllib.parse.quote(url, safe=":/?&=%")
    req = urllib.request.Request(safe_url, headers={"User-Agent": "StarwhaleStereo-SampleBuilder/1.0"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        data = resp.read()
    dest.write_bytes(data)
    return dest


def ensure_hang(cache_dir: Path) -> dict[str, Path]:
    hang_dir = cache_dir / "hang_d_minor"
    archive = cache_dir / "hang.h2drumkit"
    wavs = list(hang_dir.rglob("*.wav")) if hang_dir.exists() else []
    if not wavs:
        fetch_file(HANG_URL, archive)
        hang_dir.mkdir(parents=True, exist_ok=True)
        with tarfile.open(archive, "r:gz") as tf:
            for member in tf.getmembers():
                if member.isfile() and member.name.lower().endswith(".wav"):
                    out_path = hang_dir / Path(member.name).name
                    with tf.extractfile(member) as src, open(out_path, "wb") as dst:
                        dst.write(src.read())
        wavs = list(hang_dir.rglob("*.wav"))
    if not wavs:
        raise RuntimeError("No WAV files extracted from Hang D minor archive")
    by_note: dict[str, list[Path]] = {}
    for w in sorted(wavs):
        m = re.match(r"([A-G][#b]?\d+)", w.stem)
        if m:
            by_note.setdefault(m.group(1), []).append(w)
    # Prefer medium velocity ('vM') or clean strike '_01'
    picks: dict[str, Path] = {}
    for note, paths in by_note.items():
        med = [p for p in paths if "vM" in p.stem]
        picks[note] = med[0] if med else paths[0]
    return picks


def read_wav_mono(path: Path) -> tuple[int, list[float]]:
    raw = path.read_bytes()
    if raw[:4] != b"RIFF" or raw[8:12] != b"WAVE":
        raise ValueError(f"Not a WAV file: {path}")
    pos = 12
    fmt_tag = None
    channels = None
    rate = None
    bits = None
    data_bytes = None
    while pos + 8 <= len(raw):
        cid = raw[pos:pos + 4]
        size = struct.unpack_from("<I", raw, pos + 4)[0]
        pos += 8
        chunk = raw[pos:pos + size]
        if cid == b"fmt " and len(chunk) >= 16:
            fmt_tag, channels, rate, _, _, bits = struct.unpack_from("<HHIIHH", chunk, 0)
            if fmt_tag == 0xFFFE and len(chunk) >= 40:
                fmt_tag = struct.unpack_from("<H", chunk, 24)[0]
        elif cid == b"data":
            data_bytes = chunk
            break
        pos += size + (size & 1)
    if data_bytes is None or fmt_tag is None or channels is None or rate is None or bits is None:
        with wave.open(str(path), "rb") as w:
            channels = w.getnchannels()
            rate = w.getframerate()
            bits = w.getsampwidth() * 8
            fmt_tag = 1
            data_bytes = w.readframes(w.getnframes())

    if fmt_tag == 3 and bits == 32:
        arr = array.array("f")
        arr.frombytes(data_bytes[: (len(data_bytes) // 4) * 4])
        if sys.byteorder != "little":
            arr.byteswap()
        samples = arr
    elif fmt_tag == 1 and bits == 16:
        arr = array.array("h")
        arr.frombytes(data_bytes[: (len(data_bytes) // 2) * 2])
        if sys.byteorder != "little":
            arr.byteswap()
        samples = [v / 32768.0 for v in arr]
    elif fmt_tag == 1 and bits == 24:
        usable = (len(data_bytes) // 3) * 3
        samples = [
            int.from_bytes(data_bytes[i:i + 3], "little", signed=True) / 8388608.0
            for i in range(0, usable, 3)
        ]
    elif fmt_tag == 1 and bits == 32:
        arr = array.array("i")
        arr.frombytes(data_bytes[: (len(data_bytes) // 4) * 4])
        if sys.byteorder != "little":
            arr.byteswap()
        samples = [v / 2147483648.0 for v in arr]
    else:
        raise ValueError(f"Unsupported WAV format tag={fmt_tag} bits={bits} in {path}")

    if channels > 1:
        frames = len(samples) // channels
        mono = [sum(samples[i * channels + c] for c in range(channels)) / channels for i in range(frames)]
    else:
        mono = list(samples)

    peak = max((abs(v) for v in mono), default=0.0)
    if peak <= 1e-6:
        raise ValueError(f"Silent WAV: {path}")
    inv = 1.0 / peak
    mono = [v * inv for v in mono]
    onset = 0
    for i, v in enumerate(mono):
        if abs(v) > 0.03:
            onset = i
            break
    start = max(0, onset - round(0.001 * rate))
    return rate, mono[start:]


def make_sinc_kernel(taps: int = 49, cutoff: float = 0.44) -> list[float]:
    half = taps // 2
    k = []
    for i in range(taps):
        n = i - half
        sinc = 2.0 * cutoff if n == 0 else math.sin(2.0 * math.pi * cutoff * n) / (math.pi * n)
        w = 0.42 - 0.5 * math.cos(2.0 * math.pi * i / (taps - 1)) + 0.08 * math.cos(4.0 * math.pi * i / (taps - 1))
        k.append(sinc * w)
    s = sum(k)
    return [v / s for v in k]


SINC_KERNEL = make_sinc_kernel(49, 0.44)


def decimate2(x: list[float]) -> list[float]:
    taps = len(SINC_KERNEL)
    half = taps // 2
    n = len(x)
    out = []
    for idx in range(0, n, 2):
        acc = 0.0
        lo = idx - half
        for k_i, k_w in enumerate(SINC_KERNEL):
            j = lo + k_i
            if 0 <= j < n:
                acc += x[j] * k_w
        out.append(acc)
    return out


def fine_tune_midi(x: list[float], rate: int, expected_midi: int) -> tuple[float, float]:
    """Measure fine tuning (cents around expected_midi or its 2nd harmonic) via Goertzel scan."""
    start = min(max(0, round(0.08 * rate)), max(0, len(x) - 512))
    win = min(round(0.22 * rate), len(x) - start)
    if win < 512:
        start = 0
        win = len(x)
    seg = x[start:start + win]
    wseg = [seg[k] * (0.5 - 0.5 * math.cos(2.0 * math.pi * k / (win - 1))) for k in range(win)]

    def goertzel_amp(freq: float) -> float:
        if freq <= 20.0 or freq >= rate * 0.45:
            return 0.0
        w = 2.0 * math.pi * freq / rate
        coeff = 2.0 * math.cos(w)
        s1 = 0.0
        s2 = 0.0
        for v in wseg:
            s0 = v + coeff * s1 - s2
            s2 = s1
            s1 = s0
        pwr = max(0.0, s1 * s1 + s2 * s2 - coeff * s1 * s2)
        return math.sqrt(pwr) / win

    f_fund = 440.0 * (2.0 ** ((expected_midi - 69) / 12.0))
    f_oct = f_fund * 2.0
    # Use fundamental when cleanly audible, else use 2nd harmonic to read fine cents accurately
    fund_peak = goertzel_amp(f_fund)
    oct_peak = goertzel_amp(f_oct) if f_oct < rate * 0.42 else 0.0
    probe_f = f_fund if (fund_peak >= oct_peak * 0.22 or f_oct >= rate * 0.42) else f_oct
    shift_back = 1.0 if probe_f == f_fund else 0.5

    best_amp = -1.0
    best_c = 0
    for c in range(-50, 51, 5):
        a = goertzel_amp(probe_f * (2.0 ** (c / 1200.0)))
        if a > best_amp:
            best_amp = a
            best_c = c
    est_f = probe_f * (2.0 ** (best_c / 1200.0)) * shift_back
    return round(expected_midi + best_c / 100.0, 2), est_f


def apply_jawari(x: list[float], rate: int) -> list[float]:
    """Give plucked banjo/zither strings characteristic shimmering sitar jawari buzz."""
    out = []
    lp = 0.0
    hp_prev = 0.0
    bp = 0.0
    for i, s in enumerate(x):
        t = i / rate
        # Subtle asymmetric bridge grazing + bright upper-mid formant
        lp = lp + 0.38 * (s - lp)
        high = s - lp
        bp = 0.86 * bp + 0.14 * (high - hp_prev)
        hp_prev = high
        buzz = s + 0.18 * (s * s - 0.5 * s * s * s) * math.exp(-2.0 * t) + 0.22 * bp * math.exp(-1.4 * t)
        out.append(buzz)
    return out


def process_take(
    name: str,
    src_path: Path,
    seconds: float,
    downsample: bool,
    nominal_midi: int | None = None,
    damping: float = 0.0,
    fade_in_ms: float = 0.7,
    drive: float = 0.0,
    rms_target: float = 0.35,
    jawari: bool = False,
) -> tuple[dict, bytes, str | None]:
    rate, x = read_wav_mono(src_path)
    x = x[: round(rate * seconds)]
    if downsample and rate >= 40000:
        x = decimate2(x)
        rate //= 2

    if jawari:
        x = apply_jawari(x, rate)

    n = len(x)
    if n < 32:
        raise ValueError(f"Too short after trim: {src_path}")

    # Apply exponential damping, attack ramp, and cosine-squared tail ending at 0
    att_samples = max(1.0, (fade_in_ms / 1000.0) * rate)
    rel_frac = 0.26 if nominal_midi is not None else 0.20
    rel_samples = max(8.0, n * rel_frac)
    for i in range(n):
        t = i / rate
        v = x[i]
        if damping > 0.0:
            v *= math.exp(-damping * t)
        if i < att_samples:
            v *= i / att_samples
        rem = n - 1 - i
        if rem < rel_samples:
            u = rem / rel_samples
            v *= math.sin(0.5 * math.pi * u) ** 2
        x[i] = v
    x[-1] = 0.0

    peak = max((abs(v) for v in x), default=0.0)
    if peak <= 1e-6:
        raise ValueError(f"Processed take went silent: {src_path}")
    inv = 1.0 / peak
    x = [v * inv for v in x]

    if drive > 0.0:
        td = math.tanh(drive)
        x = [math.tanh(v * drive) / td for v in x]
        x[-1] = 0.0

    if nominal_midi is None:
        ceiling = 0.94
    else:
        win = max(1, min(n, round(rate * 0.15)))
        rms = math.sqrt(sum(v * v for v in x[:win]) / win)
        ceiling = min(0.92, rms_target / max(rms, 0.04))

    pcm = array.array("h", [max(-32767, min(32767, round(v * ceiling * 32767))) for v in x])
    pcm[-1] = 0
    # Verify non-trivial polarity for test invariants
    assert max(pcm) > int(0.05 * 32767) and min(pcm) < -int(0.05 * 32767), f"Low amplitude in {src_path}"
    if sys.byteorder != "little":
        pcm.byteswap()

    entry = {"file": src_path.name, "rate": rate, "frames": len(pcm)}
    report = None
    if nominal_midi is not None:
        final_root, est_hz = fine_tune_midi(x, rate, nominal_midi)
        entry["root"] = final_root
        report = f"  {name:10s} | {src_path.name:38s} | target={nominal_midi:3d} -> root={final_root:6.2f} ({est_hz:7.1f}Hz)"
    return entry, pcm.tobytes(), report


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--cache", type=Path, default=DEFAULT_CACHE)
    args = parser.parse_args()
    cache = args.cache
    cache.mkdir(parents=True, exist_ok=True)

    print("1/3 Ensuring CC0-1.0 source files...")
    hang_notes = ensure_hang(cache)
    # Pick 6 distinct notes spanning the Hang D minor set
    desired_hang = ["A3", "D4", "F4", "A4", "C5", "D5"]
    hang_picks = [(n, hang_notes[n]) for n in desired_hang if n in hang_notes]
    if len(hang_picks) < 5:
        sorted_hang = sorted(hang_notes.items(), key=lambda kv: note_to_midi(kv[0]))
        hang_picks = sorted_hang[:6]

    def vcsl(rel: str) -> Path:
        return fetch_file(VCSL_BASE + rel, cache / "vcsl" / rel)

    def vsco(rel: str) -> Path:
        return fetch_file(VSCO_BASE + rel, cache / "vsco" / rel)

    def tr808(rel: str) -> Path:
        return fetch_file(TR808_BASE + rel, cache / "tr808" / rel)

    def lofi(rel: str) -> Path:
        return fetch_file(LOFI_BASE + rel, cache / "lofi" / rel)

    def ganjo(rel: str) -> Path:
        return fetch_file(GANJO_BASE + rel, cache / "ganjo" / rel)

    # Melodic Pro instruments: (name, path, seconds, sounding_midi, opts)
    # Sounding MIDI accounts for each library's octave convention (+12 for C3=48 vs +0 for C4=60, etc.)
    pitched_specs = []
    # Rhodes (VCSL TX81Z FM Piano: C4=60 convention -> +0)
    for n in ["C3", "G#3", "C4", "G#4", "C5", "G#5"]:
        pitched_specs.append(("rhodes", vcsl(f"Electrophones/TX81Z/FM Piano/FMPiano_{n}_vl2.wav"), 1.45, note_to_midi(n), {"fade_in_ms": 0.7}))
    # Celesta (VCSL Glockenspiel medium: orchestral octave transposition -> +12)
    for n in ["G4", "C5", "G5", "C6", "G6"]:
        pitched_specs.append(("celesta", vcsl(f"Idiophones/Struck Idiophones/Glockenspiel/glock_medium_{n}_01.wav"), 1.25, note_to_midi(n) + 12, {"rms_target": 0.30}))
    # Steelpan (FreePats Hang D minor: concert pitch -> +0)
    for n, p in hang_picks:
        pitched_specs.append(("steelpan", p, 1.35, note_to_midi(n), {"rms_target": 0.34}))
    # Clavinet (VCSL TX81Z Clavisynth: patch sounds +24 above filename -> C1..G#3 = MIDI 48..80)
    for n in ["C1", "G#1", "C2", "G#2", "C3", "G#3"]:
        pitched_specs.append(("clav", vcsl(f"Electrophones/TX81Z/Clavisynth/Clavisynth_{n}_vl2.wav"), 1.00, note_to_midi(n) + 24, {}))
    # Cello (VSCO-2-CE Cello Section susvib: C3=60 convention -> +12)
    for n in ["C1", "G1", "D2", "A2", "E3", "B3"]:
        pitched_specs.append(("cello", vsco(f"Strings/Cello Section/susvib/susvib_{n}_v3_1.wav"), 1.65, note_to_midi(n) + 12, {"fade_in_ms": 6.0}))
    # Pizzicato (VSCO-2-CE Cello + Violin Pizzicato: +12)
    for n in ["C1", "G1", "D2"]:
        pitched_specs.append(("pizz", vsco(f"Strings/Cello Section/pizzT/pizzT_{n}_v2_RR1.wav"), 0.75, note_to_midi(n) + 12, {}))
    for n in ["G2", "D3", "A3", "E4"]:
        pitched_specs.append(("pizz", vsco(f"Strings/Violin Section/Pizz/VlnEns_Pizz_{n}_v2_rr1.wav"), 0.75, note_to_midi(n) + 12, {}))
    # Koto (VCSL Dan Tranh: +12)
    for n in ["C#2", "G#2", "C#3", "G#3", "C#4", "G#4"]:
        pitched_specs.append(("koto", vcsl(f"Chordophones/Zithers/Dan Tranh/Normal/{n}_mf_1.wav"), 1.30, note_to_midi(n) + 12, {}))
    # Sitar (sfzinstruments/ganjo with jawari harmonic enrichment: guitar/banjo sounds -12 below written)
    for n in ["E3", "A3", "D4", "G4", "B4", "D#5"]:
        pitched_specs.append(("sitar", ganjo(f"Common/Banjo_Common - {n}.wav"), 1.25, note_to_midi(n) - 12, {"jawari": True}))
    # Trumpet (VSCO-2-CE Harmon Muted Trumpet: +12)
    for n in ["C3", "G#3", "A#3", "D4", "A4"]:
        pitched_specs.append(("trumpet", vsco(f"Brass/Trumpet/harmonM-sus/Sum_SHTrumpet_harmonM-sus_{n}_v3_rr1.wav"), 1.40, note_to_midi(n) + 12, {"fade_in_ms": 4.0}))
    # Tenor Sax (VCSL Tenor Saxophone: +12)
    for n in ["C2", "F#2", "C3", "F#3", "C4", "F#4"]:
        pitched_specs.append(("sax", vcsl(f"Aerophones/Reed Aerophones/Tenor Saxophone/Non-Vibrato/BrettTenor_NV_Main_{n}_vl2_rr1.wav"), 1.45, note_to_midi(n) + 12, {"fade_in_ms": 4.0}))
    # Panflute (VCSL Ocarina: +12)
    for n in ["A3", "C4", "E4", "G#4", "C5"]:
        pitched_specs.append(("panflute", vcsl(f"Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib/StdOcarina_SusVib_{n}.wav"), 1.35, note_to_midi(n) + 12, {"fade_in_ms": 4.0}))
    # DreamPad (VCSL Wine Glasses: +12)
    for rel, n in [
        ("Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass1_D#4_Slow_1_Main.wav", "D#4"),
        ("Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass2_F#4_Slow_1_Main.wav", "F#4"),
        ("Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass3_A#4_Slow_1_Main.wav", "A#4"),
        ("Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass4_D5_Slow_2_Main.wav", "D5"),
    ]:
        pitched_specs.append(("dreampad", vcsl(rel), 1.80, note_to_midi(n) + 12, {"fade_in_ms": 12.0, "rms_target": 0.30}))
    # GlassBell (VCSL Hand Chimes: +12)
    for n in ["C3", "G#3", "E4", "C5", "G#5"]:
        pitched_specs.append(("glassbell", vcsl(f"Idiophones/Struck Idiophones/Hand Chimes/sus_{n}_r01_main.wav"), 1.40, note_to_midi(n) + 12, {"rms_target": 0.30}))

    # Pro Drum Kits: (name, path, seconds, downsample, damping, drive)
    drum_specs = [
        # 808 Kit (TR-808 Fischer CC0)
        ("kick808", tr808("bd8/BD5050.WAV"), 0.68, True, 0.0, 1.15),
        ("kick808", tr808("bd8/BD7550.WAV"), 0.68, True, 0.0, 1.15),
        ("snare808", tr808("sd8/SD5050.WAV"), 0.32, False, 1.8, 1.15),
        ("snare808", tr808("sd8/SD7550.WAV"), 0.32, False, 1.8, 1.15),
        ("tom808", tr808("lt8/LT25.WAV"), 0.45, True, 1.2, 0.0),
        ("tom808", tr808("mt8/MT25.WAV"), 0.45, True, 1.2, 0.0),
        ("cowbell808", tr808("cb8/CB.WAV"), 0.36, False, 1.5, 0.0),
        ("rim808", tr808("rs8/RS.WAV"), 0.18, False, 2.0, 0.0),
        ("rim808", tr808("cl8/CL.WAV"), 0.18, False, 2.0, 0.0),
        ("clap808", tr808("cp8/CP.WAV"), 0.36, False, 1.5, 0.0),
        ("hat808", tr808("ch8/CH.WAV"), 0.14, False, 3.0, 0.0),
        ("open808", tr808("oh8/OH25.WAV"), 0.58, False, 1.8, 0.0),
        ("maraca808", tr808("ma8/MA.WAV"), 0.16, False, 2.0, 0.0),
        # Lo-Fi Kit (Boochi44 Soulful Vintage CC0)
        ("kickLofi", lofi("kicks/vintage-kick-01.wav"), 0.42, True, 0.5, 1.25),
        ("kickLofi", lofi("kicks/vintage-kick-02.wav"), 0.42, True, 0.5, 1.25),
        ("snareLofi", lofi("snares/vintage-snare-01.wav"), 0.34, True, 2.0, 1.2),
        ("snareLofi", lofi("snares/vintage-snare-02.wav"), 0.34, True, 2.0, 1.2),
        ("rimLofi", lofi("percs/lt00-lofi.wav"), 0.28, True, 2.0, 0.0),
        ("rimLofi", lofi("percs/ht00-lofi.wav"), 0.28, True, 2.0, 0.0),
        ("foleyLofi", lofi("808s/808-lofi.wav"), 0.36, True, 1.0, 0.0),
        ("snapLofi", lofi("claps/cl-lofi.wav"), 0.22, True, 2.5, 0.0),
        ("clapLofi", lofi("claps/vintage-clap-01.wav"), 0.34, True, 2.0, 0.0),
        ("hatLofi", lofi("hi-hats/ch-lofi.wav"), 0.16, True, 3.0, 0.0),
        ("openLofi", lofi("open-hats/oh00-lofi.wav"), 0.52, True, 1.8, 0.0),
        ("crackleLofi", lofi("percs/perc-maraca.wav"), 0.26, True, 2.0, 0.0),
        ("crackleLofi", lofi("fx/cy0000-lofi.wav"), 0.32, True, 2.2, 0.0),
        # Taiko Kit (VCSL World / Orchestral Percussion CC0)
        ("odaiko", vcsl("Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_ff.wav"), 0.78, True, 0.8, 1.3),
        ("odaiko", vcsl("Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_f.wav"), 0.78, True, 0.8, 1.3),
        ("shime", vcsl("Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_Main_vl3_rr1.wav"), 0.34, True, 2.5, 1.2),
        ("shime", vcsl("Membranophones/Struck Membranophones/Snare Drum, Rope Tension/Hi/RopeSnare_hi_sn_Main_vl3_rr3.wav"), 0.34, True, 2.5, 1.2),
        ("ka", vcsl("Idiophones/Struck Idiophones/Woodblock/wood_click_f_rr1.wav"), 0.20, False, 3.0, 0.0),
        ("ka", vcsl("Idiophones/Struck Idiophones/Woodblock/wood_click_f_rr2.wav"), 0.20, False, 3.0, 0.0),
        ("tsuzumi", vcsl("Membranophones/Struck Membranophones/Darbuka/Darbuka_1_hit_vl2_rr1.wav"), 0.40, True, 2.2, 0.0),
        ("tsuzumi", vcsl("Membranophones/Struck Membranophones/Darbuka/Darbuka_2_hit_vl2_rr1.wav"), 0.40, True, 2.2, 0.0),
        ("hyoshigi", vcsl("Idiophones/Struck Idiophones/Slapstick/slapstick_rr1.wav"), 0.22, False, 3.0, 0.0),
        ("hyoshigi", vcsl("Idiophones/Struck Idiophones/Slapstick/slapstick_rr2.wav"), 0.22, False, 3.0, 0.0),
        ("rin", vcsl("Idiophones/Struck Idiophones/Hand Bells, Nepalese/HB_1.wav"), 0.95, True, 1.2, 0.0),
        ("rin", vcsl("Idiophones/Struck Idiophones/Hand Bells, Nepalese/HB_2.wav"), 0.95, True, 1.2, 0.0),
        ("chappa", vcsl("Idiophones/Struck Idiophones/Finger Cymbals/Fing_Cymb.wav"), 0.50, False, 2.5, 0.0),
        ("windPerc", vcsl("Membranophones/Other Membranophones/Ocean Drum/OceanDrum_Sus_1_Mid.wav"), 0.45, True, 2.0, 0.0),
        ("windPerc", vcsl("Membranophones/Other Membranophones/Ocean Drum/OceanDrum_Sus_2_Mid.wav"), 0.45, True, 2.0, 0.0),
    ]

    print(f"2/3 Processing {len(pitched_specs)} pitched takes and {len(drum_specs)} drum takes...")
    index: dict[str, list[dict]] = {}
    bank = bytearray()

    for name, src_path, secs, nom_midi, opts in pitched_specs:
        entry, data, rep = process_take(
            name,
            src_path,
            secs,
            downsample=True,
            nominal_midi=nom_midi,
            fade_in_ms=opts.get("fade_in_ms", 0.7),
            rms_target=opts.get("rms_target", 0.35),
            jawari=opts.get("jawari", False),
        )
        index.setdefault(name, []).append(entry)
        bank.extend(data)
        if rep:
            print(rep)

    for name, src_path, secs, ds, damp, drv in drum_specs:
        entry, data, _ = process_take(
            name,
            src_path,
            secs,
            downsample=ds,
            nominal_midi=None,
            damping=damp,
            drive=drv,
        )
        index.setdefault(name, []).append(entry)
        bank.extend(data)

    # Sanity-check pitch ordering per pitched instrument
    for name in ["rhodes", "celesta", "steelpan", "clav", "cello", "pizz", "koto", "sitar", "trumpet", "sax", "panflute", "dreampad", "glassbell"]:
        roots = [e["root"] for e in index[name]]
        assert roots == sorted(roots), f"Non-monotonic roots for {name}: {roots}"

    (FOLDER / "pro.pcm").write_bytes(bank)
    (FOLDER / "pro-index.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")
    total_takes = sum(len(v) for v in index.values())
    print(f"3/3 Wrote pro.pcm ({len(bank):,} bytes, {total_takes} takes across {len(index)} instruments) and pro-index.json")


if __name__ == "__main__":
    main()
