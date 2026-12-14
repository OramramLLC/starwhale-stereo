# Whalesong sound bank

The original 92 Free recordings come from the [Versilian Community Sample Library](https://github.com/sgossner/VCSL/tree/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e) by Versilian Studios and contributors, released under [CC0 1.0](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/LICENSE).

* The acoustic kit uses recorded bass drum, modern snare, toms, conga and quinto, cross-stick and rimshot, claps, open and closed hats, and shakers. A synthesized low drum resonance reinforces the recorded kick.
* Reef combines frame drum, cajón, slit drum, bongos, claves, claps, tambourine and shakers.
* The four pitched instruments use Steinway B grand piano, soft mallet vibraphone, concert harp and marimba recordings at multiple pitches.

## Starwhale Pro CC0 bank (`pro.pcm` + `pro-index.json`)

The Pro tier adds 114 recordings across 13 melodic voices and 3 drum kits (26 percussion articulations), sourced strictly from **CC0 1.0 Public Domain** sample libraries:

* **Versilian Community Sample Library (`sgossner/VCSL`, CC0 1.0)** — TX81Z FM Piano (`rhodes`), Glockenspiel (`celesta`), TX81Z Clavisynth (`clav`), Dan Tranh (`koto`), Tenor Saxophone (`sax`), Ocarina (`panflute`), Wine Glasses (`dreampad`), Hand Chimes (`glassbell`), and the **Taiko** world percussion kit (concert bass drum, rope-tension snare, woodblock, darbuka, slapstick, Nepalese hand bells, finger cymbals, ocean drum).
* **Versilian Studios Chamber Orchestra Community Edition (`sgossner/VSCO-2-CE`, CC0 1.0)** — Cello section sustain (`cello`), Cello & Violin pizzicato (`pizz`), and Harmon-muted Trumpet (`trumpet`).
* **FreePats Hang in D minor (`freepats/hang-D-minor`, CC0 1.0)** — Recorded Hang handpan (`steelpan`).
* **Ganjo (`sfzinstruments/ganjo`, CC0 1.0)** — Six-string banjo multisamples with *jawari* bridge resonance shaping (`sitar`).
* **TR-808 Sound Sample Set (`tidalcycles/sounds-tr808-fischer`, CC0 1.0)** — Authentic analog Roland TR-808 drum recordings (`808 Kit`).
* **Soulful Vintage (`Boochi44/free-drum-samples`, CC0 1.0)** — Tape-crushed SP-1200/MPC-style drums (`Lo-Fi Kit`).

## Offline build

`index.json` + `instruments.pcm` (Free) and `pro-index.json` + `pro.pcm` (Pro) store original filenames, sample rates, lengths and verified sounding MIDI pitches in the order mono 16-bit little-endian takes appear. Keep each index paired with its PCM file. `pack.cjs` merges both banks cleanly for the standalone HTML game, trailer and PWA build.

## Electric guitars and recorded loops

`guitars.json` and `guitars.pcm` hold 13 mono, 24 kHz notes from [FreePats FSBS Clean #1](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html) (bridge, small FLAC, 2026-08-07). The four tones share these samples and use different processing in Web Audio.

`loops.json` lists original links, SHA-256 hashes, musical estimates and cut points. Preserve the order because saved pod IDs start at 6. Each entry in `loops.adpcm` is 32 kHz stereo, left then right, independent IMA ADPCM predictors starting at zero, high nibble first. The browser decodes the selected loop, time-stretches it with waveform similarity overlap-add and resamples for pitch. It schedules each bar against the same clock used by the sequencer. See [LICENSES.txt](../../LICENSES.txt) for sources.

To regenerate both banks, put the 20 original recordings and the unpacked FreePats bank in one directory. Run `python source/sounds/prepare_recordings.py /path/to/directory` with Python 3.12, NumPy and imageio-ffmpeg. The regular build uses the packed files and needs none of those tools.

## Optional regeneration

To recreate the Free VCSL bank (requires Python 3.12 and NumPy):

```sh
python source/sounds/prepare.py /path/to/VCSL
```

To recreate the Pro CC0 bank (pure Python 3.12 standard library, downloads upstream CC0 WAVs):

```sh
python source/sounds/prepare_pro.py
node source/build.cjs
node source/test/instruments.test.cjs
```

