# Game development > Web game

Write as a senior web game developer and game designer who has shipped browser games on phones and desktops.

## Art, animation and effects
### blend-trees
said as: animation, animate, walk cycle, looks stiff, feet slide
expert terms: animation state machine, blend tree, root motion or in-place, animation events
must cover: states and transition times, playback speed matched to movement, events for hits and footsteps, interrupt rules
often forgotten: foot sliding, idle variety, gameplay waiting for animation to finish
related: run, melee
### sprites
said as: sprite, pixel art, art, graphics, looks ugly, draw
expert terms: sprite sheet, atlas, pixels per unit, palette, silhouette
must cover: size and pixel density, consistent palette and light direction, frame counts, atlas packing, placeholder plan
often forgotten: mixed pixel sizes, bleeding between frames, readability against the background
decisions: art-source
related: blend-trees, visual-clarity
### particles
said as: particles, explosion, effects, vfx, sparks, dust
expert terms: particle burst, additive blending, lifetime curves, effect budget
must cover: purpose of each effect, duration and count, pooling, layering order
often forgotten: hiding gameplay, cost of overlapping transparency
decisions: feedback-strength
related: game-feel, pooling
### visual-clarity
said as: cant see, confusing, too busy, messy, hard to read
expert terms: visual hierarchy, silhouette, value contrast, colour coding
must cover: player, threats and pickups distinct at a glance, muted background, consistent colour meaning
often forgotten: effects on top of threats, small screens
related: sprites, hud
### lighting
said as: lighting, shadows, dark, mood, atmosphere, day night
expert terms: key, fill and rim light, baked or dynamic lighting, post-processing, colour grading
must cover: mood and focal point, light types and shadow cost, gameplay visibility in dark areas
often forgotten: performance on weak devices, brightness setting
related: visual-clarity, performance
done when: player, threats and pickups are told apart in a one-second glance; art can be replaced without changing game logic

## Audio
### sound-effects
said as: sound, sfx, audio, noise, footsteps
expert terms: variation pool, pitch randomisation, voice limiting, priority
must cover: which events make sound, 3 to 5 variations for frequent sounds, volume groups, limit on overlapping voices
often forgotten: the same sound many times in one frame, sound arriving late, mute setting
related: game-feel, music
### music
said as: music, soundtrack, background music, tense music
expert terms: adaptive music, vertical layering, horizontal re-sequencing, stingers, ducking
must cover: states that change the music, transitions on the beat, seamless loops, ducking under key sounds
often forgotten: music restarting on every retry, licence of the tracks
related: sound-effects
### spatial-audio
said as: 3d sound, hear enemies, direction, distance
expert terms: attenuation curve, panning, occlusion, listener position
must cover: falloff distances, listener placement, which sounds stay flat
often forgotten: listener on the camera when it should be on the player
related: sound-effects, perception
done when: frequent sounds vary and never pile up into a loud burst; volume settings work and are remembered

## Camera
### camera-follow
said as: camera follow, camera is shaky, camera feels weird, see ahead
expert terms: damped follow, dead zone, look-ahead, camera bounds
must cover: horizontal and vertical damping, look-ahead in the direction of travel, clamping to level bounds, updating after the player moves
often forgotten: vertical jitter while jumping, snap on respawn or teleport, pixel snapping in pixel art
related: walk, run, camera-framing
### camera-framing
said as: zoom, zoom out, boss camera, show both players
expert terms: dynamic framing, target group, zoom limits, field of view
must cover: what must stay visible, zoom range and speed, how control returns to the player
often forgotten: different screen shapes, UI covering the action
related: camera-follow, boss
### camera-shake
said as: shake, screen shake, impact, explosion feel
expert terms: trauma-based shake, noise-driven offset, decay
must cover: strength per event, decay time, a cap when events stack
often forgotten: a setting to turn it off, shake moving the aiming point
decisions: feedback-strength
related: game-feel
### camera-third-person
said as: third person camera, camera goes through walls, orbit
expert terms: orbit rig, occlusion handling, collision sweep, shoulder offset
must cover: orbit limits, wall collision, sensitivity and inversion, lock-on behaviour if present
often forgotten: recovering smoothly after occlusion, tight interiors
related: camera-follow
done when: the player and the next threat stay in view at full speed; no jitter on landing, respawn or level edges

## Combat
### melee
said as: attack, sword, punch, hit enemies, combo, fighting
expert terms: wind-up, active and recovery frames, hitbox and hurtbox, combo window, hit-stop
must cover: timing of each phase, hitbox shape and the frames it is live, one hit per target per swing, what can cancel the attack, hit feedback
often forgotten: hitting several targets, attacking while moving or airborne, buffered next attack, whiffing
decisions: combat-style, combo-depth
related: hit-reactions, damage, game-feel
### shooting
said as: shoot, gun, bullets, projectile, aim, fire
expert terms: hitscan or projectile, fire rate, spread and recoil, muzzle velocity, object pooling
must cover: fire rate and ammo, aim source, projectile speed, lifetime and collision, damage and falloff, impact effects
often forgotten: fast bullets passing through thin targets, friendly fire, off-screen clean-up, aim help on gamepad and touch
decisions: shot-type, ammo-model
related: damage, pooling, game-feel
### damage
said as: health, damage, hp, lives, die, kill
expert terms: damage pipeline, armour and resistance, damage types, invincibility frames
must cover: formula and order of modifiers, invincibility window after a hit, death sequence, health display
often forgotten: overkill, healing limits, damage in the same frame from two sources, rounding
decisions: death-penalty
related: hit-reactions, health-bar, checkpoints
### hit-reactions
said as: enemy reacts, flinch, stun, stagger, getting hit
expert terms: hit-stun, stagger threshold, poise, invincibility frames
must cover: reaction by damage size, duration, protection from being stun-locked, visual and sound cue
often forgotten: bosses resisting, reactions interrupting attacks
related: melee, knockback, damage
### abilities
said as: skills, spells, powers, ultimate, special move, power-up
expert terms: cooldown, resource cost, cast time, targeting mode, status effects, data-driven abilities
must cover: activation and targeting, cost and cooldown, effect and duration, how effects stack, readiness display
often forgotten: cancelling a cast, target dying mid-cast, being silenced or stunned
decisions: ability-limit
related: damage, hud, skill-tree
### towers
said as: tower, tower defence, turret, waves, place towers
expert terms: target priority, attack range and fire rate, damage per second per cost, upgrade paths, wave budget, leak
must cover: placement rules and preview, targeting priority, upgrade and sell, counter relationships between towers and enemies, what a leak costs
often forgotten: blocking the whole path, wasted shots on dying targets, range display, speed-up control
decisions: tower-path, tower-targeting
related: waves, economy, pathfinding
done when: each attack hits a target at most once; a new player can tell why they were hit; attack timing values are data, not scattered constants

## Enemy AI
### perception
said as: smarter enemies, enemies see me, stealth, notice, detect, dumb enemies
expert terms: sight cone, line of sight, hearing radius, last known position, suspicion meter
must cover: view distance and angle, line-of-sight checks at a fixed interval, reaction delay, memory after losing the player, returning to patrol
often forgotten: a visible or audible tell when noticed, seeing through walls, alerting friends
decisions: enemy-tactics, enemy-difficulty
related: behaviour, pathfinding
### behaviour
said as: enemy ai, enemies attack, enemy chases me, make enemies fight back, patrol, smarter
expert terms: finite state machine, behaviour tree, utility scoring, telegraphing, leash range
must cover: states and what moves between them, attack selection and spacing, telegraph before each attack, cooldown between attacks, what happens when stuck
often forgotten: all enemies attacking at once, a limit on simultaneous attackers, decision interval for performance, debug view of state
decisions: enemy-tactics, enemy-difficulty
related: perception, pathfinding, melee, encounter
### pathfinding
said as: enemies get stuck, find path, follow path, navigate, walk around walls
expert terms: A*, navigation mesh, flow field, steering, local avoidance
must cover: grid, mesh or waypoints, how often paths are recalculated, avoidance between units, no-path fallback
often forgotten: moving obstacles, many units recalculating in one frame, corner cutting
related: behaviour, towers
### encounter
said as: enemy types, more enemies, variety, harder fights
expert terms: enemy roles, encounter budget, combined arms, pacing
must cover: a distinct role for each enemy, counter-play for each, how types combine, introduction order
often forgotten: telling types apart at a glance, one enemy that beats every strategy
decisions: enemy-difficulty
related: behaviour, waves, difficulty
### boss
said as: boss, boss fight, final boss, big enemy
expert terms: phases, telegraphed attack patterns, punish windows, enrage, arena design
must cover: phases and what triggers them, 3 to 5 readable attacks, openings to strike back, health display, arena limits
often forgotten: quick retry, skippable intro after the first try, phase change in mid-attack
decisions: boss-phases
related: behaviour, camera-framing, checkpoints
### waves
said as: waves, spawn, spawner, horde, endless, more enemies come
expert terms: wave budget, spawn director, spawn telegraph, intensity curve
must cover: what each wave contains, spawn positions and spacing, rest between waves, when a wave counts as cleared, scaling
often forgotten: spawning on the player, a cap on living enemies, one hidden enemy blocking progress
decisions: wave-start
related: encounter, difficulty, pooling
done when: an observer can name what the enemy is about to do before it does it; an enemy never stays stuck for more than about 2 seconds; 30 active enemies stay within the frame budget

## Engineering
### game-setup
said as: make a game, new game, start a game, game idea, prototype, vertical slice
expert terms: core loop, vertical slice, greybox prototype, design pillars, scope
must cover: core loop in one line, one playable mechanic first, win and lose states, controls, what the first playable proves
often forgotten: cutting scope, a restart button, testing the fun before the art
decisions: engine, dimension, view, genre, platform, players
related: core-loop, game-loop
### game-loop
said as: game loop, update, physics weird, speed changes on other computers
expert terms: fixed timestep with interpolation, delta time, deterministic update order
must cover: fixed simulation step, interpolated rendering, a cap on catch-up steps, pause
often forgotten: mixing frame-based and time-based code, long frames after a pause
related: collision, performance
### collision
said as: collision, walk through walls, hit detection, physics, falls through floor
expert terms: swept collision, collision layers, axis separation, broad and narrow phase
must cover: shapes and layers, fast objects, sliding along walls, trigger or solid
often forgotten: corners and seams, spawning inside something, slopes
related: game-loop, tilemap
### pooling
said as: lots of bullets, many enemies, slow with many things
expert terms: object pooling, spatial partitioning, batching, instancing
must cover: pool sizes, full reset on reuse, neighbour lookup, draw calls
often forgotten: stale state on reused objects, pools that grow forever
related: performance, waves
### performance
said as: lag, slow, fps, stutter, optimise, runs badly
expert terms: frame budget, profiling, CPU or GPU bound, garbage collection, level of detail
must cover: target frame rate and device, measuring before changing, the biggest cost first, a repeatable test scene
often forgotten: worst frames rather than the average, memory growth over time
related: pooling, particles
### architecture
said as: clean up code, structure, organise, add more types easily, refactor
expert terms: entity-component design, data-driven definitions, event bus, separation of simulation and view
must cover: content defined in data, clear ownership of state, simulation testable without drawing
often forgotten: designing for content that may never exist, live tuning
related: game-loop, saving
### saving
said as: save, load, save progress, continue
expert terms: versioned save data, migration, autosave, atomic write
must cover: exactly what is saved, when, version number and migration, damaged or missing saves
often forgotten: closing during a save, several slots, saving references instead of ids
decisions: save-model
related: checkpoints, inventory
done when: the simulation runs in a test without drawing anything; 10 minutes of play shows no steady memory growth

## Levels and world
### level-design
said as: level, map, stage, make a level, world
expert terms: greybox, critical path, landmarks, sight lines, teach-test-twist
must cover: the goal of the level, one idea it teaches, start, critical path and exit, pacing of tension and rest, metrics such as jump height and distance
often forgotten: ways to get stuck, signposting, optional rewards off the path
decisions: level-build
related: checkpoints, difficulty, tilemap
### tilemap
said as: tiles, tilemap, grid, terrain, ground
expert terms: tile size, autotiling, collision layer, layered tilemaps
must cover: tile size and grid, layers, collision data, authoring format
often forgotten: seams between tiles, one-way platforms, merging collision shapes
related: level-design, collision
### procedural
said as: random levels, generate, procedural, infinite, roguelike
expert terms: seeded generation, constraints, room templates, wave function collapse, validation pass
must cover: a seed that reproduces the result, hard rules that keep it winnable, a validation step, difficulty over distance
often forgotten: repetition players notice, generation time, sharing seeds
decisions: procgen-method
related: level-design, difficulty
### checkpoints
said as: checkpoint, respawn, restart, save point, try again
expert terms: checkpoint, respawn state, retry time
must cover: what is restored and what is kept, spacing, time from death to control under about 2 seconds, safe spawn position
often forgotten: enemies near the spawn, saving in a losing state
decisions: death-penalty
related: damage, saving
### interaction
said as: open door, pick up, interact, chest, button, talk to, npc
expert terms: interactable interface, interaction range, prompt, focus selection
must cover: how the target is chosen, prompt, range and facing, states and one-time use
often forgotten: two targets in range, interrupted actions, prompt matching the input device
related: inventory, hud, dialogue
### puzzles
said as: puzzle, riddle, switches, block pushing
expert terms: teach-test-twist, solution space, reset state, hint system
must cover: the rule being taught, valid solutions, reset, feedback on progress
often forgotten: unwinnable states, accidental solutions, hints
related: level-design, tutorial
### dialogue
said as: story, dialogue, quest, talk, cutscene
expert terms: dialogue graph, conditions and flags, quest state machine, localisation keys
must cover: data format separate from code, branching conditions, skip and speed controls, quest states and tracking
often forgotten: quests done out of order, long text in other languages, replaying lines
related: interaction, saving
done when: the level can be finished with the player's real jump and speed values; there is no place where the player is stuck without a way to restart

## Movement and feel
### walk
said as: move, walk, controls, make him move, wasd
expert terms: locomotion state machine, acceleration and deceleration curves, input vector normalisation
must cover: states and transitions, separate speed-up and slow-down rates, equal speed on diagonals, the same time basis the game already uses
often forgotten: turning rate, analog stick dead zone, behaviour on slopes and edges
decisions: movement-feel
related: run, jump, camera-follow
### run
said as: run, sprint, go fast, move faster, speed up
expert terms: run state in the locomotion state machine, acceleration curve, input buffering, momentum
must cover: idle to walk to run to stop transitions, run speed as a multiple of walk speed (1.6 to 1.9x to start), run into jump and landing back into run, animation speed matched to ground speed, collision at run speed
often forgotten: run key held while airborne, passing through thin walls at speed
decisions: run-input, run-limit, movement-feel, run-actions
related: walk, jump, dash, blend-trees, camera-follow
### jump
said as: jump, double jump, jump higher, hop
expert terms: variable jump height, coyote time (80 to 120 ms), jump buffering (100 to 150 ms), apex hang, fall gravity multiplier
must cover: gravity and initial velocity derived from target height and time to apex, stronger gravity when falling, early release cuts the jump short, ground detection, air control amount
often forgotten: bumping a ceiling, corner correction, terminal velocity, resetting extra jumps on landing
decisions: jump-count, movement-feel
related: walk, run, dash, collision
### dash
said as: dash, dodge, roll, evade, blink
expert terms: burst velocity over a fixed duration, invincibility window, cooldown, cancel rules
must cover: distance and duration, direction when no input is held, what it cancels and what cancels it, cooldown or charges
often forgotten: dashing into walls, dash in mid-air, afterimage or trail to sell the speed, buffered dash
decisions: dash-protection, dash-limit
related: run, hit-reactions, game-feel
### game-feel
said as: feels bad, feels floaty, make it juicy, more satisfying, clunky, polish, feels boring to play
expert terms: game feel, hit-stop (40 to 100 ms), squash and stretch, screen shake, input latency, anticipation and follow-through
must cover: response on the same frame as input, feedback in motion, sound and visuals for each key action, one tuning place for all values
often forgotten: effects that hide gameplay, a setting to reduce shake and flashes, consistent strength across actions
decisions: feedback-strength
related: walk, melee, particles, sound-effects
### knockback
said as: push back, knock back, bounce, fling
expert terms: impulse, knockback curve, hit-stun, control lockout
must cover: direction source, force falloff, how long control is lost, wall and ledge behaviour
often forgotten: being knocked into pits, chain knockback, heavy enemies resisting
related: melee, hit-reactions
### vehicle
said as: car, driving, drift, ride, ship, fly
expert terms: arcade or simulated handling, steering angle by speed, lateral friction, drag
must cover: throttle, brake and reverse, turning radius by speed, grip and drift, collision response
often forgotten: recovering when flipped or stuck, camera lag at speed, engine sound pitch
decisions: movement-feel
related: camera-follow, collision
done when: movement speed does not change with frame rate, where the game already runs on elapsed time; no visible pop or foot slide between states; all tuning values are in one place and can be changed without touching logic

## Multiplayer
### netcode
said as: multiplayer, online, play with friends, co-op, pvp, laggy
expert terms: authoritative server, client prediction, reconciliation, entity interpolation, lag compensation, tick rate
must cover: who owns the truth, what is synchronised and how often, hiding delay for own and other players, joining and leaving, behaviour at 150 ms and 2% loss
often forgotten: host leaving, version mismatch, cost of servers, testing with simulated lag
decisions: net-model, player-count
related: matchmaking, anti-cheat
### matchmaking
said as: lobby, matchmaking, invite, room, party
expert terms: lobby state, room codes, skill rating, backfill
must cover: create, join and leave, ready state, full or closed rooms, reconnecting
often forgotten: too few players online, host change, names and moderation
related: netcode
### anti-cheat
said as: cheating, hackers, fair, fake scores
expert terms: server validation, sanity limits, replay verification
must cover: never trusting results from the client, limits on speed, rate and score, what happens to rejected results
often forgotten: false positives from lag, logging evidence
related: netcode, leaderboard
### leaderboard
said as: leaderboard, high score, ranking, scores
expert terms: score validation, ties, time windows, percentile rank
must cover: score definition and ties, daily, weekly or all-time, server checks, showing the player's own rank
often forgotten: impossible scores at the top, offensive names, empty boards at launch
decisions: leaderboard-scope
related: anti-cheat, unlocks
### local-multiplayer
said as: split screen, two players, same keyboard, couch co-op
expert terms: per-player input, shared or split camera, join in progress
must cover: device assignment, camera with players apart, telling players apart
often forgotten: keyboards that drop simultaneous keys, controller disconnect
related: camera-framing
done when: playable with 150 ms delay and 2% packet loss; an edited client cannot change another player's result or its own score

## Progression and economy
### core-loop
said as: boring, not fun, no reason to play, more fun, addictive, engaging, repetitive
expert terms: core loop, reward schedule, meaningful choice, session length, flow
must cover: the loop in one line, what changes between rounds, a real choice each minute, short, medium and long goals
often forgotten: finding where it gets dull before adding content, cutting dead time
decisions: boredom-point
related: difficulty, game-feel, unlocks
### economy
said as: coins, money, gold, currency, shop, buy, prices
expert terms: sources and sinks, earn rate, price curve, inflation
must cover: how it is earned and spent, earn rate per minute, price curve, pickup radius and feedback, saving the balance
often forgotten: coins left behind, hoarding, exploits that repeat a reward
decisions: currency-use, currency-loss
related: unlocks, loot, saving
### difficulty
said as: too easy, too hard, balance, difficulty, harder over time
expert terms: difficulty curve, dynamic difficulty, time to kill, assist options
must cover: which numbers scale and how, peaks and rests, target success rate, options
often forgotten: raising health alone makes fights dull, skill differences between players
decisions: difficulty-model
related: encounter, waves, tutorial
### levelling
said as: xp, level up, experience, stats, stronger
expert terms: experience curve, stat growth, power curve, soft cap
must cover: experience sources, curve formula, what a level gives, how enemies keep pace, level-up moment
often forgotten: grinding easy enemies, several levels at once
related: skill-tree, difficulty
### skill-tree
said as: skill tree, upgrades, talents, build, perks
expert terms: build diversity, trade-offs, prerequisite graph, respec
must cover: choices that change play rather than add percentages, prerequisites, respec rule, preview of effects
often forgotten: one dominant path, dead nodes, choice overload
related: levelling, abilities
### loot
said as: loot, drops, items, rare, chest rewards, weapons
expert terms: weighted loot table, rarity tiers, pity timer, item affixes
must cover: table and weights, rarity display, protection from bad streaks, what happens to duplicates
often forgotten: full inventory, seeding for fairness
related: inventory, economy
### inventory
said as: inventory, bag, items, equip, backpack
expert terms: slot model, stacking, item definitions and instances, equip slots
must cover: capacity, stacking, sort and compare, equip and drop, saving
often forgotten: full bag on pickup, gamepad and touch use, item removed in an update
decisions: inventory-model
related: loot, interaction, saving
### unlocks
said as: unlock, achievements, rewards, collectibles, daily
expert terms: meta-progression, unlock pacing, achievement events, streaks
must cover: what unlocks and when, how progress is shown, stored state
often forgotten: progress earned before the feature existed, punishing missed days
related: core-loop, economy
done when: earning and spending rates are written down and match a 10-minute play session; progress survives closing and reopening the game

## Release and learning
### playtesting
said as: test with friends, feedback, playtest, is it fun
expert terms: playtest script, observation over opinion, think-aloud, hypothesis
must cover: the question being tested, tasks, what to watch, 5 or so fresh players, what result changes the plan
often forgotten: explaining the game to testers, asking leading questions
related: analytics, core-loop
### analytics
said as: analytics, track players, where do they quit, metrics
expert terms: funnel, retention, event schema, death heatmap
must cover: questions first, then events, first-session funnel, consent and privacy, version on every event
often forgotten: logging everything and using none, test sessions in the data
related: playtesting, difficulty
### store-page
said as: steam page, trailer, release, publish, launch
expert terms: hook in the first five seconds, capsule art, wishlist, genre tags
must cover: one-sentence hook, gameplay first in the trailer, readable capsule at small size, accurate tags
often forgotten: starting early, logo intros, screenshots without UI context
related: playtesting
### monetisation
said as: make money, ads, in-app purchases, sell
expert terms: premium or free-to-play, rewarded ads, cosmetic purchases, conversion
must cover: model matched to genre and platform, where offers appear, never interrupting play, rules for children and regions
often forgotten: pay-to-win perception, refund handling
decisions: money-model
related: economy, analytics
done when: the result can be judged from numbers or observed behaviour, not opinion

## UI and onboarding
### hud
said as: hud, ui, show score, timer, on screen, minimap
expert terms: information hierarchy, safe area, diegetic UI, readability at a glance
must cover: what the player needs each second, placement and size, update on change, safe margins
often forgotten: covering the action, small screens, contrast against any background
related: health-bar, menus
### health-bar
said as: health bar, hp bar, hearts, show health
expert terms: delayed damage trail, world-space or screen-space bar, low-health warning
must cover: current and lost health shown apart, change animation, low-health cue, above enemies or on the HUD
often forgotten: not relying on colour alone, hiding full bars, many bars overlapping
decisions: health-display
related: hud, damage
### menus
said as: menu, main menu, pause, settings, options, start screen
expert terms: screen stack, focus navigation, input remapping, pause state
must cover: screens and the way back from each, keyboard, gamepad and pointer navigation, what pausing stops, saved settings
often forgotten: focus lost after closing a dialog, audio while paused, quitting without saving
related: hud, accessibility
### tutorial
said as: tutorial, teach, explain controls, new players confused, onboarding, instructions
expert terms: teach by doing, contextual prompts, first-session flow, scaffolded difficulty
must cover: one mechanic at a time in a safe place, prompts shown on need, proof the player did it, skip
often forgotten: text nobody reads, returning players, prompts matching the input device
related: level-design, difficulty
### accessibility
said as: accessible, colour blind, easier controls, subtitles
expert terms: remappable controls, colour-safe palettes, hold or toggle options, reduced motion
must cover: remapping, text size, no meaning by colour alone, reduced shake and flashes
often forgotten: quick-time events, one-handed play
related: menus, camera-shake
done when: every screen works with each supported input device; text is readable on the smallest supported screen

## Web platform
### rendering
said as: canvas, draw, render, graphics, blurry, webgl, 3d in browser
expert terms: WebGL or WebGPU with fallback, device pixel ratio, sprite batching, context loss
must cover: library choice matched to 2D or 3D, scaling for device pixel ratio with a cap of 2, resize handling, recovery from context loss
often forgotten: blurry canvas on high-density screens, WebGPU missing on some devices
decisions: web-engine
related: web-performance, web-loading
### web-loading
said as: loading, takes long to load, loading screen, size, big download
expert terms: first-load budget, asset streaming, texture atlas, code splitting, cache headers
must cover: playable within about 5 seconds on a phone connection, first scene under about 5 MB, progress display, compressed textures and audio
often forgotten: failed asset downloads and retry, fonts, old files after an update
related: rendering, web-performance
### web-performance
said as: laggy in browser, stutter, fps, phone gets hot
expert terms: 16.7 ms frame budget, garbage-collection stutter, draw calls, web worker
must cover: no allocation inside the frame loop, requestAnimationFrame with a fixed simulation step, testing on a mid-range phone, draw call count
often forgotten: 120 Hz screens, heat slowing phones after a few minutes
related: game-loop, pooling, rendering
### touch-controls
said as: mobile, touch, phone controls, joystick, tap, swipe
expert terms: pointer events, virtual stick, thumb zones, gesture conflicts
must cover: controls in reach of both thumbs, several touches at once, targets of 44 px or more, turning off page scroll, zoom and long-press over the game
often forgotten: notches and safe areas, rotation, fingers covering the action
decisions: touch-scheme
related: web-input, hud
### web-input
said as: keyboard, controls, keys stuck, input
expert terms: key codes by position, focus loss handling, Gamepad API, pointer lock
must cover: event.code so other keyboard layouts work, clearing held keys on blur, preventing scroll on arrows and space only while playing
often forgotten: browser shortcuts, typing in a chat or name box, pointer lock being refused
related: touch-controls, walk, run
### web-audio
said as: no sound, sound in browser, music doesnt play, audio
expert terms: Web Audio API, unlock on first gesture, decoded buffers, audio sprites
must cover: starting audio after the first tap or key, resuming after a tab switch, low-delay playback for effects
often forgotten: silent switch on iPhone, formats Safari accepts
related: sound-effects, music
### tab-lifecycle
said as: pause when i leave, tab, background, alt tab
expert terms: Page Visibility API, timer throttling, clamped delta time
must cover: pausing and muting when hidden, clamping the first frame after return, clearing held keys
often forgotten: online matches that cannot pause, phone calls and lock screen
related: game-loop, web-input
### web-saves
said as: save in browser, keep progress, account, cloud save
expert terms: localStorage or IndexedDB, versioned saves, cloud sync, guest accounts
must cover: storage choice by size, version and migration, private browsing and cleared storage, optional sign-in without losing guest progress
often forgotten: Safari removing old storage, two tabs open
decisions: web-save-place
related: saving
### sharing
said as: viral, share, challenge friends, share score, link
expert terms: share link with state, Web Share API, preview card, challenge loop
must cover: a link that opens straight into play, result text or image that makes sense outside the game, preview card, replay or same-seed challenge
often forgotten: sign-in walls on shared links, spoilers, desktop fallback for sharing
decisions: share-format
related: leaderboard, unlocks
### web-leaderboard
said as: online scores, leaderboard, stop fake scores
expert terms: server-side score verification, input replay, signed session, rate limiting
must cover: checking a score on the server from inputs or plausible limits, rate limits, one-time session token
often forgotten: the browser code is readable, so it can never hold a secret
related: leaderboard, anti-cheat
done when: playable within 5 seconds on a mid-range phone over a 4G connection; switching tabs mid-action and returning causes no jump, stuck key or stray sound; works in current Chrome, Safari and Firefox, on desktop and phone; steady 60 frames per second for 5 minutes on a mid-range phone

## Decision bank (recommended option first)
- dimension [2D or 3D] (project fact) Is the game 2D or 3D? Ask when: movement, camera or art depends on it.
  - 2D | Work in two dimensions, with sprites and 2D physics.
  - 3D | Work in three dimensions, with models and 3D physics.
- view [View] (project fact) How does the player see the game? Ask when: movement, camera or aiming depends on it.
  - Side view | Use side-on movement with gravity.
  - Top-down | Use top-down movement on two axes with no gravity.
  - Third person | Put the camera behind the character and move relative to it.
  - First person | Move and aim from the character's eyes.
- genre [Genre] (project fact) What kind of game is it? Ask when: starting a new game with no genre given.
  - Action or platformer | Put responsive movement and timing first.
  - Strategy or tower defence | Put readable choices and counter-play first.
  - Role-playing | Put progression and character growth first.
  - Puzzle or casual | Put short sessions and instant clarity first.
- platform [Platform] (project fact) Where will people play it? Ask when: controls or performance limits depend on it.
  - PC | Support keyboard and mouse, with gamepad as an option.
  - Phone | Design for touch, small screens and interruptions.
  - Both PC and phone | Support keyboard and touch from the start, sharing one input layer.
- players [Players] (project fact) How many people play together? Ask when: starting a new game, or the feature differs online.
  - Single player | No networking; state lives on the device.
  - Local co-op | Several players on one device, each with their own input.
  - Online | Keep game state on an authoritative server from the start.
- run-input [Run input] How does the player start running? Ask when: running or sprinting is being added.
  - Hold a key | Run while the key is held and return to walking on release; a key held in the air applies on landing.
  - Toggle on and off | One press starts running and another stops it; stopping movement also ends it.
  - Automatic after walking | Build up from walk to run after about 0.6 s of steady movement.
- run-limit [Run limit] What limits running? Ask when: running or sprinting is being added.
  - Nothing | Running is unlimited, with no meter.
  - Stamina bar | Running drains stamina, which refills after a short delay; running stops at zero and needs about 20% to start again.
  - Cooldown | Running lasts a fixed time, then recharges.
- movement-feel [Feel] How should movement feel? Ask when: movement is being created or changed in a way that needs acceleration values.
  - Snappy, arcade | Reach top speed in about 0.1 s and stop in about 0.08 s, with near-instant turns.
  - Weighty, realistic | Reach top speed in about 0.4 s, with a visible wind-up, slower turns and a short slide to stop.
  - Slippery, momentum | Keep speed after input ends, so slowing and turning are skills in themselves.
- run-actions [When runni] What can the player do while running? Ask when: running is being added and jumping or attacking exists or is implied.
  - Jump and attack | Jumping keeps horizontal run speed, and attacking does not cancel the run.
  - Jump only | Jumping keeps run speed; attacking drops to walking speed.
  - Nothing else | Any other action ends the run.
- jump-count [Air jumps] How many jumps before landing? Ask when: a jump is being created and the number is not given.
  - One | Allow a single jump, reset by touching the ground.
  - Two (double jump) | Allow a second jump in the air with its own height and effect, reset on landing.
- dash-protection [Dodge safety] Is the player safe from damage while dashing? Ask when: a dash, dodge or roll is being added to a game with damage.
  - Yes, briefly | Give invincibility for the first 60% of the dash, with a clear visual cue.
  - No, only distance | The dash avoids damage only by moving out of the way.
- dash-limit [Dash limit] How often can the player dash? Ask when: a dash is being added.
  - Short cooldown | Allow one dash about every 0.8 s, with a cue when it is ready.
  - Charges | Give two charges that refill one at a time.
  - Once per jump | Allow unlimited ground dashes but one in the air until landing.
- feedback-strength [Impact] How strong should impact effects be? Ask when: effects, shake or polish are the point of the request.
  - Punchy but readable | Use brief hit-stop, light shake and short particles that never hide a threat.
  - Subtle | Use small motion and sound cues with no shake.
  - Over the top | Use heavy shake, long hit-stop and large effects, with a setting to reduce them.
- combat-style [Fight style] What should winning a fight depend on? Ask when: a combat system is being created.
  - Timing and dodging | Use clear telegraphs and punish windows, with few but meaningful hits.
  - Fast combos | Use short recovery, generous cancels and many weaker enemies.
  - Positioning | Give attacks strong direction and range rules, so where you stand decides the fight.
- combo-depth [Combo] How many attacks chain together? Ask when: melee attacks are being added.
  - Three-hit chain | Chain three attacks with a stronger last hit and a combo window of about 0.4 s.
  - Single attack | Use one attack with no chain.
  - Branching combos | Let light and heavy inputs branch into different finishers.
- shot-type [Shot type] Do shots travel or hit instantly? Ask when: shooting is being added.
  - Travel (dodgeable) | Fire pooled projectiles with visible speed, swept collision and a lifetime.
  - Instant hit | Cast a ray on fire, with a tracer and impact effect.
- ammo-model [Ammo] What limits shooting? Ask when: shooting is being added.
  - Fire rate only | Allow unlimited ammo, limited by fire rate.
  - Magazine and reload | Use a magazine with a reload that can be interrupted, and unlimited reserve.
  - Limited pickups | Make ammo scarce, found in the level, with a dry-fire cue at zero.
- death-penalty [On death] What happens when the player dies? Ask when: death, lives or respawning is part of the request and not described.
  - Back to checkpoint | Respawn at the last checkpoint within about 2 seconds, keeping progress.
  - Restart the level | Restart the level from its beginning with its starting state.
  - Run is over | End the run and return to the start, keeping only permanent unlocks.
- ability-limit [Ability use] What limits using abilities? Ask when: abilities or spells are being added.
  - Cooldown | Give each ability its own cooldown, shown on its icon.
  - Shared energy | Spend from one energy pool that refills over time or through fighting.
  - Limited uses | Give a fixed number of uses, refilled at checkpoints.
- tower-path [Enemy path] Can towers change the path enemies take? Ask when: a tower defence is being created or its placement designed.
  - Fixed path | Enemies follow a set route, and towers go only beside it.
  - Players build the maze | Towers block movement and enemies re-route; refuse any placement that closes the last route.
- tower-targeting [Targeting] How do towers choose who to shoot? Ask when: towers or turrets are being added.
  - First, with a choice | Default to the enemy furthest along the path, with a per-tower setting for first, strongest or nearest.
  - Always the nearest | Always shoot the nearest enemy in range.
- enemy-tactics [Tactics] What should smarter enemies do that they don't do now? Ask when: enemy behaviour is being created or improved without saying how.
  - Flank and take turns | Limit simultaneous attackers to about two while others move to open angles.
  - Protect themselves | Retreat, take cover or heal when health is low.
  - Call for help | Alert allies within a radius, with a visible tell the player can interrupt.
  - Predict the player | Aim or move to where the player will be, with a cap so it can be dodged.
- enemy-difficulty [Toughness] How hard should they be to beat? Ask when: enemies are being created or made harder with no target given.
  - Fair and readable | Telegraph every attack for 0.4 s or more and react after about 0.25 s.
  - Punishing | Shorten telegraphs to about 0.25 s and punish missed attacks.
  - Scales over time | Start gentle and raise speed, variety and numbers with progress.
- boss-phases [Boss phases] How should the boss fight develop? Ask when: a boss is being added.
  - Two or three phases | Change the attack set at health thresholds, with a brief invulnerable transition.
  - One phase that speeds up | Keep one attack set and shorten its gaps as health falls.
- wave-start [Next wave] When does the next wave start? Ask when: enemy waves are being added.
  - Timer, or start early | Count down between waves, with a button to start early for a bonus.
  - When all are dead | Start after the last enemy dies and a short rest, marking the last few so none hides.
  - Constant stream | Spawn continuously and raise the rate over time.
- level-build [Level source] How are levels made? Ask when: levels are being created and the method is not given.
  - Hand-made | Store each level as data in an editable format, built by hand.
  - Generated | Generate levels from a seed with rules that keep them winnable.
  - Hand-made pieces, mixed | Assemble hand-made rooms in a seeded order.
- procgen-method [Generation] How random should the levels be? Ask when: procedural generation is being added.
  - Hand-made rooms, shuffled | Join room templates through matching exits, then validate the route.
  - Fully generated | Generate layout from rules or noise, then run a check that rejects unwinnable results.
- boredom-point [When dull] When does it start to feel boring? Ask when: the person says the game is boring or not fun without saying where.
  - In the first minute | Work on the main action itself, its response, feedback and first goal, before adding content.
  - After ten minutes or so | Add variety and escalation to later rounds, such as new threats, choices and twists.
  - After a few sessions | Add longer goals, such as unlocks, builds and goals that carry over.
- currency-use [Coins buy] What are coins spent on? Ask when: coins or money are being added.
  - Upgrades | Sell upgrades that change how the player plays, on a rising price curve.
  - Cosmetics | Sell looks only, with no effect on power.
  - Just score | Coins only add to the score and are never spent.
- currency-loss [On death] Are coins lost on death? Ask when: coins are being added to a game where the player can die.
  - Keep them all | Coins stay banked through death.
  - Drop some, recoverable | Drop half at the place of death, to be picked up once.
  - Lose them all | Reset to zero on death, with a way to bank them earlier.
- difficulty-model [Difficulty] How should difficulty be set? Ask when: balancing or difficulty is the point of the request.
  - Same for all, rising | Use one tuned curve that rises with progress, with peaks and rests.
  - Player picks a level | Offer named difficulty options that change speed, damage and timing, not only health.
  - Adapts to the player | Adjust within narrow limits from recent deaths and successes.
- inventory-model [Inventory] What limits what the player carries? Ask when: an inventory is being added.
  - Slots with stacks | Use a fixed number of slots, with stack limits per item.
  - No limit | Carry everything, with sorting and search.
  - Weight or grid | Make space itself the puzzle, by weight or item shape.
- health-display [Health bars] Where should health be shown? Ask when: a health bar is being added and its place is not given.
  - Player on HUD, enemies above | Show the player's health on the HUD and enemy bars above them once damaged.
  - HUD only | Show only the player's health, on the HUD.
  - No bars | Show health through the character's look, sound and screen effects.
- art-source [Art] What art should it use for now? Ask when: visuals are needed and none exist.
  - Simple placeholders | Use plain shapes in a fixed palette, named so real art can replace them.
  - Free asset pack | Use one consistent free pack and record its licence.
  - Generate it in code | Draw shapes and effects in code with a clear style guide.
- net-model [Network] How do players connect? Ask when: online play is being added.
  - Dedicated server | Run an authoritative server; clients send inputs, predict locally and correct.
  - One player hosts | One player's game is the authority, with handling for the host leaving.
  - Turn-based | Exchange turns through a server, so delay does not matter.
- player-count [Match size] How many players in one match? Ask when: online play is being added.
  - 2 to 4 | Tune sync and camera for 2 to 4 players.
  - 5 to 10 | Send only what is relevant to each player, for up to 10.
  - More than 10 | Plan for interest management and higher server cost from the start.
- leaderboard-scope [Leaderboard] Which scores should the leaderboard show? Ask when: a leaderboard is being added.
  - Daily and all-time | Keep a daily board and an all-time board, and always show the player's own rank.
  - Friends only | Rank only friends or a shared group.
  - All-time only | Keep one permanent board.
- save-model [Saving] When does the game save? Ask when: saving is being added.
  - Automatically | Save at checkpoints and on exit, with a small saving indicator.
  - Player chooses | Save on demand into several slots.
  - Both | Autosave to its own slot, plus manual slots.
- money-model [Earning] How should the game make money? Ask when: monetisation is the point of the request.
  - One-off price | Sell the full game once, with a demo.
  - Free with optional ads | Offer rewarded ads the player chooses, never during play.
  - Free with cosmetics | Sell looks only, never power.
- engine [Library] (project fact) Which library is the game built with? Ask when: nothing says which library and the answer changes the code.
  - Phaser (2D) | Use Phaser 3 scenes, input and arcade physics.
  - Three.js (3D) | Use Three.js for rendering, with the game logic kept separate.
  - PixiJS (2D drawing only) | Use PixiJS for drawing, with your own loop, input and collision.
  - Plain canvas | Use the 2D canvas API with no game library.
- web-engine [Rendering] What should draw the game? Ask when: rendering is being set up or replaced.
  - WebGL | Use WebGL 2, which works on nearly all current devices.
  - WebGPU, WebGL fallback | Use WebGPU where present and fall back to WebGL 2 with matching visuals.
  - Plain 2D canvas | Use the 2D canvas, suited to fewer than a few hundred moving objects.
- touch-scheme [Touch] How should it play on a phone? Ask when: touch controls are being added.
  - Virtual stick and buttons | Show a stick that appears under the left thumb, with action buttons on the right.
  - Taps and swipes | Map actions to taps and swipes, with no on-screen buttons.
  - Tilt | Steer by tilting, after asking for motion permission, with a touch fallback.
- web-save-place [Save place] Where should progress be kept? Ask when: saving is being added to a browser game.
  - In the browser | Save on the device with a version number, and offer an export code.
  - Browser, plus account | Save on the device first and sync when the player signs in, asking which to keep on conflict.
- share-format [Share] What do players share? Ask when: sharing or going viral is the point of the request.
  - Result plus a challenge link | Share a short result and a link that starts the same challenge.
  - Image or short clip | Create an image or clip of the best moment, with the link beside it.
  - Link only | Share a link with a rich preview card.

# Worked examples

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


## character should be able to run (web version)

As in the main example, plus a "Web" section: avoid keys the browser uses, and read event.code so other keyboard layouts work; clear held keys when the tab loses focus, so the character doesn't keep running; provide a touch equivalent, such as pushing the virtual stick to its edge.
