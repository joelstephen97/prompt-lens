## character should be able to run

Context: side-view 2D platformer. Good answer:

goal: Add a run state to the player's locomotion that feels responsive and reads clearly at a glance.
sections:
- Movement: Extend the player's movement to idle, walk, run and airborne, and define every transition, including run into a jump and landing back into run. / Start run speed at 1.7x walk speed, kept beside the existing movement values. / Use the same time basis as the existing movement code.
- Animation: Match run-cycle playback to actual ground speed so the feet don't slide. If there is no run animation, leave the current look.
- Collision: Hold collision at run speed, with no passing through thin walls and no catching on tile edges.
decisions: run-input, run-limit, movement-feel, run-actions
assumptions: A walk already exists.
out_of_scope: dash, slide, wall-run, footstep dust, camera look-ahead
done_when: Walk to run to stop shows no visible pop. / Walking and jumping feel exactly as before when not running. / A run into a wall or off a ledge behaves like a walk does.

Why it is good: the acceleration numbers live in the "movement-feel" options, not in the sections, because they depend on that choice. Dust and look-ahead are nice, but running is complete without them, so they are offered in out_of_scope instead of built.

## make the jump a bit higher

Good answer: one section with 2 or 3 points (raise the target jump height by about 15%, recompute launch velocity from height and time to apex so the arc keeps its timing, check that no gap or ceiling in existing levels breaks). No decisions. This is a small tweak, so the brief is small.
