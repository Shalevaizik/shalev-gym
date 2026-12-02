# Shalev Gym: Versions

Each version of the app, newest first, with what it contains in plain words.

While the app is still in development, versions are numbered **1.x.0**: the first number stays **1** ("in development") and the middle number goes up with each version (1.1.0, 1.2.0, 1.3.0 …). It moves to 2.0.0 once the app is fully developed.

Bugs are collected in [BUGS.md](BUGS.md). When a version is built, the bugs fixed for it move from BUGS.md into that version's entry below, under "Bugs fixed", and BUGS.md starts empty again.

The version number lives in `app.json` (`expo.version`) and is shown by the phone in the app's settings. Each finished version also gets a label (tag) on GitHub, e.g. `v1.2.0`, so it can always be found and opened again. Android's internal build number (`versionCode`) is separate and goes up automatically with each production build.

## 1.4.0: next

In progress. Planned: the open bugs in BUGS.md (the Start button covering the week strip, and changing equipment before the first set), the PR tile with "Last time" on the workout screen (IDEAS.md, 2026-12-01), the simpler screens and navigation (IDEAS.md, 2026-11-30), the design session's choices (design canvas: https://claude.ai/artifact/MiQ1ZUC1waYJpFzef6hUi5) and requirement 25 (the anatomical body map with detailed muscles). Where the 2026-11-30 list and the design canvas approved on 2026-12-01 differ (the workout screen's buttons), the canvas wins. 1.4.0 is a new build (version 1.4.0 in `app.json`), not an automatic update to 1.3.0 (Shalev, 2026-12-02).

Done so far:

- Design D, dark only (2026-11-28): every screen uses the new theme (near-black, lime accent, milky glass tiles, Space Grotesk headings). The start screen shows this week's ring (workouts of 4, sets of 80) and the Sunday to Saturday week, a full-width "Start a new workout" button and a tab bar (Home, Workouts, Analyse, Eat and Challenge coming soon). The workout screen shows the current exercise's sets as a row of tiles that scrolls sideways. The weekly goals (4 workouts, 80 sets) are fixed until a goal setting exists.
- Design v2, step 1: colours and styles (2026-12-02): lime for actions, violet for information, coral-red only for warnings; tiles on fixed dark steps (background, tile, raised, border); one status scale (grey neglected, violet maintaining, lime growing, coral-red overtrained); three roundings (12 small, 22 tiles, pills for main buttons). The tab bar is Home, Workouts and Analyse: the "coming soon" Eat and Challenge tabs are hidden until they exist.
- Design v2, step 2: the workout screen (2026-12-02). Header: minimise (leave while the workout keeps running), the clock, Exercises (the session log), End (coral, asks first). Between sets a big rest ring counts down from 2:00 (−15 s / +15 s remembered per exercise on the phone, Skip hides it); at 0:00 one short buzz, then it turns lime and counts up ("Ready · +0:35"). At the bottom: "Set 7 saved", the type box with Add, Same again · Undo · Next exercise, and a full-width lime Record set button (outlined "Listening… tap to stop" while recording). Set tiles read "25 ×8"; the exercise line says "weight per side" or "per hand".
- Design v2, step 3: home screen (2026-12-02). The sets ring and rest days are violet; days still to come are no longer faded. While a workout runs, the start button becomes a lime "Workout in progress" bar (exercise, next set, live clock) that leads back to the workout, today shows "Live", and the same bar sits above the tab bar on Analyse.
- Design v2, step 4: monthly summary (2026-12-02). Workouts, sets and records as big numbers (records in violet), a compact legend, the muscles as coloured bars against the 10–20 goal (tap one for its weight moved and top exercises), and "Next month" as the one lime card. The tab bar (Analyse) and the workout-in-progress bar are at the bottom. Also: while a workout runs, the app’s top bar is hidden on the workout screen, so Minimise is the one way back.
- Requirement 25, part 1: the realistic body (2026-12-02). The body map draws a real male or female body (from the profile), front and back, from react-native-body-highlighter’s artwork (MIT, copied into the app with its licence), each muscle coloured by its group, the selected group outlined. The male front shoulder is split into front and side heads, like the female drawing. Tapping a muscle selects its group.
- Requirement 25, part 2: detailed muscles (2026-12-02). The app counts 20 muscles on their own (traps, lats, upper and lower back; front, side and rear delts; chest; biceps, brachialis, triceps, forearms; abs, obliques; glutes, quads, hamstrings, adductors, calves, tibialis), from a main muscle and helper muscles for every strength exercise in the catalog, each with its own weekly target (big, medium, small muscles). They roll up into six groups (Back, Shoulders, Chest, Arms, Core, Legs); titles, the monthly list and its advice stay at group level. On the body every muscle has its own colour; a tap on the body selects the nearest muscle’s group (small muscles are too small for a finger), and the list opens the group’s muscles, each with its numbers and target.
- Recovery view (2026-12-02), Analyse → Recovery: the body coloured by how recently each muscle was trained (lime fresh, violet recovering, coral-red just trained), fresh groups and the last workout as big numbers, each group’s and muscle’s “ready Sunday”, and Start a new workout with the fresh groups. A muscle counts as trained from two sets’ worth of work; big muscles take 72 hours, the others 48. It informs; it never blocks.
- HIIT and CrossFit screen (2026-12-02): "Finish time" instead of "How long it took"; every chip in the app is at least 44 points tall; inputs use the small rounding.
- Expo packages updated to the latest SDK 58 patches (expo, expo-router, @expo/metro-runtime).
- Still English only; the new text has no Hebrew yet (Hebrew is for a later version).


## 1.3.0: built 2026-11-26

Started 2026-11-21, built for Android on 2026-11-26 (EAS preview build). GitHub label `v1.3.0` still to be added from Shalev's computer.

What's in it:

- Fix all open bugs in [BUGS.md](BUGS.md): "Previous workouts" reachable while a workout is running, an EZ bar choice for barbell exercises, buttons hidden behind Android's navigation bar, and a green "Yes, end workout" button. Done 2026-11-23.

- Android builds from the shalevai Expo account.
- Protection against uploading Android signing keys or their passwords to GitHub.
- Expo packages updated to SDK 58, plus expo-font.
- `IDEAS.md` filled with ideas: cardio logging, AI features, Smart workout, a personal trainer skill, coaching from books, and friend challenges.
- One-arm exercises (Dumbbell Row, Concentration Curl) count both arms (bug fixed 2026-11-26).
- Requirement 22: the running workout fits one screen; the session log has its own screen. Done 2026-11-26.
- Requirement 23: cardio sessions with the machine's settings (speed, incline, level, distance, calories). Done 2026-11-26.
- Requirement 24: HIIT and CrossFit sessions logged on their own screen, with saved routines and half credit on the body map. Done 2026-11-26.
- "Coming soon" buttons: Smart workout (needs the AI service) on the Workout screen, and Challenges on the start screen.
- Automatic updates (EAS Update) set up, so later changes reach the phone without a new install. This build needs a new install, because it adds the update and language modules.
- Not in 1.3.0: the realistic male and female body map (moved to 1.4.0).
- In English only. The Hebrew version's groundwork is in the code but switched off (`HEBREW_READY` in `src/i18n/language.ts`); the Hebrew text and voice come in a later version.

Bugs fixed:

- 2026-11-23: While a workout was running, there was no way to reach Previous workouts. Now the start screen always shows Workout, Analyse and Eat, and Workout always opens the Workout screen: "Continue workout" (or "Start new workout") on top, "Previous workouts" beneath it (Shalev's choice, replacing an earlier link on the start screen; requirement 18 updated). The Session log screen (requirement 22) also has a "Previous workouts" button.
- 2026-11-23: No EZ bar option for barbell exercises. Now the edit screen has a **Bar** choice: Olympic bar (20 kg), EZ bar (10 kg) or Other (type the weight, e.g. a Smith machine). Saying "EZ bar" or "easy bar" (e.g. "Easy Bar skull crusher") picks the EZ bar for that exercise.
- 2026-11-23: Buttons at the bottom of screens (Delete exercise, Delete workout) were hidden behind Android's navigation bar. Now every screen stops above the navigation bar. (Checked in code; it can only be seen on an Android phone, so check it after the next build.)
- 2026-11-23: "Yes, end workout" was red. Now it's the app's green main button; red stays for deleting.
- 2026-11-23: Dumbbell sets showed only "2 × 12 kg", without the total, while barbell sets show it ("20 kg per side · 60 kg total"). Now: "2 × 12 kg · 24 kg total × 12 reps" (on the "Same again" chip: "2×12=24 kg × 12"). The weight was always stored and counted correctly; only the display was missing the total.
- 2026-11-23: An exercise name spelled "dumbell" (one b), as voice recognition sometimes writes it, was treated as a machine exercise. It's now recognised as a dumbbell exercise.
- 2026-11-23: Plate-loaded machines (leg press, hack squat) showed only the weight per side. Now they also show the plates total, e.g. "40 kg per side · 80 kg plates" (the machine's own sled weight isn't known).

## 1.2.0: Shalev's fixes (2026-11-20)

GitHub label: `v1.2.0` (commit `471e2a1`). Version 1.1.0 plus the fixes Shalev asked for:

- Log exercises by voice or text; choose the exercise once, then log its sets by voice.
- Start screen, profile in a top-right menu, and automatic workout titles (requirements 18, 20, 21).
- Timed exercises, equipment types and checks for misheard voice input (requirements 14, 15, 17).
- Next-exercise suggestions and the Analyse sections: monthly view, progress charts and workout summaries (requirements 11, 12, 13, 16, 19).
- Explains the problem instead of crashing when the database is busy in another tab.
- EAS build setup and Android package ID.
- `IDEAS.md` for collecting future improvements.

## 1.1.0: initial draft (2026-11-02)

GitHub label: `v1.1.0` (commit `4499a68`). Ohad's first draft: Phase 1 of the workout tracker.
