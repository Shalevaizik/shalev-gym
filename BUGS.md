# Shalev Gym: Bugs

Problems found while using the app, written down as they come up.

How it works:

1. A new bug goes under **Open**, with the date and a few words on what happened (what you did, what you expected, what the app did instead). A screenshot helps.
2. When a bug is fixed in the code, it moves to **Fixed, waiting for the next build**.
3. When a new version is built, every bug under **Fixed** moves into that version's entry in [VERSIONS.md](VERSIONS.md), and this list starts empty again. That way each build clears the list, and the history of what was fixed stays in VERSIONS.md.

## Open

(none)

## Fixed, waiting for the next build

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
