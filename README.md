First attempt at using full intergrated AI Coding

# Life Tracker

A mobile daily life tracker built with React Native (Expo). Plan your week, build habits, track goals, and earn XP rewards — all stored locally on your device, no account required.

## Features

- **Dashboard** — Daily overview with XP bar, streak counter, task preview, and recent badges
- **Today** — Add and complete tasks with priority levels, earn XP for every completion
- **Weekly Planner** — 7-day grid to plan and check off tasks across the whole week
- **Goals** — Create goals with custom icons and colours, track progress from linked tasks
- **Habits & Streaks** — Daily habit tracker with 7-day calendar dots and streak counters
- **Rewards** — XP system, levels, and 10 unlockable badges for hitting milestones

## XP & Levels

| Priority | XP Reward |
|----------|-----------|
| Low      | +10 XP    |
| Medium   | +25 XP    |
| High     | +50 XP    |

Every 500 XP = 1 level up.

## Badges

| Badge | Requirement |
|-------|-------------|
| First Step | Complete your first task |
| On Fire | 3-day daily streak |
| Week Warrior | 7-day daily streak |
| Month Master | 30-day daily streak |
| Task Master | Complete 10 tasks |
| Grinder | Complete 50 tasks |
| Century Club | Complete 100 tasks |
| Rising Star | Reach level 5 |
| Legend | Reach level 10 |
| XP Collector | Earn 1000 XP |

## Tech Stack

- [Expo](https://expo.dev) (SDK 54)
- React Native + TypeScript
- React Navigation (bottom tabs)
- AsyncStorage (local persistence)
- date-fns

## Getting Started

**Prerequisites:** Node.js 18+, Expo Go app on your phone

```bash
npm install
npm start
```

Scan the QR code with Expo Go (Android) or your camera app (iOS).

To run in a browser:
```bash
npm run web
```

## Project Structure

```
src/
  types/        # TypeScript interfaces and constants
  storage/      # AsyncStorage helpers, XP/badge logic
  context/      # Global app state (React Context)
  navigation/   # Bottom tab navigator
  screens/      # Dashboard, Today, Weekly, Goals, Streaks, Rewards
  theme.ts      # Colours, spacing, border radius
```

## Data

All data is stored locally using AsyncStorage — no backend, no account, no internet required. Uninstalling the app will clear all data.
