# Drip: Water Buddy (Android)

Every push to `main` builds the Android app bundle on GitHub's servers.
The result (and the full build log) is pushed to the `build-output` branch.

- `app/index.html` – the whole app (same file as the prototype)
- `app/config.json` – public RevenueCat Android key
- `src/native.js` – connects the app to Android features
- `scripts/` – build helpers
- `assets/` – icon and splash images

The signing key is NOT stored here. Keep `drip-upload.jks` and its password safe.
