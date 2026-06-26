# Medtoo

A personal medicine-tracking app. Add your medicines, tick off each daily
dose, and watch your streak and adherence grow. Everything is stored locally
on your phone — no account, no backend.

## Features

- **Today** — every medicine with its taken/not-taken state for today. Tap a
  row to toggle today's dose (check animation + light haptic). Each row shows
  the current streak and adherence %. Swipe a row left to delete it (with a
  confirm).
- **Add medicine** — name plus an optional daily reminder time. Saved with
  today as the start date.
- **History** — a day-by-day list from the start date to today, auto-scrolled
  to today. Tap any day to toggle it, so missed past days can be backfilled.
- **Reminders** — a medicine with a reminder time schedules a repeating daily
  local notification ("Time to take {name}"). Rescheduled on change, cancelled
  on delete.

## How streak & adherence work

- **Adherence %** = taken days / total days from the start date to today
  (inclusive).
- **Streak** = consecutive taken days counting back from today. Leaving today
  un-ticked does *not* break the streak; it only breaks once a full past day
  goes by with no tick.

Days are never pre-generated — each medicine's day list is derived from its
start date up to today at render time, so new days appear on their own.

## Tech

- Expo (React Native) + TypeScript
- Local storage via AsyncStorage
- `expo-notifications` for reminders, `expo-haptics` for tap feedback
- No navigation or gesture libraries — screens and swipe-to-delete are built
  with React Native primitives to keep dependencies minimal.

## Run it

```bash
npm install
npx expo start
```

Then scan the QR code with the **Expo Go** app on your phone (iOS or Android).

> Notifications are delivered by the OS; grant the notification permission when
> prompted so daily reminders can fire.
