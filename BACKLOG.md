# Starwhale Stereo — v1.1 Backlog

Items deferred out of the strict v1.0 itch.io web launch scope:

- **Iframe canonical share URLs:** When embedded inside itch.io or other third-party iframes (`window.self !== window.top`), copy `<meta name="whalesong-home">` instead of `location.href` for shared pod links so links don't inherit an ephemeral CDN iframe URL.
- **Native Store IAP Billing:** Wire Google Play Billing / Apple StoreKit (or RevenueCat) into the `StarwhaleBilling` provider hook in `source/pod/tier.js` for Starwhale Pro unlocks in the Capacitor iOS & Android builds.
- **Android Play Store Release Signing & iOS TestFlight:** Provision upload keystore secrets (`ANDROID_KEYSTORE_BASE64`, etc.) and Apple Developer Team provisioning in Xcode for store distribution.
- **Optional AudioWorklet Offloading:** Move synthesized electric leads/basses or soft-clipper shaping into an AudioWorklet on supported browsers for ultra-low-buffer mobile sessions.
