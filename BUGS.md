# Shalev Gym: Bugs

Problems found while using the app, written down as they come up.

How it works:

1. A new bug goes under **Open**, with the date and a few words on what happened (what you did, what you expected, what the app did instead). A screenshot helps.
2. When a bug is fixed in the code, it moves to **Fixed, waiting for the next build**.
3. When a new version is built, every bug under **Fixed** moves into that version's entry in [VERSIONS.md](VERSIONS.md), and this list starts empty again. That way each build clears the list, and the history of what was fixed stays in VERSIONS.md.

## Open

- 2026-12-03 (found in 1.4.0): Go from Home to another screen, then tap "Home" in the tab bar. The app shows the home screen, but there is still a back arrow at the top left. Expected: Home is the starting screen, so it should have no back arrow.

## Fixed, waiting for the next build

(none)
