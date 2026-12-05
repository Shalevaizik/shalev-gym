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
- 2026-12-05 (found in 1.4.0): Deadlift counts as a Back exercise (main muscle lower back; glutes and hamstrings only as half-credit helpers), so it shows under Back. Expected (Shalev): a deadlift is credited to both Legs and Back, split 60% Legs and 40% Back. Today a set counts fully for the main muscle and half for each helper, with no way to set a split like this.

## Fixed, waiting for the next build

(none)
