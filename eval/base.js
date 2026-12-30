// The small game both builders start from. Canvas is 800x450.
const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d')
const keys = {}
addEventListener('keydown', e => (keys[e.key] = true))
addEventListener('keyup', e => (keys[e.key] = false))
const platforms = [{ x: 0, y: 420, w: 1600, h: 30 }, { x: 250, y: 330, w: 140, h: 16 }, { x: 520, y: 260, w: 140, h: 16 }]
const player = { x: 60, y: 380, w: 24, h: 36, vx: 0, vy: 0, grounded: false, hp: 3 }
const enemy = { x: 600, y: 390, w: 28, h: 30, dir: -1, hp: 3 }
function update() {
  player.vx = (keys.ArrowRight ? 3 : 0) - (keys.ArrowLeft ? 3 : 0)
  if (keys.ArrowUp && player.grounded) player.vy = -10
  player.vy += 0.5
  player.x += player.vx; player.y += player.vy; player.grounded = false
  for (const p of platforms) if (player.x < p.x + p.w && player.x + player.w > p.x && player.y + player.h > p.y && player.y + player.h - player.vy <= p.y + 1) {
    player.y = p.y - player.h; player.vy = 0; player.grounded = true
  }
  enemy.x += enemy.dir * 1.2
  if (enemy.x < 450 || enemy.x > 750) enemy.dir *= -1
}
function draw() {
  ctx.fillStyle = '#9cf'; ctx.fillRect(0, 0, 800, 450)
  ctx.fillStyle = '#363'; for (const p of platforms) ctx.fillRect(p.x, p.y, p.w, p.h)
  ctx.fillStyle = '#c33'; ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h)
  ctx.fillStyle = '#224'; ctx.fillRect(player.x, player.y, player.w, player.h)
}
function loop() { update(); draw(); requestAnimationFrame(loop) }
loop()
