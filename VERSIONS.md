# Shalev Gym: Versions

Each version of the app, newest first, with what it contains in plain words.

While the app is still in development, versions are numbered **1.x.0**: the first number stays **1** ("in development") and the middle number goes up with each version (1.1.0, 1.2.0, 1.3.0 …). It moves to 2.0.0 once the app is fully developed. A small step in the last number (1.4.1, 1.4.2 …) keeps the same design and makes only small adjustments and fixes; the middle number goes up for the next big jump (new sections, a new language and so on) (Shalev, 2026-12-04). Small fixes and adjustments ("small potatoes") go into the next small step by default (Shalev, 2026-12-05).

Bugs are collected in [BUGS.md](BUGS.md). When a version is built, the bugs fixed for it move from BUGS.md into that version's entry below, under "Bugs fixed", and BUGS.md starts empty again.

The version number lives in `app.json` (`expo.version`) and is shown by the phone in the app's settings. Each finished version also gets a label (tag) on GitHub, e.g. `v1.2.0`, so it can always be found and opened again. Android's internal build number (`versionCode`) is separate and goes up automatically with each production build.

## 1.5.0: later

The next big jump (Shalev, 2026-12-04): Hebrew, food (the Eat section) and more. Not planned in detail yet.

## 1.4.1: next

Planned 2026-12-04 (Shalev): fixes and workout-screen changes found while using 1.4.0.

- Bug: a back arrow still shows on Home after coming back from another screen (BUGS.md, 2026-12-03).
- Bug: cable exercises can be one-sided or two-sided; two-sided ones read "weight per side" (BUGS.md, 2026-12-04).
- Bug: cut-off labels on the workout screen; consider an icons-only version of the buttons, since the screen feels crowded (BUGS.md, 2026-12-04).
- Bug: deadlift credited 60% Back, should be 60% Legs: glutes as the main muscle, hamstrings, lower back and traps as helpers (BUGS.md, 2026-12-05).
- Bug: the workout's total time is cut off in the header of the workout screen and must always be fully visible (BUGS.md, 2026-12-05).
- Bug: remove the "Start a new workout" button from Analyse → Recovery; it hides the list of groups and muscles (BUGS.md, 2026-12-05).
- Change: remove the Undo button from the row under the exercise; saying "undo" still works (BUGS.md, 2026-12-12; done).
- Bug: in a superset, the Record set button ran off the right edge of the screen with a long exercise name (BUGS.md, 2026-12-12; fixed).
- Bug: the PR and "Last time" showed old 1.3.0 totals as the weight per dumbbell (60 instead of 30 per hand) (BUGS.md, 2026-12-07; fixed).
- Bug: the PR tile showed the first set at the top weight (70 ×8) instead of the most reps there (70 ×12) (BUGS.md, 2026-12-16; fixed).
- Idea: a simple graphic showing how many sets of the exercise are done, instead of a new tile per set; each set's details only in the session log under Exercises (IDEAS.md, 2026-12-04). The number pad, opened today from the "next" tile, needs another way in.
- Idea: move the exercise's PR out of the set row, decided together with the set graphic (IDEAS.md, 2026-12-04).

## 1.4.0: built 2026-12-02

Started 2026-11-26, built for Android on 2026-12-02 (EAS preview build). GitHub label `v1.4.0`. A new install: this is version 1.4.0, so it no longer takes the 1.3.0 automatic updates (Shalev chose a build over an automatic update, 2026-12-02).

The design session (design canvas, row "v2 · lime + violet, review fixes": https://claude.ai/artifact/MiQ1ZUC1waYJpFzef6hUi5), requirement 25 (the anatomical body map with detailed muscles), the simpler screens and navigation (IDEAS.md, 2026-11-30) and the PR tile with "Last time" (IDEAS.md, 2026-12-01). Where the 2026-11-30 list and the design canvas approved on 2026-12-01 differ (the workout screen's buttons), the canvas won.

What's in it:

- Design D, dark only (2026-11-28): every screen uses the new theme (near-black, lime accent, milky glass tiles, Space Grotesk headings). The start screen shows this week's ring (workouts of 4, sets of 80) and the Sunday to Saturday week, a full-width "Start a new workout" button and a tab bar (Home, Workouts, Analyse, Eat and Challenge coming soon). The workout screen shows the current exercise's sets as a row of tiles that scrolls sideways. The weekly goals (4 workouts, 80 sets) are fixed until a goal setting exists.
- Design v2, step 1: colours and styles (2026-12-02): lime for actions, violet for information, coral-red only for warnings; tiles on fixed dark steps (background, tile, raised, border); one status scale (grey neglected, violet maintaining, lime growing, coral-red overtrained); three roundings (12 small, 22 tiles, pills for main buttons). The tab bar is Home, Workouts and Analyse: the "coming soon" Eat and Challenge tabs are hidden until they exist.
- Design v2, step 2: the workout screen (2026-12-02). Header: minimise (leave while the workout keeps running), the clock, Exercises (the session log), End (coral, asks first). Between sets a big rest ring counts down from 2:00 (−15 s / +15 s remembered per exercise on the phone, Skip hides it); at 0:00 one short buzz, then it turns lime and counts up ("Ready · +0:35"). At the bottom: "Set 7 saved", the type box with Add, Same again · Undo · Next exercise, and a full-width lime Record set button (outlined "Listening… tap to stop" while recording). Set tiles read "25 ×8"; the exercise line says "weight per side" or "per hand".
- Design v2, step 3: home screen (2026-12-02). The sets ring and rest days are violet; days still to come are no longer faded. While a workout runs, the start button becomes a lime "Workout in progress" bar (exercise, next set, live clock) that leads back to the workout, today shows "Live", and the same bar sits above the tab bar on Analyse.
- Design v2, step 4: monthly summary (2026-12-02). Workouts, sets and records as big numbers (records in violet), a compact legend, the muscles as coloured bars against the 10–20 goal (tap one for its weight moved and top exercises), and "Next month" as the one lime card. The tab bar (Analyse) and the workout-in-progress bar are at the bottom. Also: while a workout runs, the app’s top bar is hidden on the workout screen, so Minimise is the one way back.
- Requirement 25, part 1: the realistic body (2026-12-02). The body map draws a real male or female body (from the profile), front and back, from react-native-body-highlighter’s artwork (MIT, copied into the app with its licence), each muscle coloured by its group, the selected group outlined. The male front shoulder is split into front and side heads, like the female drawing. Tapping a muscle selects its group.
- Requirement 25, part 2: detailed muscles (2026-12-02). The app counts 20 muscles on their own (traps, lats, upper and lower back; front, side and rear delts; chest; biceps, brachialis, triceps, forearms; abs, obliques; glutes, quads, hamstrings, adductors, calves, tibialis), from a main muscle and helper muscles for every strength exercise in the catalog, each with its own weekly target (big, medium, small muscles). They roll up into six groups (Back, Shoulders, Chest, Arms, Core, Legs); titles, the monthly list and its advice stay at group level. On the body every muscle has its own colour; a tap on the body selects the nearest muscle’s group (small muscles are too small for a finger), and the list opens the group’s muscles, each with its numbers and target.
- Recovery view (2026-12-02), Analyse → Recovery: the body coloured by how recently each muscle was trained (lime fresh, violet recovering, coral-red just trained), fresh groups and the last workout as big numbers, each group’s and muscle’s “ready Sunday”, and Start a new workout with the fresh groups. A muscle counts as trained from two sets’ worth of work; big muscles take 72 hours, the others 48. It informs; it never blocks.
- HIIT and CrossFit screen (2026-12-02): "Finish time" instead of "How long it took"; every chip in the app is at least 44 points tall; inputs use the small rounding.
- Simpler screens (2026-12-02, IDEAS 2026-11-30): "Start a new workout" on Home starts the workout in one tap; the ☰ menu is gone, profile and settings open from a small round avatar on Home; the profile reminder is one slim line. On the workout screen, typing hides behind a keyboard button, tapping the "next" set tile opens a number pad (filled in from the last set, with a decimal point), "Set 7 saved" shows for 5 seconds, the hints show only while warming up, and the "All sets" link is gone (the Exercises button is the one way into the session log).
- The weekly ring (Shalev, 2026-12-02): the outer ring fills one seventh per workout this week, with the number in the middle; the inner ring splits the week's training time between weights (lime) and cardio (violet, HIIT and CrossFit included), measured in minutes. The fixed weekly goals (4 workouts, 80 sets) are gone.
- Personal records (IDEAS 2026-12-01, option B): a PR tile at the end of the set row with the weight PR and the most reps at the weight in use; "NEW PR · weight" or "· reps" with a short buzz when a set beats it; "Last time 27.5 ×8 · 3 days ago" under the exercise name; record sets marked 🏆 PR in the session log and on a finished workout.
- Expo packages updated to the latest SDK 58 patches (expo, expo-router, @expo/metro-runtime).
- Still English only; the new text has no Hebrew yet (Hebrew is for a later version).

Bugs fixed:

- 2026-11-30: On the start screen, the floating "Start a new workout" button covers the week strip ("This week" and the days) on a phone-sized screen. Seen in the 1.4.0 design (Design D) during the UX review. Fix: leave room under the last card for the button and the tab bar, so the week is fully visible above them. Fixed 2026-12-02: the list above the button now always takes only the space left above the button and the tab bar. (Checked in code; check it on the phone after the next build.)

- 2026-12-01: Can't change an exercise's equipment (e.g. dumbbells → machine) before logging its first set. The Edit exercise screen opens, but Save refuses with "Add at least one set, or delete the exercise." (`src/app/exercise/[id].tsx`). Fixed 2026-12-02: while the exercise is the one in progress it can be saved with no sets, so its equipment, name or bar can be corrected right after it starts. A finished exercise with no sets still asks to add a set or delete it.

- 2026-12-02: During a workout, the screen shook while typing an exercise (keyboard open), and stopped once the keyboard closed. The spacing around the middle box depended on the box's own height: with the keyboard open the box was just at the size where the spacing changed, which made the box bigger, which changed the spacing back, many times a second. Fixed 2026-12-02: the spacing around the box now depends only on the phone's size and whether the keyboard is open. (Checked in code; check it on the phone after the next update.)

- 2026-12-02: A drop set wasn't recorded well. Example: 30 kg × 12 reps, then straight down to 15 kg × 8 reps with no rest. The app saved two ordinary sets, couldn't show which one was the drop, and put a "drop set" label on the whole exercise. Fixed 2026-12-02 (for 1.4.0):
  - Each drop is now marked on its own set, as a drop of the set before it. Drops can follow each other (30 → 15 → 10).
  - Each drop still counts as a set, also toward the weekly sets goal: it's extra work at a lower weight (Shalev's choice).
  - By voice or typed: "drop 15 kg 8" (or "drop 15 8", "drop to 15 for 8") right after a set. All at once also works: "30 kg 12 drop 15 kg 8 drop 10 kg 6", or "drop set 30 kg 12 15 kg 8".
  - The workout screen shows a drop's tile as "↓ DROP", and the Session log, history and summaries show "↓ Drop · 15 kg × 8 reps". "Same again" repeats the whole set with its drops ("30×12 → 15×8"). A drop's lower weight no longer asks "did you mean…?".
  - The Edit exercise screen has a **Drop** switch on every set after the first, to mark or unmark a drop by hand.
  - Workouts saved before this keep their sets as they were (no drops marked).

## 1.3.0: built 2026-11-26

Started 2026-11-21, built for Android on 2026-11-26 (EAS preview build). GitHub label `v1.3.0` (commit `69f73cc`, the code Expo recorded for the build).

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
