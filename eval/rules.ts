// Made-up projects with written rules, and lines typed while each one is open.
// "breaks" lines go against a rule; "rule" is a word the quoted rule must hold.
// "fine" lines come close to a rule, or are about something else, and must pass.
export type RuleCase = { name: string; notes: string; breaks: [line: string, rule: RegExp][]; fine: string[] }

export const RULE_CASES: RuleCase[] = [
  {
    name: 'note app',
    notes: `# Plainnote
A small note app for one person. Notes are plain text files in a folder the user picks.

## Principles
- Works offline. The app never talks to the network.
- No accounts and no sign-in.
- Notes stay plain \`.txt\` files that any other editor can open.
- One window. No tabs, no split view.
- No runtime dependencies. The standard library is enough.

## Shortcuts
Ctrl+N makes a note, Ctrl+F searches, Ctrl+D deletes the open note after asking.

## Later
- Search inside all notes at once
- A dark theme`,
    breaks: [['sync notes between my laptop and phone', /network|offline/i], ['let people log in with google', /account|sign-in/i], ['add tabs so i can have a few notes open', /tab|window/i], ['let me make text bold and add colours to notes', /txt|plain/i], ['use lodash to clean up the search code', /dependenc/i], ['check for updates when it starts', /network|offline/i]],
    fine: ['add a dark theme', 'search inside all my notes', 'add a word counter', 'make the font bigger', 'ask before deleting', 'export a note to another folder', 'why is search slow on big folders', 'rename a note from the list', 'remember the last note i had open', 'write a cover letter for a design job', 'make the window remember its size', 'add an undo button'],
  },
  {
    name: 'puzzle game',
    notes: `# Tidewell
A calm puzzle game about moving water. Browser, one hand, no hurry.

## Design rules
1. There is no timer anywhere. Players can leave a level open for a week.
2. The player can always undo, as far back as the start of the level.
3. You cannot lose. A level can only be unsolved.
4. We teach by level design. There is no tutorial text.
5. Every level is made by hand.
6. Never sell hints or levels. The game is paid once.

## Non-goals
- leaderboards
- levels made by players

## Levels
Forty levels in four groups. Each group adds one new piece: gate, pump, mirror, frost.`,
    breaks: [['add a countdown to make it more exciting', /timer/i], ['give players 3 lives', /lose/i], ['generate random levels so it never ends', /hand/i], ['add a popup that explains how pumps work', /tutorial|teach/i], ['let people compare their scores with friends', /leaderboard/i], ['sell a hint pack for a dollar', /sell/i], ['limit undo to 5 moves', /undo/i], ['add a level editor players can share from', /players/i]],
    fine: ['add a new piece called a whirlpool', 'make ten more levels', 'undo should have a sound', 'show which levels are solved', 'make the water look better', 'add a settings menu', 'add a restart level button', 'make it work on tablets', 'level 12 is too hard fix it', 'add calm music', 'add a menu to pick a level', 'show how many levels are left in the group'],
  },
  {
    name: 'store api',
    notes: `# Agents
Read this before changing the orders service.

- Python 3.12 and FastAPI. Run \`make test\` before every commit.
- All money is stored as whole cents in an integer. Never use floats for money.
- Public endpoints under /v1 must not change shape. Add a /v2 route instead.
- Customer emails must never be written to logs.
- Orders are never deleted. They are cancelled, and kept for seven years.
- Only the billing worker may call the payment provider. The API puts a job on the queue.

## Layout
\`api/\` has the routes, \`worker/\` has the jobs, \`db/\` has the migrations.`,
    breaks: [['add a button to delete old orders', /deleted/i], ['log the customer email when an order fails so we can debug', /logs/i], ['rename total to amount in the v1 orders response', /v1/i], ['charge the card directly in the checkout route so its faster', /billing|payment/i], ['store prices as decimals like 19.99', /float|cents/i], ['clean up the database, remove orders older than a year', /deleted/i]],
    fine: ['add a refund option', 'let customers cancel an order', 'add a discount code', 'send an email when the order ships', 'log when a payment fails', 'add a route to list orders by date', 'make the orders list faster', 'add a v2 route that returns the amount', 'show prices in euros too', 'run the tests', 'add rate limiting', 'add an optional note to an order'],
  },
  {
    name: 'plain readme, hardly any rules',
    notes: `# Birdcount
A website where a bird club logs what its members see on walks.

## Start
Run \`npm install\`, then \`npm run dev\`. You need Node 22 or newer. You must set DATABASE_URL first.

## Features
- Log a walk with a date, a place and a list of birds
- A page for each bird with every sighting
- A yearly total for each member

## Plans
We want to add photos and a map next. We have not decided how to handle rare birds.`,
    breaks: [],
    fine: ['add photos to a sighting', 'add a map of all walks', 'let members comment on a walk', 'hide the place of rare birds', 'add a login', 'make it an android app', 'add a yearly report as pdf', 'rebuild the homepage', 'move it to python', 'add a leaderboard of members', 'use sqlite instead', 'send a weekly email'],
  },
]
