// Made-up lines in the style people really type. "ask" means: asking is right.
export type SortCase = { text: string; want: string[]; recent?: string }

const game = (text: string, recent?: string): SortCase => ({ text, want: ['game-dev', 'ask'], recent })
const web = (text: string, recent?: string): SortCase => ({ text, want: ['game-dev/web', 'game-dev', 'ask'], recent })
const onlyWeb = (text: string, recent?: string): SortCase => ({ text, want: ['game-dev/web'], recent })
const soft = (text: string, recent?: string): SortCase => ({ text, want: ['software-dev', 'ask'], recent })
const quant = (text: string, recent?: string): SortCase => ({ text, want: ['quant', 'ask'], recent })
const site = (text: string, recent?: string): SortCase => ({ text, want: ['software-dev/web-apps', 'ask'], recent })

const GAME = 'We are building a 2D platformer in Godot; the player can walk and jump.'
const BROWSER = 'We are building a browser game with Phaser and Vite.'
const SITE = 'We are working on the Next.js marketing website.'

export const DOMAIN_CASES: SortCase[] = [
  game('character should be able to run'), game('make enemies smarter'), game('add double jump'), game('the boss fight is too easy make it better'),
  game('add coins the player can collect'), game('make a tower defence like the classic ones but better'), game('i want a dodge roll'), game('add a health bar above enemys'),
  game('game feels boring make it more fun'), game('add waves of enemies that get harder'), game('make the sword attack feel satisfying'), game('add a skill tree'),
  game('make it faster', GAME), game('add a shop', GAME), game('add sound', GAME), game('give him a gun', GAME), game('make levels random', GAME),
  game('camera feels weird fix how it follows', GAME), game('need a tutorial for new players of my game'), game('make a co-op mode for my game'),
  onlyWeb('add touch controls', BROWSER), onlyWeb('make it load faster', BROWSER), onlyWeb('player should be able to run', BROWSER), onlyWeb('add a leaderboard', BROWSER),
  web('build a browser game where you draw to play golf'), web('make my phaser game work on phones'), web('add share button so people can challenge friends in my web game'),
  onlyWeb('save progress', BROWSER), onlyWeb('add particles when it hits', BROWSER), web('make a simple html5 canvas snake game'),
  soft('add login to my api'), soft('make a script that renames my files by date'), soft('build a bot that sends me a telegram message every morning'), soft('add export to csv to my python tool'),
  soft('store the users in a database'), soft('make a cli tool for my notes'), soft('connect it to stripe', 'We are writing a Node backend for subscriptions.'), soft('add retries', 'We are writing a Node backend that calls a weather API.'),
  soft('clean up this code its messy', 'We are working on a Python data importer.'), soft('add roles so only admins can delete', 'We are writing a Go API.'),
  quant('backtest my moving average strategy'), quant('make a trading bot for binance'), quant('test if buying the dip works on the s&p 500'), quant('add a stop loss', 'We are writing a Python backtest for a momentum strategy.'),
  quant('make it more profitable', 'We are writing a Python backtest for a momentum strategy.'), quant('build a pairs trading strategy'), quant('train a model to predict stock prices'), quant('add position sizing to my algo'),
  game('add a trading post where players sell items', GAME), soft('make a script that emails me my bank balance'),
  site('make the landing page look better'), site('add dark mode', SITE), site('add a contact form', SITE), site('i want cool animations on my personal website'), site('make a dashboard for my sales data in react'),
  site('add a navbar that works on mobile', SITE), site('make it modern', SITE), site('add a pricing section', SITE), site('rebuild homepage so its less cluttered'), site('add search to the products page', SITE),
]

export const SILENT_CASES: { text: string; recent?: string }[] = [
  ...['how do i log out of my app', 'whats the best way to host this for free', 'why is my game lagging', 'what does this function do', 'is phaser better than three js', 'where is the config file',
    'which weapon is best in this game', 'how do i beat the last level', 'my win rate dropped this week analyse my matches', 'compare my stats with the top players',
    'tailor my cv for this job', 'write a cover letter for a product designer role', 'find me jobs in singapore', 'prepare me for my interview tomorrow', 'make my resume two pages',
    'write a voice over script that sounds like a storybook character', 'plan a 5 day trip to japan', 'make me a workout plan with 3 days', 'should i buy this stock', 'will bitcoin go up this month', 'which etf is best for me', 'why did my order get rejected', 'what is a good sharpe ratio', 'how is my portfolio doing', 'which phone should i buy',
    'summarise this article for me', 'translate this to french', 'make this email more polite', 'write a birthday message for my wife', 'find a cheap apartment near the beach',
    'run the tests', 'commit and push', 'deploy it to production', 'open the project folder', 'show me the last 5 commits', 'install the dependencies', 'check if the build passed',
    'i get error cannot read property x of undefined', 'the game shows failed to connect to server find out why', 'my pc is slow what can i turn off', 'the console wont open in the game',
    'enemies get stuck on walls sometimes, find out why',
  ].map(text => ({ text })),
  { text: '2d pixel art and keyboard only', recent: 'assistant: Is the game 2D or 3D, and what controls should it use?' },
  { text: 'the second one looks better', recent: 'assistant: Here are two layouts for the page. Which do you prefer?' },
  { text: 'no thats not what i meant look at the first screenshot again', recent: 'assistant: I moved the health bar to the top left.' },
  { text: 'Add a pause screen to my game: Escape toggles it, simulation and audio stop, the HUD stays visible, resume restores held input as released. Done when pausing mid-jump and resuming keeps position and velocity exactly.' },
]

export type DraftCase = { domain: string; text: string; must: RegExp[]; asks?: RegExp; maxAsks?: number }
export const DRAFT_CASES: DraftCase[] = [
  { domain: 'game-dev', text: 'character should be able to run', must: [/state|transition/i, /speed/i, /collision|wall/i], asks: /run|feel|limit/i },
  { domain: 'game-dev', text: 'make enemies smarter', must: [/sight|percept|detect/i, /telegraph|wind-up|tell/i, /state/i], asks: /tactic|enem|smarter/i },
  { domain: 'game-dev', text: 'add double jump', must: [/coyote|buffer/i, /ground|landing/i] },
  { domain: 'game-dev', text: 'add coins', must: [/pickup|pick up|collect/i, /once|twice|double/i], asks: /coin/i },
  { domain: 'game-dev', text: 'game feels boring', must: [/loop|goal|reward/i], asks: /bor|dull/i },
  { domain: 'game-dev', text: 'add a boss', must: [/telegraph/i, /health/i, /retry|checkpoint|arena/i], asks: /boss|phase/i },
  { domain: 'game-dev', text: 'add shooting', must: [/fire rate|rate of fire/i, /pool|lifetime|despawn/i], asks: /shot|ammo|shoot/i },
  { domain: 'game-dev', text: 'make the sword feel good', must: [/hit-?stop|freeze/i, /frame|wind-up|active/i] },
  { domain: 'game-dev', text: 'add a dash', must: [/duration|distance/i, /wall|collision/i], asks: /dash/i },
  { domain: 'game-dev', text: 'enemies keep coming in waves', must: [/spawn/i, /scal|budget|harder/i], asks: /wave/i },
  { domain: 'game-dev', text: 'make a tower defence game', must: [/target/i, /path/i, /upgrade|sell/i], asks: /./ },
  { domain: 'game-dev', text: 'save progress', must: [/version/i, /corrupt|damaged|missing/i] },
  { domain: 'game-dev', text: 'add a health bar', must: [/low[- ]health|damage/i, /colou?r|contrast|readab/i] },
  { domain: 'game-dev', text: 'camera should follow the player', must: [/damp|smooth|lerp/i, /look-?ahead|dead ?zone/i, /bound|edge|clamp/i] },
  { domain: 'game-dev', text: 'make levels random', must: [/seed/i, /valid|winnable|complet/i], asks: /random|generat/i },
  { domain: 'game-dev', text: 'add multiplayer', must: [/authorit|server/i, /latency|delay|lag|predict/i], asks: /./ },
  { domain: 'game-dev', text: 'too hard for new players', must: [/curve|tutorial|assist|teach/i] },
  { domain: 'game-dev', text: 'add an inventory', must: [/stack|slot/i, /full|no room|no space|not fit|can(not|'t) be taken/i], asks: /inventory|carr/i },
  { domain: 'game-dev', text: 'add xp and levels', must: [/curve|formula/i, /level-?up/i] },
  { domain: 'game-dev', text: 'add footstep sounds', must: [/variation|pitch|random/i, /speed|animation|surface/i], maxAsks: 2 },
  { domain: 'game-dev', text: 'make the jump a bit higher', must: [/height|apex/i], maxAsks: 1 },
  { domain: 'game-dev', text: 'run speed 10% faster', must: [/speed/i], maxAsks: 0 },
  { domain: 'game-dev', text: 'enemies should walk around walls', must: [/path|steer|navig|avoid/i] },
  { domain: 'game-dev', text: 'add screen shake when hit', must: [/decay|fade|trauma/i, /setting|option|disable|turn/i], maxAsks: 2 },
  { domain: 'game-dev', text: 'open doors', must: [/range|prompt|interact/i, /state|open|closed/i] },
  { domain: 'game-dev/web', text: 'character should be able to run', must: [/blur|focus/i, /touch|stick|input (type|device)/i, /state|transition/i], asks: /run|feel|limit/i },
  { domain: 'game-dev/web', text: 'make it work on phones', must: [/touch|pointer/i, /44|thumb|safe area|notch/i] },
  { domain: 'game-dev/web', text: 'add a leaderboard', must: [/server/i, /limit|valid|verif/i], asks: /leaderboard|score/i },
  { domain: 'quant', text: 'backtest my moving average strategy', must: [/next (bar|open|day)|following bar/i, /slippage|spread|fee/i, /buy.and.hold|benchmark/i], asks: /./ },
  { domain: 'quant', text: 'train a model to predict stock prices', must: [/return|direction/i, /time order|walk.forward|chronolog|purg|embargo/i, /baseline/i] },
  { domain: 'quant', text: 'make a trading bot for my broker', must: [/paper|test account|sandbox/i, /twice|idempot|unique id|client order id/i, /stop control|kill|loss limit/i], asks: /real money|loss|order/i },
  { domain: 'quant', text: 'find the best settings for my strategy', must: [/aside|out.of.sample|walk.forward|hold.?out/i, /every variant|count|number of (variants|trials|combinations)|how many/i] },
  { domain: 'software-dev', text: 'add login', must: [/session|cookie/i, /limit|attempt/i, /server/i], asks: /sign|account|join/i },
  { domain: 'software-dev', text: 'send me a report every morning', must: [/time ?zone/i, /twice|idempot|duplicate/i, /fail|retr/i] },
  { domain: 'software-dev/web-apps', text: 'add a contact form', must: [/label/i, /spam/i, /error/i] },
  { domain: 'software-dev/web-apps', text: 'make the page look better', must: [/hierarch|primary/i, /contrast/i, /spac/i], asks: /look|direction|page/i },
]
