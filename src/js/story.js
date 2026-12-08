import { CONFIG } from '../config.js'
import { burst, rain } from './confetti.js'
import { fetchPhotos } from './photos.js'

const MEDIA = `${import.meta.env.BASE_URL}media/`
const BLANK_PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
const BALLOON_COLORS = ['pink', 'mint', 'lav', 'blue', 'sun', 'peach', 'pink']

function candySVG() {
  return `
    <span class="cake__candle" style="--i:0"><span class="cake__flame"></span></span>
    <span class="cake__candle" style="--i:1"><span class="cake__flame"></span></span>
    <span class="cake__candle" style="--i:2"><span class="cake__flame"></span></span>
  `
}

export function mountStory(root) {
  root.innerHTML = `
    <section class="hero">
      <div class="hero__art">
        <img src="${MEDIA}hero.jpg" alt="Pastel unicorn on a cloud" />
      </div>
      <p class="eyebrow">25 · 12 · 2026</p>
      <h1 class="hero__title">Happy Birthday,<br /><span>${CONFIG.herName}</span></h1>
      <p class="hero__sub">${CONFIG.tagline}</p>
      <a class="scroll-hint" href="#wish">neeche scroll karo <i aria-hidden="true">↓</i></a>
    </section>

    <section id="wish" class="section">
      <p class="eyebrow">tumhare liye</p>
      <h2 class="section__title">${CONFIG.wish.heading}</h2>
      <div class="card wish">
        ${CONFIG.wish.paragraphs.map((line) => `<p>${line}</p>`).join('')}
        <span class="sign">${CONFIG.wish.sign}</span>
      </div>
    </section>

    <section class="section">
      <p class="eyebrow">thodi si tasveerein</p>
      <h2 class="section__title">${CONFIG.herName} ki duniya</h2>
      <div class="gallery" data-gallery>
        ${CONFIG.gallery
          .map(
            (item) => `
          <figure class="polaroid" data-photo="${item.file}">
            <img src="${BLANK_PIXEL}" alt="${item.caption}" loading="lazy" />
            <figcaption>${item.caption}</figcaption>
          </figure>`,
          )
          .join('')}
      </div>
      <p class="gallery__note" data-gallery-note hidden></p>
    </section>

    <section class="section">
      <p class="eyebrow">ek chhota game</p>
      <h2 class="section__title">Balloon phodo!</h2>
      <p class="section__hint">${CONFIG.game.hint}</p>
      <div class="game" data-game></div>
      <p class="game__score"><b data-score>0</b> / ${BALLOON_COLORS.length}</p>
      <div class="card game__reward" hidden>${CONFIG.game.reward}</div>
    </section>

    <section class="section">
      <p class="eyebrow">ek chitthi</p>
      <h2 class="section__title">${CONFIG.letter.heading}</h2>
      <div class="letter" data-letter>
        <button class="letter__btn" type="button">${CONFIG.letter.button} <i aria-hidden="true">💌</i></button>
        <div class="letter__paper">
          <p class="letter__hi">${CONFIG.letter.greeting}</p>
          ${CONFIG.letter.paragraphs.map((line) => `<p>${line}</p>`).join('')}
          <p class="letter__sign">${CONFIG.letter.sign}</p>
        </div>
      </div>
    </section>

    <section class="section cake-section">
      <p class="eyebrow">cake time</p>
      <h2 class="section__title">Cake taiyaar hai!</h2>
      <p class="section__hint">${CONFIG.cake.hint}</p>

      <button class="cake" type="button" data-cake aria-label="Cake par tap karke candles bujhao">
        ${candySVG()}
        <span class="cake__top"></span>
        <span class="cake__body"></span>
        <span class="cake__plate"></span>
        <span class="cake__slice"></span>
      </button>

      <p class="cake__done" hidden>${CONFIG.cake.done}</p>
    </section>

    <footer class="foot">made with pyaar · ${CONFIG.fromName} ke haath se</footer>
  `

  mountGame(root)
  mountLetter(root)
  mountCake(root)
  mountPhotos(root)
}

function note(el, text) {
  if (!el) return
  el.textContent = text
  el.hidden = false
}

/**
 * Photos private bucket se: pehle placeholder, phir signed URL aa jaye to image lag jati hai.
 * Birthday se pehle server "locked" kehta hai — page khud thodi-thodi der me dobara try karta hai,
 * taaki 00:00 IST par bina refresh ke photos aa jayein.
 */
function mountPhotos(root) {
  const figures = Array.from(root.querySelectorAll('[data-photo]'))
  const noteEl = root.querySelector('[data-gallery-note]')
  let tries = 0

  const load = async () => {
    try {
      const data = await fetchPhotos()
      tries += 1

      if (data && data.locked) {
        if (tries === 1) note(noteEl, 'Tasveerein 25 December, 00:00 IST par khul jayengi.')
        if (tries <= 60) window.setTimeout(load, 15000)
        return
      }

      const photos = (data && data.photos) || {}
      let shown = 0

      figures.forEach((figure) => {
        const name = figure.getAttribute('data-photo')
        const img = figure.querySelector('img')
        const url = name ? photos[name] : null
        if (!url || !img) return

        shown += 1
        img.addEventListener('load', () => figure.classList.add('is-loaded'), { once: true })
        img.src = url
      })

      if (shown) noteEl.hidden = true
      else note(noteEl, 'Tasveerein abhi available nahi hain.')
    } catch {
      tries += 1
      if (tries <= 3) window.setTimeout(load, 3000)
      else note(noteEl, 'Tasveerein load nahi ho payi — thodi der baad page refresh karo.')
    }
  }

  load()
}

function mountGame(root) {
  const sky = root.querySelector('[data-game]')
  const scoreEl = root.querySelector('[data-score]')
  const reward = root.querySelector('.game__reward')
  let popped = 0

  BALLOON_COLORS.forEach((color, index) => {
    const balloon = document.createElement('button')
    balloon.type = 'button'
    balloon.className = `balloon balloon--${color}`
    balloon.style.setProperty('--d', `${(index % 4) * 0.45}s`)
    balloon.setAttribute('aria-label', 'Balloon phodo')
    balloon.innerHTML = '<span class="balloon__body"></span><span class="balloon__string"></span>'

    balloon.addEventListener('click', () => {
      if (balloon.classList.contains('is-pop')) return
      balloon.classList.add('is-pop')
      popped += 1
      scoreEl.textContent = String(popped)

      const rect = balloon.getBoundingClientRect()
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18)

      if (popped === BALLOON_COLORS.length) {
        reward.hidden = false
        rain(1600)
        const r = reward.getBoundingClientRect()
        burst(window.innerWidth / 2, r.top + 20, 40)
      }
    })

    sky.appendChild(balloon)
  })
}

function mountLetter(root) {
  const box = root.querySelector('[data-letter]')
  const button = box.querySelector('.letter__btn')

  button.addEventListener('click', () => {
    box.classList.add('is-open')
    button.setAttribute('aria-expanded', 'true')
    const rect = box.getBoundingClientRect()
    burst(rect.left + rect.width / 2, rect.top + 30, 26)
  })
}

function mountCake(root) {
  const cake = root.querySelector('[data-cake]')
  const done = root.querySelector('.cake__done')

  cake.addEventListener('click', () => {
    if (cake.classList.contains('is-blown')) return
    cake.classList.add('is-blown')

    const flames = cake.querySelectorAll('.cake__flame')
    flames.forEach((flame, index) => {
      window.setTimeout(() => flame.classList.add('is-out'), index * 240)
    })

    window.setTimeout(() => {
      cake.classList.add('is-cut')
      done.hidden = false
      const rect = cake.getBoundingClientRect()
      burst(rect.left + rect.width / 2, rect.top + 50, 50)
      rain(1800)
    }, 900)
  })
}
