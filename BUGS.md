# Shalev Gym: Bugs

Problems found while using the app, written down as they come up.

How it works:

1. A new bug goes under **Open**, with the date and a few words on what happened (what you did, what you expected, what the app did instead). A screenshot helps.
2. When a bug is fixed in the code, it moves to **Fixed, waiting for the next build**.
3. When a new version is built, every bug under **Fixed** moves into that version's entry in [VERSIONS.md](VERSIONS.md), and this list starts empty again. That way each build clears the list, and the history of what was fixed stays in VERSIONS.md.

## Open

Both bugs below are planned for version 1.4.0 (Shalev, 2026-12-01).

- 2026-11-30: On the start screen, the floating "Start a new workout" button covers the week strip ("This week" and the days) on a phone-sized screen. Seen in the 1.4.0 design (Design D) during the UX review. Fix: leave room under the last card for the button and the tab bar, so the week is fully visible above them.

- 2026-12-01: Can't change an exercise's equipment (e.g. dumbbells → machine) before logging its first set. The Edit exercise screen opens, but Save refuses with "Add at least one set, or delete the exercise." (`src/app/exercise/[id].tsx`).
  - Suggested fix: allow saving with no sets while the exercise is the one in progress, so equipment, name or bar can be corrected right after it starts. A finished exercise with no sets still asks to add a set or delete it.

- 2026-12-02: A drop set isn't recorded well. Example: 30 kg × 12 reps, then straight down to 15 kg × 8 reps with no rest. That's one set with a drop, but the app saves it as two separate, ordinary sets.
  - Why: "drop set" is only a label on the whole exercise (`technique` in `exercises`). Each set (`exercise_sets`) has no way to say "this is the drop of the set before".
  - What goes wrong: the drop counts as an extra set (also toward the weekly sets goal), the history and Session log can't show which sets were drops, and once "drop set" is said, the whole exercise carries the label, even its normal sets.
  - Suggested fix: mark each drop on the set itself (linked to the set before it) and show it with that set, e.g. "30 kg × 12 → 15 kg × 8". It counts as one set, and the volume of both parts is kept. By voice: "drop 15 kg 8" (or "drop set 15 kg 8") right after a set adds a drop to it.

## Fixed, waiting for the next build

(none)
