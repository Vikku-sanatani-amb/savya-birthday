import './style.css'
import { CONFIG } from './config.js'
import { burst, initConfetti } from './js/confetti.js'
import { isPreview, isUnlocked, mountGate, resolvePreview } from './js/gate.js'
import { hardenPage } from './js/protect.js'
import { mountStory } from './js/story.js'

hardenPage()

initConfetti(document.getElementById('confetti'))

const gateEl = document.getElementById('gate')
const storyEl = document.getElementById('story')

document.title = `For ${CONFIG.herName} ♥`

function startStory() {
  gateEl.hidden = true
  gateEl.innerHTML = ''
  storyEl.hidden = false
  document.body.classList.remove('is-locked')

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)

  if (isPreview()) {
    document.body.classList.add('is-preview')
    const ribbon = document.createElement('div')
    ribbon.className = 'preview-ribbon'
    ribbon.textContent = 'PREVIEW MODE'
    document.body.appendChild(ribbon)
  }

  mountStory(storyEl)
  document.body.classList.add('is-booted')
  burst(window.innerWidth / 2, window.innerHeight * 0.34, 46)
}

resolvePreview().then(() => {
  if (isUnlocked()) {
    startStory()
  } else {
    document.body.classList.add('is-locked')
    gateEl.hidden = false
    mountGate(gateEl, startStory)
  }
})
