import { clamp, clock, hearts, random, rect, type GameInfo } from './core'
import { defeatedSprite, doomDot, spaceField, sprite } from './art'

const W = 480, H = 270
const DOT_RADIUS = 8
type Point = { x: number; y: number }
type Dot = Point & { drift: number; speed: number }
type Shot = Point & { previousY: number }
type Burst = Point & { age: number; hit: boolean }

// Head, shoulders and legs of the 2× Cyclops sprite.
const body = [
  [-8, -18, 8, -4],
  [-14, -4, 14, 8],
  [-9, 8, 9, 17],
]
const overlaps = (dot: Dot, cyclops: Point) => body.some(([left, top, right, bottom]) => {
  const dx = dot.x - clamp(dot.x, cyclops.x + left, cyclops.x + right)
  const dy = dot.y - clamp(dot.y, cyclops.y + top, cyclops.y + bottom)
  return dx * dx + dy * dy <= DOT_RADIUS * DOT_RADIUS
})

export const optic: GameInfo = {
  slug: 'optic-assault', title: 'Cyclops: Optic Assault', genre: 'Dot fighter', perk: 'Endless',
  description: 'Dodge Doctor Doom dots and blast them with Cyclops’s optic beam.',
  objective: 'Blast the incoming Doctor Doom dots and survive as long as you can. You have three lives. Each hit costs one.',
  controls: 'WASD or arrows to move. Hold Space to fire.',
  guide: {
    touch: 'Use the D-pad to move. Hold Fire to keep shooting while you steer.',
    steps: [
      '<strong>First shot.</strong> Start firing immediately. The first dot is directly above Cyclops. Your blasts always travel straight up, even while you move.',
      '<strong>Find a safe lane.</strong> Stay near the bottom for more reaction time. Watch for dots drifting sideways and bouncing off the edges. You can let a dot pass below you safely.',
      '<strong>Watch for pairs.</strong> After 16 seconds, two dots can arrive together. Keep firing while you slide toward a gap between them.',
      '<strong>Recover after a hit.</strong> Contact costs one heart. Yellow corners mark 1.25 seconds of protection. Use that time to move clear before the corners disappear.',
      '<strong>Beat your record.</strong> The run ends on your third hit. Each destroyed dot earns 100 points, plus one point per full second survived. Five dots in 30 seconds gives you 530 points.'
    ]
  },
  actions: [['up', '▲'], ['left', '◀'], ['down', '▼'], ['right', '▶'], ['fire', 'Fire']],
  width: W, height: H, record: 'points',
  create({ input, finish, sound, reduced }) {
    const cyclops: Point = { x: W / 2, y: H - 34 }
    const rng = random(1874)
    const dots: Dot[] = [{ x: W / 2, y: 36, drift: 0, speed: 53 }]
    const shots: Shot[] = []
    const bursts: Burst[] = []
    let elapsed = 0, spawnIn = .9, cooldown = 0, destroyed = 0
    let lives = 3, recovery = 0, stride = 0

    const score = () => destroyed * 100 + Math.floor(elapsed)
    function spawn(edgeOffset: number, pressure: number) {
      const x = 22 + rng() * (W - 44)
      const drift = (rng() - .5) * (54 + pressure * 14)
      const speed = 57 + rng() * 29 + pressure * 22
      dots.push({ x, y: -DOT_RADIUS - edgeOffset, speed, drift })
    }

    return {
      step(dt) {
        if (lives === 0) return
        elapsed += dt
        recovery -= dt
        const dx = Number(input.down('right')) - Number(input.down('left'))
        const dy = Number(input.down('down')) - Number(input.down('up'))
        const distance = 183 * dt / (dx && dy ? Math.SQRT2 : 1)
        cyclops.x = clamp(cyclops.x + dx * distance, 19, W - 19)
        cyclops.y = clamp(cyclops.y + dy * distance, 20, H - 18)
        stride = (dx || dy) && !reduced ? Math.floor(elapsed * 12) % 2 : 0

        const pressure = Math.min(4, elapsed / 25)
        spawnIn -= dt
        if (spawnIn <= 0) {
          spawn(0, pressure)
          if (elapsed > 16 && rng() < .28 + pressure * .12) spawn(19, pressure)
          spawnIn += Math.max(.25, .88 - pressure * .16)
        }
        for (const dot of dots) {
          dot.y += dot.speed * dt
          dot.x += dot.drift * dt
          if (dot.x < DOT_RADIUS || dot.x > W - DOT_RADIUS) {
            dot.x = clamp(dot.x, DOT_RADIUS, W - DOT_RADIUS)
            dot.drift *= -1
          }
        }

        cooldown -= dt
        if ((input.down('fire') || input.pressed('fire')) && cooldown <= 0) {
          shots.push({ x: cyclops.x, y: cyclops.y - 10, previousY: cyclops.y - 10 })
          cooldown = .17
          sound('fire')
        }
        for (let i = shots.length - 1; i >= 0; i--) {
          const shot = shots[i]
          shot.previousY = shot.y
          shot.y -= 346 * dt
          const hit = dots.findIndex(dot =>
            Math.abs(shot.x - dot.x) <= DOT_RADIUS + 2 &&
            shot.y <= dot.y + DOT_RADIUS && shot.previousY >= dot.y - DOT_RADIUS
          )
          if (hit >= 0) {
            const [dot] = dots.splice(hit, 1)
            bursts.push({ x: dot.x, y: dot.y, age: 0, hit: false })
            shots.splice(i, 1)
            destroyed++
            sound('pick')
          } else if (shot.y < -8) shots.splice(i, 1)
        }

        for (let i = dots.length - 1; i >= 0; i--) {
          const dot = dots[i]
          if (recovery <= 0 && overlaps(dot, cyclops)) {
            dots.splice(i, 1)
            lives--
            recovery = 1.25
            bursts.push({ ...cyclops, age: 0, hit: true })
            sound('hit')
            if (lives === 0) {
              finish({ won: false, title: 'Cyclops is down', score: score(), details: [
                score() + ' points', destroyed + ' Doom dots destroyed', clock(elapsed) + ' survived'
              ] })
              return
            }
          } else if (dot.y > H + DOT_RADIUS) dots.splice(i, 1)
        }
        for (let i = bursts.length - 1; i >= 0; i--) {
          bursts[i].age += dt
          if (bursts[i].age > .24) bursts.splice(i, 1)
        }
      },
      hud() {
        return hearts(lives) + '<span>SCORE ' + score() + '</span><span>DOOMS DOWN ' + destroyed + '</span><span>' + clock(elapsed) + '</span>'
      },
      draw(c, defeatProgress) {
        spaceField(c, W, H, reduced ? 0 : elapsed)
        for (const dot of dots) doomDot(c, dot.x, dot.y)
        if (defeatProgress!==undefined) {
          defeatedSprite(c,'cyclops',cyclops.x,cyclops.y+18,2,defeatProgress)
        } else if (lives > 0) {
          sprite(c, 'cyclops', cyclops.x, cyclops.y + 18, 2, stride)
          if (recovery > 0) {
            for (const dx of [-18, 15]) for (const dy of [-21, 18]) {
              rect(c, '#ffe393', cyclops.x + dx, cyclops.y + dy, 4, 2)
            }
          }
        }
        for (const shot of shots) {
          rect(c, '#bd293f', shot.x - 3, shot.y, 6, 11)
          rect(c, '#ffdfb1', shot.x - 1, shot.y, 2, 8)
        }
        for (const burst of bursts) {
          if (defeatProgress!==undefined && burst.hit) continue
          const radius = burst.hit ? 15 : 3 + (reduced ? 0 : Math.floor(burst.age * 58))
          const color = burst.hit ? '#ff806d' : '#a4ed89'
          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-.7, -.7], [.7, .7]]) {
            rect(c, color, burst.x + dx * radius - 1, burst.y + dy * radius - 1, 3, 3)
          }
        }
      }
    }
  }
}
