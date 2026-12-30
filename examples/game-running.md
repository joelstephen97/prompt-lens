# character should be able to run

Domain: Game development

## Asked

| Question | Answer in bold |
|---|---|
| How does the player start running? | **Hold a key (recommended)**<br>Toggle on and off<br>Automatic after walking |
| What limits running? | Nothing (recommended)<br>**Stamina bar**<br>Cooldown |
| How should running feel? | **Snappy, arcade (recommended)**<br>Weighty, realistic<br>Slippery, momentum |

## Sent instead

**Original request:** character should be able to run

**Goal:** Let the player character run, faster than walking, with smooth and responsive transitions.

**Movement**
- Add a run state to the character's existing movement. Define the transitions between idle, walk, run and stop, and into and out of any airborne state that already exists.
- Start run speed at 1.7x walk speed, stored beside the existing movement values so it can be tuned.
- Use the same time basis and input system as the current movement. Leave walking unchanged.

**Animation and collision**
- Match run-cycle playback to actual ground speed so the feet don't slide. If there is no run animation, play the walk cycle faster as a placeholder.
- Keep collision solid at run speed: no passing through thin walls and no catching on ground seams.

**Decided by me**
- Run input: Hold a key. Run while the key is held and return to walking on release; a key held in the air applies on landing.
- Run limit: Stamina bar. Running drains stamina, which refills after a short delay; running stops at zero and needs about 20% to start again.
- Feel: Snappy, arcade. Reach run speed in about 0.1 s and stop in about 0.08 s, with near-instant turns.

**Assumed, correct if wrong**
- A character that can already walk exists, and running builds on it.

**Out of scope:** Sprint dash or slide; Footstep dust and running sounds; Camera look-ahead or zoom while running.

**Done when**
- Holding or triggering run moves the character clearly faster than walking, and ending it returns to walk or idle with no visible pop.
- Walking behaves exactly as it did before.
- Running into walls and off ledges causes no clipping or snagging.
- Run speed is the same at different frame rates, if existing movement already is.

The decisions above are settled, so don't ask about them again. Check any existing code first and stay consistent with what is there. Keep the change contained: whatever is not mentioned here should stay as it was. If something assumed above does not exist yet and the request cannot work without it, add the simplest version and say so. If a point would need a wider change than that, tell me instead of doing it.
