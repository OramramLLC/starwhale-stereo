# Starwhale Stereo

Draw a melody in the sky. A whale answers, and a calf stays to keep singing it.

## Backing and grooves

Open the mountain icon and pick a groove under **Backing**. Free players have seven painted worlds with three arrangements each plus **My track**; **Starwhale Pro** adds five more worlds (12 total, 78–170 BPM) and two extra Pro grooves per world (60 arrangements total). Adjust **Tempo (60–180 BPM)** and **Swing** live in the same panel. Changing grooves or tempo keeps the pod and clock running. Switching worlds starts a fresh sky and auto-saves a local pod, as before.

* **On / Off** fades the backing independently of the calves and soloist. **Pause** stops the whole performance.
* **My track** gives you three editable loops outside the six calf slots. Start with Drums, Bass and Keys, or change any of them. Select a loop to write, then choose **Back to track**. Switching to a preset leaves your loops in place.
* Pod links, saved files and WAV exports follow the selected backing. A shared pod includes the custom loops even when another groove is selected. Older pods open with their world's original groove.

## Instruments

All 45 categorized voices (24 Free + 21 Pro, including 6 drum kits) support 1/8, 1/16 and 1/32 grids. Browse voices by family (**Keys**, **Strings**, **Winds**, **Synths**, **Bass**, **Drums**) or jump straight from the category sub-dropdown in Studio or the soloist picker. On phones, open **Grid** for melody or **Drums** for kits. On longer patterns use the bar buttons to switch pages. For live drawing, cycle the rhythm feel with **T** until it reads **1/32**.

Try **Bass rift** at 140 BPM. Play **Wobble** with **0**, then use **E** to move through Growl, Laser and Surge. Try **Riptide** on a calf for distortion and a tempo-synced filter, or adjust **Grind** and **Wah** individually.

Use **+ Drums** in the pod panel and try a beat preset. Switch the same pattern between **Drums** for an acoustic kit, **Reef** for hand percussion, **Electro** for electronic sounds, or Pro kits **808 Kit**, **Lo-Fi Kit**, and **Taiko**. Try **Tidepool** on Reef or **Snare Roll** on Drums. In kit voices with open/closed hats, the lower hat row closes the upper one.

Press **8** for grand piano or **9** for vibraphone while playing a solo. The studio also offers both instruments, plus recorded harp and marimba. Older saved parts keep their instrument assignments. The updated recordings change the sound of some of those parts.

The [sound bank and recording credits](source/sounds/README.md) are included with the source. The game needs no network connection for samples.

## Build & Test

Requires Node.js (zero external npm dependencies):

```sh
node source/build.cjs
```

This builds:
- `Starwhale-Stereo.html` — standalone single-file offline HTML edition
- `Starwhale-Stereo-Trailer.html` — choreographed showcase trailer recorder
- `dist/` — static PWA bundle (`index.html`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, and `icons/`)

Run tests:

```sh
node source/test/code.test.cjs
node source/test/answer.test.cjs
node source/test/instruments.test.cjs
node source/test/expansion.test.cjs
```

## Install on Phone (PWA)

Open the hosted HTTPS URL on mobile:
- **iOS Safari:** Tap **Share -> Add to Home Screen**
- **Android Chrome:** Tap **Install app** (or **Add to Home screen**)
