# make a snake game

Domain: Game development

## Asked

| Question | Answer in bold |
|---|---|
| Game development: how far should this go? To change the area, type its name. | Quick: small, with the usual mistakes avoided<br>**Solid: cover what an expert would insist on**<br>As typed |

## Sent instead

**Original request:** make a snake game

**Get these right**
- Buffer direction key presses (queue of about 2), apply one per tick, and reject reversals against the last applied direction, so quick turns neither drop nor self-kill.
- Move on a fixed grid tick driven by accumulated time, not frame rate; start around 8 moves per second.
- Spawn food only on unoccupied cells, chosen from the free list; a completely filled board is a win, not an endless retry loop.
- In self-collision, let the head enter the cell the tail is leaving this tick, unless the snake is growing.
- Show the score and a clear game-over state with instant one-key restart that resets direction, input queue, timer, snake and food.

**Assumed, correct if wrong**
- A classic single-player 2D grid snake with keyboard controls is wanted, where hitting walls or itself ends the game.
- No engine or language was specified, so a self-contained browser game that runs without installing anything is acceptable.

Build the smallest thing that does this well. Handle the points above inside it, and add nothing else: no extra features, options, files or tests. If something exists already, fit into it and leave the rest as it was. Tell me in a line or two what you left out.
