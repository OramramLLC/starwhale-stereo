# Whalesong sound bank

The 92 source recordings come from the [Versilian Community Sample Library](https://github.com/sgossner/VCSL/tree/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e) by Versilian Studios and contributors, released under [CC0 1.0](https://github.com/sgossner/VCSL/blob/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/LICENSE).

* The acoustic kit uses recorded bass drum, modern snare, toms, conga and quinto, cross-stick and rimshot, claps, open and closed hats, and shakers. A synthesized low drum resonance reinforces the recorded kick.
* Reef combines frame drum, cajón, slit drum, bongos, claves, claps, tambourine and shakers.
* The four pitched instruments use Steinway B grand piano, soft mallet vibraphone, concert harp and marimba recordings at multiple pitches.

## Offline build

`index.json` lists original filenames, sample rates, lengths and sounding MIDI pitches, in the order the mono 16-bit little-endian takes appear in `instruments.pcm`. Keep both files together. The normal Node build packs them into the game, trailer and PWA. Playback decodes each take on demand and shares its buffer between notes within an audio context.

## Optional regeneration

To recreate the processed bank, provide the WAVs named in the index from the linked revision of VCSL. Run this from the project root with Python 3.12 and NumPy installed.

```sh
python source/sounds/prepare.py /path/to/VCSL
node source/build.cjs
node source/test/instruments.test.cjs
```

The preparation script folds the recordings to mono, trims leading silence, shapes attack and decay, adjusts levels and filters the pitched sounds before downsampling them to 22.05 kHz. Drums retain their original 44.1 or 48 kHz rates. The harp roots include small tuning corrections.

