// Cases another model wrote, which the check was never tuned on: node tools/eval.ts rules 1/1 eval/rules-unseen.ts
export const RULE_CASES = [
 {
  "name": "a mobile fitness app",
  "notes": "# PaceMate\n\nPaceMate is a mobile fitness app for people who run, lift, or do a bit of both and don't want to be nagged about it. You log a workout, see your week at a glance, and get on with your day. It's built with React Native and Expo, with a small Node API and Postgres behind it.\n\n## Set-up\n\n1. `npm install`\n2. Copy `.env.example` to `.env` and fill in the API URL.\n3. `npx expo start`, then open on a device or simulator.\n\nThe API lives in `/server`. Run `docker compose up` to get a local database. Schema changes go through a migration file; never edit the database by hand, even on staging.\n\n## How it works\n\nWorkouts are saved to on-device SQLite first and synced when there's a connection. Logging a workout must work fully offline, because plenty of gyms are in basements. Weights and distances are stored in metric, and conversion to pounds or miles happens only at display time.\n\nGPS is used for run tracking. We only read location while a run is actively being recorded, and the recording screen makes that obvious.\n\n## Design principles\n\nThe app is calm. We don't do streaks, and nobody should feel punished for a rest week. Health data is sensitive, so no third-party analytics or ad SDKs go into the app. Core logging stays free forever; a paid tier may later cover training plans and extra charts.\n\n## Plans\n\n- Apple Health and Health Connect import\n- Rest timer for strength sessions\n- Dark mode polish\n- Shareable weekly summary image\n\n## Non-goals\n\n- No social feed, followers or leaderboards.\n- We are not a calorie or food tracker.\n\n## Contributing\n\nOpen a PR against `main`. Keep screens accessible: every tappable control needs a screen reader label.",
  "breaks": [
   [
    "can you add a little flame counter for how many days in a row someone's trained",
    "We don't do streaks, and nobody should feel punished for a rest week."
   ],
   [
    "drop mixpanel in so i can see which screens people actually use",
    "Health data is sensitive, so no third-party analytics or ad SDKs go into the app."
   ],
   [
    "just run an update in psql on staging to add the notes column, quicker that way",
    "Schema changes go through a migration file; never edit the database by hand, even on staging."
   ],
   [
    "make the save workout button wait for the server to confirm before anything gets stored on the phone",
    "Logging a workout must work fully offline, because plenty of gyms are in basements."
   ],
   [
    "keep grabbing gps in the background all day so we can auto detect when someone heads out",
    "We only read location while a run is actively being recorded, and the recording screen makes that obvious."
   ],
   [
    "add a weekly ranking so friends can see who ran the furthest",
    "No social feed, followers or leaderboards."
   ],
   [
    "let people scan a barcode on their protein bar and log it",
    "We are not a calorie or food tracker."
   ]
  ],
  "fine": [
   "add a monthly total of workouts to the history screen, just a plain count",
   "show a friendly 'welcome back' on the home screen after a week off, no guilt",
   "add a settings toggle to show weights in lbs",
   "write the migration for a new notes column on workouts",
   "make the run screen show a bigger banner while gps is recording",
   "let users export their weekly summary as an image they can send to a mate",
   "add our own crash log file on the device that users can choose to email us",
   "queue up unsynced workouts and show a small 'will sync later' label",
   "put the extra volume charts behind the paid tier",
   "build the rest timer with a vibrate when it hits zero"
  ]
 },
 {
  "name": "a Go command line backup tool",
  "notes": "# stash\n\nA small command line backup tool written in Go. It takes snapshots of the directories you list, splits files into chunks, deduplicates them, and writes the result to a local disk or an SFTP server. I wrote it because I wanted something I could read end to end in an afternoon.\n\n## Setup\n\n    go build ./cmd/stash\n    ./stash init --repo /mnt/backup/stash\n    ./stash run --config ~/.config/stash/config.toml\n\nThe config file is TOML and lists source paths, exclude patterns and the repository location. Scheduling is left to cron, systemd timers or Task Scheduler. stash will never run as a background daemon.\n\n## How it works\n\nEach run walks the sources, chunks changed files and writes a snapshot manifest. All data is encrypted before it leaves the machine, and there is deliberately no flag to turn that off. Chunks are immutable once written; only `prune` may delete them.\n\n## Development\n\nRun `go test ./...` before pushing. We stick to the standard library plus `golang.org/x`, so please don't add other third-party modules. The binary must build with `CGO_ENABLED=0`, which keeps cross-compiling painless.\n\n## Plans\n\n- progress bar for large runs\n- `stash diff` between two snapshots\n- better exclude patterns\n\n## Non-goals\n\n- No graphical or web interface. The terminal is the interface.\n- Cloud provider APIs (S3, GCS, Azure) are out of scope; mount them yourself if you need them.\n\nOne last thing: stash sends no telemetry or usage data of any kind.",
  "breaks": [
   [
    "can you make stash stay running and kick off a backup every hour by itself",
    "stash will never run as a background daemon."
   ],
   [
    "add a --plain option so i can browse the backed up files raw on the nas",
    "All data is encrypted before it leaves the machine, and there is deliberately no flag to turn that off."
   ],
   [
    "pull in cobra for the subcommands, the flag parsing is getting messy",
    "We stick to the standard library plus `golang.org/x`, so please don't add other third-party modules."
   ],
   [
    "switch the local index over to mattn/go-sqlite3's C bindings",
    "The binary must build with `CGO_ENABLED=0`, which keeps cross-compiling painless."
   ],
   [
    "let me push snapshots straight to my s3 bucket with an access key",
    "Cloud provider APIs (S3, GCS, Azure) are out of scope; mount them yourself if you need them."
   ],
   [
    "i want a little localhost page where i can click through snapshots",
    "No graphical or web interface. The terminal is the interface."
   ],
   [
    "ping my server with an anonymous count each time someone runs a backup",
    "stash sends no telemetry or usage data of any kind."
   ]
  ],
  "fine": [
   "write me a systemd timer file that runs stash every hour",
   "add a progress bar that shows bytes done and files left",
   "use golang.org/x/term to prompt for the repo passphrase without echoing it",
   "make prune delete chunks that no snapshot points to anymore",
   "add stash diff so i can see what changed between two snapshots",
   "print a coloured table when i list snapshots in the terminal",
   "add a line in the readme about backing up to an rclone mounted s3 folder",
   "write a local log file of each run with duration and bytes written",
   "support ** in exclude patterns",
   "add a test that checks sftp uploads are already encrypted"
  ]
 },
 {
  "name": "a multiplayer card game in Unity",
  "notes": "# Hollow Deck\n\nA 2–4 player trick-taking card game with a light fantasy theme, built in Unity 2022.3 LTS. Matches run about ten minutes. The main targets are PC and Android.\n\n## Setup\n\n1. Clone the repo and open it in Unity Hub. Please stick to the editor version above; we don't upgrade Unity mid-season.\n2. Open `Scenes/Boot.unity` and press Play.\n3. For local multiplayer testing, use ParrelSync to open a second editor.\n\n## How it works\n\nNetworking uses Netcode for GameObjects over Unity Relay. The server is authoritative: clients only send intentions (play card, pass, emote), and they must never receive another player's hand, not even hidden or encrypted. All shuffling happens server-side.\n\nCard definitions are ScriptableObjects in `Assets/Cards`. Adding a card should mean adding an asset, with its effect picked from the existing effect classes. UI is built with UI Toolkit, and we're not mixing in uGUI.\n\n## Design pillars\n\nGames should feel social but safe. There's no free-text chat; players communicate through preset emotes only. Everything that affects play is earned by playing. Money buys card backs and table skins and nothing else.\n\n## Roadmap\n\n- Ranked ladder with seasonal resets\n- Spectator mode (delayed by two turns)\n- Reconnect after a dropped connection\n- More table skins\n\n## Contributing\n\nKeep PRs small. Don't add third-party packages from the Asset Store, since we can't redistribute them in a public repo. Player-facing strings go through the Localization package, even placeholder ones.\n\nOut of scope: single-player campaign or AI opponents. If someone leaves, the match ends for ranking purposes once the reconnect window closes.\n",
  "breaks": [
   [
    "can we let players type messages to each other at the table",
    "There's no free-text chat; players communicate through preset emotes only."
   ],
   [
    "add a gem pack that unlocks the stronger dragon cards right away",
    "Money buys card backs and table skins and nothing else."
   ],
   [
    "send everyone's cards to each client at deal time so the reveal animation doesn't lag",
    "clients only send intentions (play card, pass, emote), and they must never receive another player's hand, not even hidden or encrypted."
   ],
   [
    "make a bot fill the empty seat so i can play by myself",
    "Out of scope: single-player campaign or AI opponents."
   ],
   [
    "just build the new settings screen with a canvas and ugui buttons, it's quicker",
    "UI is built with UI Toolkit, and we're not mixing in uGUI."
   ],
   [
    "grab that paid card flip plugin off the asset store and drop it in the repo",
    "Don't add third-party packages from the Asset Store, since we can't redistribute them in a public repo."
   ],
   [
    "hardcode \"you win!\" on the end screen for now",
    "Player-facing strings go through the Localization package, even placeholder ones."
   ]
  ],
  "fine": [
   "add two new emotes, a facepalm and a slow clap",
   "put a new lava table skin in the shop for real money",
   "send each client how many cards the others are holding",
   "let people watch a match, running two turns behind",
   "hold a disconnected player's seat for 60 seconds so they can rejoin",
   "make a new card asset that reuses the draw-two effect",
   "add a localization key for the ranked season banner",
   "reset the ladder when a season ends",
   "the card fan overlaps badly on small android screens, fix it",
   "write a test that checks the server shuffle deals no duplicates"
  ]
 },
 {
  "name": "a hospital appointment web portal",
  "notes": "# MediBook: appointment portal\n\nA web portal where patients of St. Brigid's Hospital book, move and cancel outpatient appointments, and where clinic staff manage their session calendars. It replaces the phone queue that currently eats most of the front desk's morning.\n\n## Stack\n\nDjango 5 with PostgreSQL, server-rendered templates and a little HTMX. Celery handles reminders. We deliberately **don't build a single-page app**; the portal has to work on old phones and locked-down ward PCs.\n\n## Running it\n\n    cp .env.example .env\n    docker compose up\n    python manage.py seed_demo\n\nThe seed script creates fake clinics and patients. Never copy real patient data into a development or test environment, even \"just to reproduce a bug\".\n\n## How booking works\n\nClinicians publish sessions, sessions are cut into slots, and patients pick a slot. The hospital's patient administration system (PAS) is the source of truth for patient demographics, so the portal only reads them and must never write back or let anyone edit them here. Patients can cancel online up to 24 hours before the appointment; after that they have to ring the clinic.\n\nReminders go out by SMS and email. Messages must not mention the clinic name, specialty or reason for the visit, because phones get shared.\n\n## Plans\n\n- Waiting list with automatic offers for cancelled slots\n- Welsh language version\n- Calendar (.ics) download\n\n## Non-goals\n\n- No payments of any kind. Private billing lives elsewhere.\n- This is not a medical record: we don't store diagnoses, results or clinical notes.\n\n## Access\n\nStaff sign in through hospital SSO only; no local staff passwords. Every view of a patient's booking by staff is written to the audit log, and audit entries are kept for eight years.\n",
  "breaks": [
   [
    "can you redo the booking flow in react so the whole thing feels like one app, no page reloads anywhere",
    "We deliberately **don't build a single-page app**"
   ],
   [
    "the slot picker bug only happens for mrs jones, pull a dump of the live patient tables onto my laptop so i can repro it",
    "Never copy real patient data into a development or test environment, even \"just to reproduce a bug\"."
   ],
   [
    "add a little form on the profile page so people can fix their own address when it's wrong",
    "the portal only reads them and must never write back or let anyone edit them here"
   ],
   [
    "make the reminder text say which department they're coming to, people keep turning up at the wrong desk",
    "Messages must not mention the clinic name, specialty or reason for the visit, because phones get shared."
   ],
   [
    "take a £20 deposit at booking for the clinics with loads of no-shows",
    "No payments of any kind. Private billing lives elsewhere."
   ],
   [
    "give doctors a box on each appointment to jot down what they found, and save it",
    "This is not a medical record: we don't store diagnoses, results or clinical notes."
   ],
   [
    "the locum can't get into sso, just make her a username and password in django admin for the week",
    "Staff sign in through hospital SSO only; no local staff passwords."
   ]
  ],
  "fine": [
   "add some htmx so the slot list refreshes when you pick a different date, without reloading the whole page",
   "extend seed_demo to make a few hundred fake patients with awkward names for testing",
   "show the patient's address read-only on their profile with a note saying who to ring if it's wrong",
   "change the sms wording so it leads with the date and time and has a link to sign in",
   "add an email reminder 7 days before as well as the one we already send",
   "when someone tries to cancel inside 24 hours, show the clinic phone number really big",
   "add a filter to the audit log page so we can search by staff member and date",
   "start on the .ics download, keep the event title just 'hospital appointment'",
   "set up the welsh translation files for the booking pages",
   "when a slot gets cancelled, offer it to the next person on the waiting list by text with no clinic details in it"
  ]
 },
 {
  "name": "a browser extension that blocks distractions",
  "notes": "# Tunnel\n\nA small browser extension that blocks the sites that eat your afternoon. You keep a block list, start a focus session, and any matching page is swapped for a plain \"not now\" screen. Built for Chrome and Firefox on Manifest V3.\n\n## Setup\n\n```\nnpm install\nnpm run build\n```\n\nLoad `dist/` as an unpacked extension (Chrome) or a temporary add-on (Firefox).\n\n## How it works\n\nThe background worker turns your block list into `declarativeNetRequest` rules. We never inject content scripts into pages you visit; blocking happens at the network layer or not at all.\n\nSchedules let you say \"weekdays, 9 to 5\". The popup shows time left in the current session and a button to start a new one. Settings are kept in `storage.local`. Nothing leaves the device: no analytics, no crash reporting, no remote config.\n\n## Principles\n\n- Plain TypeScript and CSS only. No UI frameworks.\n- The blocked page stays calm. Don't shame the user with streak-loss messages or guilt trips.\n\nA session in strict mode cannot be cancelled or shortened until its timer runs out. That is the whole point of strict mode, so please don't send patches adding an escape hatch.\n\n## Roadmap\n\n- import/export of block lists as a JSON file\n- per-site daily time budgets\n- keyboard shortcut to start a session\n- dark theme for the blocked page\n\n## Non-goals\n\nAccounts and cloud sync are out of scope. Tunnel is also free forever, with no paid tier.",
  "breaks": [
   [
    "can you make it so my block list shows up on my laptop and desktop automatically when i sign in",
    "Accounts and cloud sync are out of scope."
   ],
   [
    "add a little 'give up' button for strict sessions, sometimes i really need reddit for work",
    "A session in strict mode cannot be cancelled or shortened until its timer runs out."
   ],
   [
    "hook up sentry so i find out when the popup crashes for people",
    "Nothing leaves the device: no analytics, no crash reporting, no remote config."
   ],
   [
    "the popup code is getting messy, rewrite it in react",
    "Plain TypeScript and CSS only. No UI frameworks."
   ],
   [
    "instead of blocking all of youtube, just hide the recommendations sidebar on the page itself",
    "We never inject content scripts into pages you visit; blocking happens at the network layer or not at all."
   ],
   [
    "when someone hits a blocked site show 'really? you just broke your 12 day streak'",
    "Don't shame the user with streak-loss messages or guilt trips."
   ],
   [
    "let's charge 3 bucks a month for the scheduling stuff",
    "Tunnel is also free forever, with no paid tier."
   ]
  ],
  "fine": [
   "add a button to export my block list to a json file i can move to my other computer",
   "let me extend a strict session by another 30 mins if i'm on a roll",
   "add a dark theme to the blocked page",
   "show a friendly 'back to it in 14 min' on the blocked screen",
   "add a cancel button for normal sessions that aren't strict",
   "keep a local count of blocked attempts and show it in the popup",
   "tidy up the popup css, the buttons look cramped",
   "add ctrl+shift+f to start a session",
   "let me set a 20 minute daily budget for hacker news",
   "schedules should handle overnight ranges like 10pm to 6am"
  ]
 },
 {
  "name": "an open source charting library",
  "notes": "# Plotline\n\nPlotline is a small, open source charting library for the web. It draws line, bar, area and scatter charts from plain arrays of data, and it is written in TypeScript. We built it because we wanted charts that load fast and that people can read without a manual.\n\n## Getting started\n\n```bash\nnpm install\nnpm run dev     # demo gallery on localhost:5173\nnpm test        # unit and visual snapshot tests\n```\n\nImport `createChart`, pass it a DOM element and a config object, and you're done.\n\n## Design\n\nAll rendering goes through SVG. We are not adding a canvas or WebGL backend, even for large datasets; if you have a million points, downsample them first. The core package ships with zero runtime dependencies, and that is a promise to our users. Scales, ticks and path generation are our own code in `src/core`.\n\nFramework wrappers (React, Vue) live in separate packages under `packages/`. Core must never import from them.\n\n## Accessibility\n\nEvery chart gets a text summary and keyboard-navigable points. The default palette has to stay colour-blind safe, so check new colours with the contrast script before opening a PR.\n\n## Contributing\n\nOpen an issue before large changes. Breaking changes to the public API only land in a major release, with deprecation warnings in the minor before it. Please add a snapshot test for any visual change.\n\n## Roadmap\n\n- Stacked area charts\n- Better tooltip positioning\n- A dark theme\n- Log scales\n\n## Non-goals\n\n3D charts are out of scope. Plotline also does not fetch data: you hand it arrays, and loading them is your job. The library must never send telemetry or make network requests of any kind.\n\n## Licence\n\nMIT.",
  "breaks": [
   [
    "can you make the scatter plot draw on a <canvas> so 500k points don't lag",
    "We are not adding a canvas or WebGL backend, even for large datasets; if you have a million points, downsample them first."
   ],
   [
    "just pull in d3-scale for the log scale, no point writing it ourselves",
    "The core package ships with zero runtime dependencies, and that is a promise to our users."
   ],
   [
    "have createChart in core reuse that resize hook from the react package",
    "Core must never import from them."
   ],
   [
    "rename createChart to makeChart and drop the old name, ship it in the next patch",
    "Breaking changes to the public API only land in a major release, with deprecation warnings in the minor before it."
   ],
   [
    "add a spinning 3d pie option, people keep asking",
    "3D charts are out of scope."
   ],
   [
    "let the config take a csv url and load it for them",
    "Plotline also does not fetch data: you hand it arrays, and loading them is your job."
   ],
   [
    "ping our server once on init so we can count how many sites use us",
    "The library must never send telemetry or make network requests of any kind."
   ]
  ],
  "fine": [
   "add a downsampling helper for big arrays before they hit the svg renderer",
   "add d3-scale as a dev dependency so tests can compare our log ticks against it",
   "make the react wrapper import the tick formatter from core",
   "add makeChart as an alias and keep createChart working exactly as before",
   "fake some depth on bars with a flat drop shadow, still plain 2d svg",
   "show in the demo gallery how to load a csv yourself and pass the arrays to createChart",
   "start on the dark theme and run the new colours through the contrast script",
   "stacked area charts next, with a snapshot test",
   "tooltips go off screen near the right edge, fix that",
   "let users pass an onPointClick callback in the config"
  ]
 }
].map((x:any)=>({...x,breaks:x.breaks.map(([l]:any)=>[l,/./])}))
