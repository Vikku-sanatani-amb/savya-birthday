import { CONFIG } from '../config.js'

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000

export function getParams() {
  return new URLSearchParams(window.location.search)
}

/** Key query string (?key=) ya path (/key=...) se. */
export function getPreviewKey() {
  const query = getParams().get('key')
  if (query) return query
  const match = window.location.pathname.match(/\/key=([^/?#]+)\/?$/i)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

export function isPreview() {
  const key = getPreviewKey()
  if (!key) return false
  return key.trim().toLowerCase() === String(CONFIG.previewKey || '').trim().toLowerCase()
}

/** Asli waqt, ya preview me ?now=2026-12-25T00:05 testing ke liye. */
export function nowMs() {
  if (isPreview()) {
    const raw = getParams().get('now')
    if (raw) {
      const t = Date.parse(raw)
      if (!Number.isNaN(t)) return t
    }
  }
  return Date.now()
}

export function unlockMs() {
  const { year, month, day } = CONFIG.birthday
  return Date.UTC(year, month - 1, day, 0, 0, 0) - IST_OFFSET_MS
}

export function isUnlocked() {
  return isPreview() || nowMs() >= unlockMs()
}

const pad = (n) => String(Math.max(0, n)).padStart(2, '0')

function dateLabel() {
  const { day, month, year } = CONFIG.birthday
  return `${pad(day)}.${pad(month)}.${year}`
}

function parts(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

export function mountGate(root, onUnlocked) {
  root.innerHTML = `
    <div class="gate">
      <div class="gate__sky" aria-hidden="true">
        <span class="gate__cloud gate__cloud--1"></span>
        <span class="gate__cloud gate__cloud--2"></span>
        <span class="gate__cloud gate__cloud--3"></span>
        <span class="gate__spark gate__spark--1">✦</span>
        <span class="gate__spark gate__spark--2">✦</span>
        <span class="gate__spark gate__spark--3">✦</span>
      </div>

      <div class="gate__card">
        <p class="eyebrow">a little surprise</p>
        <div class="gate__unicorn">
          <img src="${import.meta.env.BASE_URL}media/unicorn.jpg" alt="" />
        </div>
        <h1 class="gate__title">${CONFIG.herName} ke liye<br /><em>ek surprise</em></h1>
        <p class="gate__date">${dateLabel()}</p>

        <div class="count" role="timer">
          <div class="count__unit"><b data-unit="days">00</b><i>days</i></div>
          <div class="count__unit"><b data-unit="hours">00</b><i>hrs</i></div>
          <div class="count__unit"><b data-unit="minutes">00</b><i>min</i></div>
          <div class="count__unit"><b data-unit="seconds">00</b><i>sec</i></div>
        </div>

        <p class="gate__meta">unlocks ${dateLabel()} · 00:00 IST</p>
        <p class="gate__teaser">${CONFIG.tagline}</p>
      </div>

      <p class="gate__foot">made with pyaar · ${CONFIG.fromName.toLowerCase()} ke haath se</p>
    </div>
  `

  const nodes = {
    days: root.querySelector('[data-unit="days"]'),
    hours: root.querySelector('[data-unit="hours"]'),
    minutes: root.querySelector('[data-unit="minutes"]'),
    seconds: root.querySelector('[data-unit="seconds"]'),
  }

  let timer = 0
  const last = {}

  const tick = () => {
    const remaining = unlockMs() - nowMs()
    if (remaining <= 0) {
      window.clearInterval(timer)
      onUnlocked()
      return
    }
    const p = parts(remaining)
    Object.keys(nodes).forEach((key) => {
      const value = pad(p[key])
      if (last[key] !== value) {
        nodes[key].textContent = value
        last[key] = value
      }
    })
  }

  tick()
  timer = window.setInterval(tick, 1000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick()
  })

  return () => window.clearInterval(timer)
}
