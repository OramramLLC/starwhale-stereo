# Whalesong · The Pod

Draw a melody in the sky. A whale answers, and a calf stays to keep singing it.

## Build & Test

Requires Node.js (zero external npm dependencies):

```sh
node source/build.cjs
```

This builds:
- `Whalesong-Pod.html` — standalone single-file offline HTML edition
- `dist/` — static PWA bundle (`index.html`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, and `icons/`)

Run tests:

```sh
node source/test/code.test.cjs
node source/test/answer.test.cjs
```

## Install on Phone (PWA)

Open the hosted HTTPS URL on mobile:
- **iOS Safari:** Tap **Share -> Add to Home Screen**
- **Android Chrome:** Tap **Install app** (or **Add to Home screen**)
