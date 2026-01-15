# TimeWise (Offline Task + Focus Timer)

This is a working React Native (Expo) prototype that implements the TimeWise scope:
- Offline-only (local SQLite + local notifications)
- Onboarding (name + short intro slides)
- Bottom tabs: Homepage, Calendar, (+) Add Task, Progress, Account
- Task creation: title, optional description, priority, created date, due date/time, color, category
- Focus mode: timer + "Task Complete" (records focus session, awards points, updates streak)
- Calendar view: deadlines overview
- Progress: monthly analytics + daily timeline blocks

## Requirements
- Node.js 18+
- Expo CLI (`npm i -g expo`)
- Android Studio (for local emulator) OR a physical Android device
- (Optional) EAS CLI for APK builds (`npm i -g eas-cli`)

## Run locally
```bash
npm install
npx expo start
```

## Build an APK (EAS)
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

Notes:
- Focus mode blocks in-app navigation and the Android back button.
- Mobile OS limitations prevent blocking the device Home button.

## Folder structure
- `src/db` SQLite schema and queries
- `src/screens` app screens
- `src/components` reusable UI
- `src/utils` points + streak logic

## Notes (Fix Pack)
- The task deadline input now uses a native date + time picker via `@react-native-community/datetimepicker`.

## Install note (Expo SDK 51)
If npm tries to resolve a newer DateTimePicker version, keep it pinned to `8.0.1` or install via Expo so it picks a compatible version automatically:
```bash
npx expo install @react-native-community/datetimepicker
```
