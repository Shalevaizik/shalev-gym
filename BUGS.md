# Shalev Gym: Bugs

Problems found while using the app, written down as they come up.

How it works:

1. A new bug goes under **Open**, with the date and a few words on what happened (what you did, what you expected, what the app did instead). A screenshot helps.
2. When a bug is fixed in the code, it moves to **Fixed, waiting for the next build**.
3. When a new version is built, every bug under **Fixed** moves into that version's entry in [VERSIONS.md](VERSIONS.md), and this list starts empty again. That way each build clears the list, and the history of what was fixed stays in VERSIONS.md.

## Open

- 2026-12-03 (found in 1.4.0): Go from Home to another screen, then tap "Home" in the tab bar. The app shows the home screen, but there is still a back arrow at the top left. Expected: Home is the starting screen, so it should have no back arrow.
- 2026-12-04 (found in 1.4.0): Cable exercises can use one side of the cable machine (one stack, e.g. pushdown, cable curl) or both sides (two stacks, e.g. cable fly / crossover). The app treats every cable exercise as a plain "Machine or cable" with one weight, so for a two-sided exercise it isn't clear whether the weight is per side or the total, and the total and comparisons can come out wrong. Expected: a cable exercise can be set as one-sided or two-sided, and a two-sided one reads "weight per side", like a barbell.
- 2026-12-04 (found in 1.4.0, on the phone): On the workout screen, several labels are cut off with "…" so they can't be read: the clock in the header shows "0…" and the line under it "Started a…"; the exercise line reads "Shoulders · Machine or cable · 1 set d…"; and the buttons read "Same ag…" and "Next exerci…". Expected: the clock and all labels show in full on a phone-sized screen (shorter text, smaller text or a different layout where needed). Screenshot: Face Pull, 2026-12-04.
  - Shalev, 2026-12-04: maybe consider an icons-only version of the buttons instead. There is too much text on the screen and it feels crowded.
- 2026-12-05 (found in 1.4.0): Deadlift is credited the wrong way round. Today the main muscle is the lower back (1 set) with traps (½), glutes (½), hamstrings (½) and forearms (½) as helpers, so Back gets 1½ and Legs 1: 60% Back, 40% Legs, and the deadlift shows under Back. Expected (Shalev): 60% Legs, 40% Back. Possible fix with the existing full/half credit: make the glutes the main muscle (1) and the hamstrings, lower back and traps helpers (½ each), which gives Legs 1½ and Back 1.
- 2026-12-05 (found in 1.4.0, on the phone): On the workout screen, the workout's total time can't be read: the clock in the header is cut off ("1:…", "Started …"), so after the first minute you can't see how long you've been training. Expected: the total workout time is always fully visible on the workout screen, also while the rest ring is running. Part of the cut-off labels bug above, but the most important one to fix. Screenshot: Plank, 2026-12-05.
- 2026-12-05 (found in 1.4.0, on the phone): On Analyse → Recovery, the "Start a new workout" button floats over the list of groups and muscles and hides it (e.g. Back → Traps). Shalev doesn't see a need for the button on this screen: it only starts an ordinary workout (the "Fresh: Shoulders, Chest" line is just a label) and Home already has it. Expected: remove the button from Recovery, so the whole list can be read.

## Fixed, waiting for the next build

- 2026-12-07 (found in 1.4.0, on the phone): Incline Bench Press, now set as Dumbbells (pair), showed the PR as "60 ×10" and "Last time 60 ×12". Those sets came from 1.3.0, before exercises had equipment, when "60" meant the total (30 kg per dumbbell). 1.4.0 showed the old number as it was said, so it read as 60 kg per hand. The comparisons were already right (the load was counted as 60 kg); only the numbers shown were wrong. Fixed 2026-12-07: the PR tile, its "at …" line and "Last time" now show a past set in today's terms, from its load: 60 kg total reads "30" per hand with dumbbells, and a set with the same equipment reads as it was said. (Checked in code; check it on the phone after the next build.) Screenshot: Incline Bench Press, 2026-12-07.
  - To do on the computer (2026-12-07): this fix (commit 678ec76) was written in a chat that couldn't install the packages, so `npm test`, `npx tsc --noEmit` and `npx expo lint` have NOT been run on it yet. Run them before the 1.4.1 build, fix anything they find (new tests in `src/domain/records.test.ts`), then delete this line.
