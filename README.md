# Starwhale Stereo

Draw a melody in the sky. A whale answers, and a calf stays to keep singing it.

## Backing and grooves

Open the mountain icon and pick a groove under **Backing**. Free players have seven painted worlds with three arrangements each plus **My track**; **Starwhale Pro** adds five more worlds (12 total, 78–170 BPM) and two extra Pro grooves per world (60 arrangements total). Adjust **Tempo (60–180 BPM)** and **Swing** live in the same panel. Changing grooves or tempo keeps the pod and clock running. Switching worlds starts a fresh sky and auto-saves a local pod, as before.

* **On / Off** fades the backing independently of the calves and soloist. **Pause** stops the whole performance.
* **My track** gives you three editable loops outside the six calf slots. Start with Drums, Bass and Keys, or change any of them. Select a loop to write, then choose **Back to track**. Switching to a preset leaves your loops in place.
* Pod links, saved files and WAV exports follow the selected backing. A shared pod includes the custom loops even when another groove is selected. Older pods open with their world's original groove.

### Recorded loops

Open **Place → Backing → Recorded loops** to try 20 stereo recordings in any world. Selecting a recording starts it at its source tempo and estimated key, including major or minor. Use **Tempo** for 60–180 BPM in half-beat increments and **Key** for transposition. Live key changes take effect on a bar boundary. Tempo changes restart the clock just as they do for the other grooves.

**Reset** beside Tempo restores just the loop's BPM. **Match source** restores both tempo and key. Muting the backing or reopening a saved pod keeps your edits.

These are four- or eight-bar excerpts. Their internal harmony and rhythmic feel are fixed. Mood and swing change the parts you play over a recording. Keys are estimates, particularly for percussion-heavy or chromatic music. Large speed or pitch changes can introduce audible artifacts. Use Match source as a starting point.

Recorded loops and the four electric guitars are available on Free. Pods with these features or fractional BPM use version 7 links and need an updated player. Previous links still open.

## Instruments

All 49 categorized voices (28 Free + 21 Pro, including 6 drum kits) support 1/8, 1/16 and 1/32 grids. Browse voices by family (**Keys**, **Strings**, **Guitars**, **Winds**, **Synths**, **Bass**, **Drums**) or jump straight from the category sub-dropdown in Studio or the soloist picker. On phones, open **Grid** for melody or **Drums** for kits. On longer patterns use the bar buttons to switch pages. For live drawing, cycle the rhythm feel with **T** until it reads **1/32**.

Choose **Guitars** in Studio or the soloist picker for Clean Electric, Blues Crunch, Heavy Rhythm or Singing Lead. Heavy Rhythm adds a muted fifth. Hold a Singing Lead note to hear its vibrato develop. The original acoustic Guitar remains under **Strings**.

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
node source/test/recordings.test.cjs
```

## Install on Phone (PWA)

Open the hosted HTTPS URL on mobile:
- **iOS Safari:** Tap **Share -> Add to Home Screen**
- **Android Chrome:** Tap **Install app** (or **Add to Home screen**)

## Native Mobile App (Android & iOS)

Starwhale Stereo ships with a Capacitor native wrapper (`com.oramram.starwhalestereo`) for **Android** (`android/`) and **iOS** (`ios/`), bundling `dist/` cleanly with fullscreen immersive visuals, awake screen lock, and iOS `.playback` audio session support (plays even with the hardware mute switch on).

### Quickest Android Install (No Android Studio Needed)

1. Open the repository's **Actions** tab on GitHub and click the latest **Build Native Mobile Apps** run.
2. Download the **Starwhale-Stereo-Android-APK** artifact (`app-release.apk` when the repository signing secrets are configured, or `app-debug.apk` as an unsigned/ephemeral fallback).
3. Transfer or download it onto your Android phone and tap to install (enable *Install unknown apps* if prompted). Signed release APKs use a consistent keystore and auto-incrementing CI `versionCode`, so future updates install in place without uninstalling.

### Local Native Development

```sh
npm install
npm run cap:sync     # rebuilds dist/ and syncs android/ and ios/
npm run cap:android  # opens android/ in Android Studio
npm run cap:ios      # opens ios/App/App.xcodeproj in Xcode (macOS)
```

To regenerate native app icons and splash screens after editing `source/icons.cjs`:

```sh
npm run assets:generate
```

### App Store & Google Play Release

- **Google Play Store (`.aab`):** Generate an upload keystore (`keytool -genkey -v -keystore starwhale.jks ...`) and add `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD` to GitHub repository Secrets. When all four secrets are set, the mobile workflow builds and uploads both a consistently signed `Starwhale-Stereo-Android-APK` (`app-release.apk`) and `Starwhale-Stereo-Android-PlayStore-AAB` (`app-release.aab`) with an auto-incrementing CI `versionCode`.
- **Apple App Store & TestFlight:** Open `ios/App/App.xcodeproj` in Xcode on macOS, set your Apple Developer **Team** under *Signing & Capabilities*, then select **Product -> Archive** to upload to App Store Connect / TestFlight.
