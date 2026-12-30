# make it work on phones

Domain: Web game

## Asked

| Question | Answer in bold |
|---|---|
| How should it play on a phone? | **Fit it to the game's controls (recommended)**<br>Virtual stick and buttons<br>Taps and swipes |
| Which way should the phone be held? | **Match the game's shape (recommended)**<br>Both |

## Sent instead

**Original request:** make it work on phones

**Goal:** Make the existing browser game fully playable on phones with touch, without changing how it plays on desktop.

**Touch controls**
- Give every action that currently needs a keyboard or mouse a touch equivalent, including start, pause and restart. Feed it into the existing input handling.
- Use pointer events and track several touches at once, so holding one control doesn't block another. Release held inputs on pointer cancel and when the tab is hidden.
- Make touch targets at least 44 px. Block page scroll, zoom, text selection and the long-press menu over the game.

**Screen fit**
- Scale the game to the phone viewport, keeping its aspect ratio, and handle resize and rotation. Use the visible viewport height so browser bars don't cut off the game.
- Keep the HUD, menus and controls inside safe areas, readable and clear of the action.
- Render sharply on high-density screens, with device pixel ratio capped at 2. Keep world units and physics unchanged.

**Phone behaviour**
- Pause and mute when the page is hidden, and clamp the first time step on return.
- If the game has sound, start audio on the first tap.

**Decided by me**
- Touch: Fit it to the game's controls. Read the game's actions first, then pick the simplest scheme: taps or swipes for few actions, otherwise a left-thumb stick with buttons on the right.
- Orientation: Match the game's shape. Use landscape for a wide game and portrait for a tall one, showing a rotate prompt in the other orientation.

**Assumed, correct if wrong**
- This is an existing web game that plays in a desktop browser.
- "Work on phones" means playable in a mobile browser, not packaged as an app-store app.

**Out of scope:** Native app or installable PWA; Offline play; Haptic feedback; Tilt controls; Performance optimisation beyond what phone testing shows is needed.

**Done when**
- On current iPhone Safari and Android Chrome, a full session can be started, played and restarted by touch alone.
- Moving and using an action at the same time works, and the page never scrolls or zooms during play.
- Nothing is clipped or hidden behind a notch or browser bar in the supported orientations.
- Desktop keyboard and mouse play behaves as before.

The decisions above are settled, so don't ask about them again. Check any existing code first and stay consistent with what is there. Keep the change contained: whatever is not mentioned here should stay as it was. If something assumed above does not exist yet and the request cannot work without it, add the simplest version and say so. If a point would need a wider change than that, tell me instead of doing it.
