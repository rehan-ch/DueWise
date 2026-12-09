# DueWise

A small mobile app for keeping track of things that expire or fall due: food, medicine, documents, warranties, subscriptions. Add an item with a date and a photo, and the list shows what has expired, what is due within a week, and what is fine.

Built with Expo SDK 54, React Native 0.81, Expo Router and TypeScript. Data stays on the device.

## Features

- **Items with a due date**: title, optional note, optional expiry date and optional photo.
- **Photo from camera or gallery**, so an item can be recognised at a glance.
- **Quick dates**: set the expiry to 1, 3, 5 or 7 days from today with one tap, or pick any date.
- **Status on every card**: `EXPIRED`, `DUE SOON` (7 days or fewer), `OK` or `NO DATE`, with the number of days left.
- **Sorted by urgency**: the nearest expiry date comes first; items without a date go last.
- **Edit and delete**, with a confirmation before deleting.
- **Bottom-sheet form** that closes on a swipe down or a tap outside.
- **Offline by design**: everything is stored locally with AsyncStorage; there is no account and no server.

## Run it

Requires Node 20 or later.

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for an Android emulator or `i` for the iOS simulator.

| Command | What it does |
| --- | --- |
| `npm start` | Start the Expo dev server |
| `npm run android` | Start and open on Android |
| `npm run ios` | Start and open on iOS |
| `npm run lint` | ESLint with the Expo config |

## Project layout

| Path | Contents |
| --- | --- |
| `app/(tabs)/index.tsx` | The main screen: list, add/edit form, status logic and storage |
| `styles/index.styles.ts` | Colours, gradients and styles for the main screen |
| `app/_layout.tsx`, `app/(tabs)/_layout.tsx` | Expo Router layouts and tab bar |
| `components/`, `hooks/`, `constants/` | Shared themed components and helpers |

## Status

A working personal project. The second tab is still the Expo starter screen, and reminders through push notifications are not built yet.
