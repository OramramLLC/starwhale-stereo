"""Optional sound-design step. Run with a folder of the original VCSL WAVs.
The normal game build only reads the finished PCM and its index.
"""
import json
from pathlib import Path
import sys
import wave

import numpy as np

folder = Path(__file__).parent
originals = {f.name: f for f in Path(sys.argv[1]).rglob("*.wav")}
index = {}
bank = bytearray()


def read(file):
    with wave.open(str(originals[file])) as w:
        rate = w.getframerate()
        raw = w.readframes(w.getnframes())
        if w.getsampwidth() == 3:
            b = np.frombuffer(raw, "u1").reshape(-1, 3).astype("i4")
            pcm = (b[:, 0] + b[:, 1]*256 + b[:, 2]*65536) << 8
        else:
            assert w.getsampwidth() == 2
            pcm = np.frombuffer(raw, "<i2")
        x = pcm.reshape(-1, w.getnchannels()).mean(axis=1)
    x /= np.max(np.abs(x))
    onset = int(np.argmax(abs(x) > .035))
    return rate, x[max(0, onset-round(.001*rate)):]


def add(name, stem, seconds, root=None, damping=0):
    file = stem + ".wav"
    rate, x = read(file)
    x = x[:round(rate*seconds)]
    if root is not None:
        # The pitched instruments have little energy above 10 kHz.
        assert rate == 44100
        taps = np.sinc(np.arange(-48, 49)*.45)*np.blackman(97)
        x = np.convolve(x, taps/taps.sum(), "same")[::2]
        rate //= 2
    t = np.arange(len(x))/rate
    if name == "kick":
        # Keep the attack and wood of the concert drum. Reinforce the short
        # head resonance, with enough second harmonic to read on small speakers.
        phase = 2*np.pi*(51*t + 1.32*(1-np.exp(-48*t)) + .48*(1-np.exp(-350*t)))
        head = np.sin(phase) + .26*np.sin(2*phase+.25)*np.exp(-12*t)
        x = .78*x*np.exp(-14*t) + .84*head*np.exp(-9*t)
        x += .56*np.diff(x, prepend=0)*np.exp(-90*t)
    elif name in ("shaker", "sand"):
        # Remove handling rumble.
        kernel = np.hanning(131)
        x -= np.convolve(x, kernel/kernel.sum(), "same")
    x *= np.exp(-damping*t)
    x *= np.minimum(1, t/.00065)
    release = seconds*(.28 if root is not None else .2)
    x *= np.sin(np.pi/2*np.clip((t[-1]-t)/release, 0, 1))**2
    x /= max(abs(x))
    if root is None:
        drive = 1.42 if name in ("kick", "snare", "ghost", "cajon") else .78
        x = np.tanh(x*drive)/np.tanh(drive)
    # Match the body of neighboring notes without flattening their attacks.
    rms = np.sqrt(np.mean(x[:round(rate*.15)]**2))
    ceiling = .94 if root is None else min(.93, .36/rms)
    if name == "vibes":
        ceiling = min(.92, .31/rms)
    pcm = np.rint(x*ceiling*32767).astype("<i2")
    entry = {"file": file, "rate": rate, "frames": len(pcm)}
    if root is not None:
        entry["root"] = root
    index.setdefault(name, []).append(entry)
    bank.extend(pcm.tobytes())


# Each row is a distinct articulation. Alternate physical strikes where available.
for name, stem, seconds, damping, count in [
    ("kick", "BDrumNew_hit_v5_rr{}_Sum", .51, 0, 2),
    ("snare", "Snare4_HitSN_v4_rr{}_Mid", .45, 3.4, 2),
    ("ghost", "Snare4_HitSN_v2_rr{}_Mid", .29, 5, 2),
    ("floor", "TomL_HitS_v3_rr{}_Mid", .73, 3.7, 2),
    ("rack", "TomH_HitS_v4_rr{}_Mid", .68, 3.9, 2),
    ("conga", "Conga_HitN_v3_rr{}_Sum", .53, 2.8, 2),
    ("quinto", "Quinto_HitN_v3_rr{}_Sum", .47, 2.8, 2),
    ("rim", "Snare4_Xstick_v2_rr{}_Mid", .34, 2, 2),
    ("shot", "Snare4_rimshot_v2_rr{}_Mid", .43, 5, 2),
    ("clap", "Clap_rr{}", .39, 2, 3),
    ("hat", "HiHat_HitC_v3_rr{}_Mid", .23, 6, 2),
    ("tip", "HiHat_HitC_v2_rr{}_Mid", .17, 7, 2),
    ("open", "HiHat_HitO_rr{}_Mid", .87, 3.2, 2),
    ("loose", "HiHat_HitLoose_rr{}_Mid", .34, 8, 2),
    ("shaker", "Mid_ShakerHighFaster_Down_rr{}", .18, 0, 2),
    ("sand", "LShaker_Shake1U_rr{}_Mid", .32, 2.5, 1),
    ("frame", "HDrumL_Hit_v3_rr{}_Sum", .74, 3.3, 2),
    ("cajon", "Cajon_hit1_f_rr{}", .42, 3.8, 2),
    ("log", "LogDrumLo_MedM_v2_rr{}_Sum", .52, 3, 1),
    ("wood", "LogDrumHi_MedM_v2_rr{}_Sum", .5, 3, 1),
    ("bongo", "BongoL_Hit1_v3_rr{}_Mid", .39, 3, 2),
    ("bongoHi", "BongoH_Hit1_v3_rr{}_Mid", .37, 3, 2),
    ("clave", "Claves1_Hit_v2_rr{}_Mid", .26, 2, 1),
    ("tamb", "Tamb1_Hit_v2_rr{}_Mid", .33, 5, 1),
    ("jingles", "Tamb1_Shake_rr{}_Mid", .41, 3, 2),
]:
    for i in range(1, count+1):
        add(name, stem.format(i), seconds, damping=damping)

# Roots are sounding MIDI pitches. The harps are slightly flat and the mallet
# instrument filenames use a different octave convention from the piano.
for m in range(40, 89, 4):
    note = ["C", "E", "G#"][m%12//4] + str(m//12-1)
    add("piano", "JHPiano_NoSus_Close_"+note+"_vl3_rr1", 2.55, m)
for note, m in zip("F2 A2 C3 E3 G3 B3 D4 F4 A4 C5 E5".split(), [53,57,60,64,67,71,74,77,81,84,88]):
    add("vibes", "Vibes_soft_"+note+"_v2_rr1_Main", 2.42, m)
for note, m in zip("A2 E3 G3 B3 D4 F4 A4 C5 E5 G5 B5 D6 F6".split(),
                   [45,51.97,54.92,58.88,61.88,65,68.9,71.89,75.89,78.95,82.92,85.93,88.94]):
    add("harp", "KSHarp_"+note+"_mf1", 2.2, m)
for note, m in zip("F1 C2 G2 B2 F3 C4 G4 B4 F5".split(), [41,48,55,59,65,72,79,83,89]):
    add("marimba", "Marimba_hit_Outrigger_"+note+"_med_01", 1.38, m)

(folder/"instruments.pcm").write_bytes(bank)
(folder/"index.json").write_text(json.dumps(index, indent=2)+"\n", encoding="utf-8")
print(sum(map(len, index.values())), "takes,", len(bank), "bytes")

