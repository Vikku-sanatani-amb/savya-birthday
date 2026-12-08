import { CONFIG } from '../config.js'
import { PHOTOS_ENDPOINT, baseHeaders } from './api.js'

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
const SIGNAL_BARS = 12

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

let previewOk = false

/**
 * Key code me kahin nahi hai — Supabase Edge Function server par check karta hai.
 * Function down / network fail ho to preview nahi khulta (safe fallback).
 */
export async function resolvePreview() {
  const key = getPreviewKey()
  if (!key) {
    previewOk = false
    return false
  }

  try {
    const res = await fetch(`${PHOTOS_ENDPOINT}?check=1`, {
      headers: { ...baseHeaders(), 'x-preview-key': key.trim() },
      cache: 'no-store',
    })
    const data = await res.json()
    previewOk = data?.ok === true
  } catch {
    previewOk = false
  }

  return previewOk
}

export function isPreview() {
  return previewOk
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
  const bars = Array.from({ length: SIGNAL_BARS }, () => '<i></i>').join('')
  const { day, month } = CONFIG.birthday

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

      <div class="gate__hud" aria-hidden="true">
        <span>TX · ${pad(day)}${pad(month)}</span>
        <span class="gate__hud-live"><em></em> SURPRISE LOCKED</span>
      </div>

      <div class="gate__orb" aria-hidden="true"><i></i><i></i><i></i></div>
      <span class="gate__ghost" aria-hidden="true">${pad(day)}.${pad(month)}</span>

      <div class="gate__card">
        <p class="eyebrow">// ek chhota surprise</p>

        <div class="gate__unicorn">
          <img src="${import.meta.env.BASE_URL}media/unicorn.jpg" alt="" />
        </div>

        <h1 class="gate__title">${CONFIG.herName} ke liye<br /><em>ek surprise</em></h1>
        <p class="gate__for">for <strong>${CONFIG.herName}</strong></p>

        <div class="count" role="timer">
          <div class="count__unit"><b data-unit="days">00</b><i>days</i></div>
          <div class="count__unit"><b data-unit="hours">00</b><i>hrs</i></div>
          <div class="count__unit"><b data-unit="minutes">00</b><i>min</i></div>
          <div class="count__unit"><b data-unit="seconds">00</b><i>sec</i></div>
        </div>

        <p class="gate__meta">unlocks <span>${dateLabel()} · 00:00 IST</span></p>

        <div class="signal" aria-hidden="true">
          <span class="signal__label">wait</span>
          <span class="signal__bars">${bars}</span>
        </div>

        <p class="gate__teaser">${CONFIG.tagline}</p>
        <div class="gate__rule" aria-hidden="true"><i></i></div>
        <p class="gate__foot">private surprise · one little girl only</p>
      </div>

      <div class="gate__marquee" aria-hidden="true">
        <div>${dateLabel()} · 00:00 IST · FOR ${CONFIG.herName} · A LITTLE SURPRISE · ${dateLabel()} · 00:00 IST · FOR ${CONFIG.herName} · A LITTLE SURPRISE ·</div>
      </div>
    </div>
  `

  const nodes = {
    days: root.querySelector('[data-unit="days"]'),
    hours: root.querySelector('[data-unit="hours"]'),
    minutes: root.querySelector('[data-unit="minutes"]'),
    seconds: root.querySelector('[data-unit="seconds"]'),
  }
  const barNodes = root.querySelectorAll('.signal__bars i')

  let timer = 0
  const last = {}

  const fillSignal = (daysLeft) => {
    const progress = 1 - Math.min(1, daysLeft / 365)
    const lit = Math.max(1, Math.round(progress * SIGNAL_BARS))
    barNodes.forEach((bar, i) => bar.classList.toggle('on', i < lit))
  }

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
    fillSignal(p.days)
  }

  tick()
  timer = window.setInterval(tick, 1000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick()
  })

  return () => window.clearInterval(timer)
}
