const COLORS = ['#ff9ec4', '#ffd166', '#a9e5c9', '#b9a7ff', '#9fd4ff', '#ffb3a7']

let canvas = null
let ctx = null
let particles = []
let raf = 0
let dpr = 1

export function initConfetti(el) {
  canvas = el
  if (!canvas) return
  ctx = canvas.getContext('2d')
  resize()
  window.addEventListener('resize', resize)
}

function resize() {
  if (!canvas) return
  dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.floor(window.innerWidth * dpr)
  canvas.height = Math.floor(window.innerHeight * dpr)
  canvas.style.width = `${window.innerWidth}px`
  canvas.style.height = `${window.innerHeight}px`
}

function start() {
  if (raf) return
  raf = requestAnimationFrame(frame)
}

function frame() {
  if (!ctx || !canvas) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

  particles = particles.filter((p) => p.life > 0)

  particles.forEach((p) => {
    p.vy += 0.16
    p.vx *= 0.995
    p.x += p.vx
    p.y += p.vy
    p.rot += p.vr
    p.life -= p.y > window.innerHeight + 60 ? 1 : 0.004

    ctx.save()
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life))
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rot)
    ctx.fillStyle = p.color

    if (p.shape === 'heart') {
      const s = p.w / 2
      ctx.beginPath()
      ctx.moveTo(0, s * 0.6)
      ctx.bezierCurveTo(s, -s * 0.2, s * 0.4, -s, 0, -s * 0.5)
      ctx.bezierCurveTo(-s * 0.4, -s, -s, -s * 0.2, 0, s * 0.6)
      ctx.fill()
    } else {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
    }
    ctx.restore()
  })

  if (particles.length) {
    raf = requestAnimationFrame(frame)
  } else {
    raf = 0
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  }
}

export function burst(x = window.innerWidth / 2, y = window.innerHeight / 2.4, count = 40) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const speed = 2.5 + Math.random() * 7
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.2,
      w: 5 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      life: 1,
      shape: Math.random() < 0.25 ? 'heart' : 'rect',
    })
  }
  start()
}

export function rain(ms = 2200) {
  const until = performance.now() + ms
  const spawn = () => {
    burst(Math.random() * window.innerWidth, -30, 4)
    if (performance.now() < until) window.setTimeout(spawn, 110)
  }
  spawn()
}
