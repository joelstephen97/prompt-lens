# make a one-button jumping game for phones

Domain: Web game

## Asked

| Question | Answer in bold |
|---|---|
| Game development: how far should this go? To change the area, type its name. | Quick: small, with the usual mistakes avoided<br>**Solid: cover what an expert would insist on**<br>As typed |
| What kind of jumping game do you want? | **Endless runner (recommended)**<br>Climb upward<br>Short hand-made levels |

## Sent instead

**Original request:** make a one-button jumping game for phones

**Get these right**
- Make one tap anywhere jump, firing on touch-down, not release or click; block scrolling, zoom, long-press menus and double jumps from duplicated touch and mouse events.
- Make the jump forgiving: about 0.1 s coyote time and 0.1 s input buffer, with faster falling than rising (about 1.5x gravity).
- Run physics on a fixed timestep or delta time, so jump height and obstacle speed match on 60 Hz and 120 Hz screens.
- Generate only clearable obstacles: derive minimum gaps from jump airtime and current speed, ramp speed gently and cap it.
- Scale to any phone screen and safe area so every player sees the same reaction distance ahead; pause when the app goes to the background.
- Restart with one tap within about 1 s of dying, ignoring input for about 0.3 s so a late jump tap doesn't skip the result.

**Decided by me**
- Game style: Endless runner. Auto-run sideways; tap to jump over obstacles, with score by distance and rising speed.

**Known about this project:** platform: Phone.

**Assumed, correct if wrong**
- A browser game playable on phones is acceptable, with no app store build needed.
- Simple 2D placeholder shapes are fine for art, and it is single player.

The decisions above are settled, so don't ask about them again. Build the smallest thing that does this well. Handle the points above inside it, and add nothing else: no extra features, options, files or tests. If something exists already, fit into it and leave the rest as it was. Tell me in a line or two what you left out.
