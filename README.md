# AURION AI — Version 1.0.1

Android-first mobile app prototype with an original black-and-purple interface.

## Version 1.0.1
- Works offline; no API key and no AI network connection.
- Demo chat responses are clearly identified as demo behavior.
- Chat history is saved locally on the device.
- Create new chats and switch between saved chats.
- Dark/light theme setting.
- Interface language is selected automatically from the device locale (Russian or English).
- AURION Display Auto, Code and AURION AI Code, GitHub are shown as planned tools, not active integrations.

## Run on Android
1. Install Node.js and Git in a development environment.
2. Clone this repository.
3. Run `npm install`.
4. Run `npx expo start`.
5. Open the project with Expo Go on Android.

## APK build
This repository contains source code, not a prebuilt APK. A signed Android APK must be built separately. Android will ask the user to confirm installation.

## Planned for 1.0.2
- Add an API-backed assistant using a secure server-side API connection.
- Add a GitHub release manifest and Android update check.
- Publish the Android APK as an asset attached to a GitHub Release.

Never put a private API key in this mobile app or commit it to this repository.