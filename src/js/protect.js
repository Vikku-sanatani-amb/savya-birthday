/**
 * Casual copying / saving ko rokta hai: selection, right-click, drag, copy
 * shortcuts, print aur tab chhupane par content hide.
 *
 * Note: browser me koi bhi cheez 100% rok nahi sakta — jo screen par dikhta hai
 * use screenshot ya devtools se koi bhi nikal sakta hai. Ye sirf deterrent hai.
 */

const MOD_BLOCKED = new Set(['c', 'x', 's', 'p', 'u', 'a', 'i', 'j', 'e'])

function clearClipboard() {
  try {
    navigator.clipboard?.writeText('').catch(() => {})
  } catch {
    /* clipboard permission nahi hai */
  }
}

export function hardenPage() {
  const html = document.documentElement
  html.classList.add('is-protected')

  const stop = (event) => {
    event.preventDefault()
  }

  document.addEventListener('contextmenu', stop, { capture: true })
  document.addEventListener('selectstart', stop, { capture: true })
  document.addEventListener('dragstart', stop, { capture: true })
  document.addEventListener('copy', stop, { capture: true })
  document.addEventListener('cut', stop, { capture: true })

  window.addEventListener(
    'keydown',
    (event) => {
      const key = String(event.key || '').toLowerCase()
      const mod = event.ctrlKey || event.metaKey

      if (key === 'printscreen') {
        clearClipboard()
        return
      }
      if (key === 'f12') {
        event.preventDefault()
        return
      }
      if (mod && MOD_BLOCKED.has(key)) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
    { capture: true },
  )

  window.addEventListener('keyup', (event) => {
    if (String(event.key || '').toLowerCase() === 'printscreen') clearClipboard()
  })

  window.addEventListener('beforeprint', clearClipboard)

  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('is-away', document.hidden)
  })

  window.addEventListener('blur', () => {
    document.body.classList.add('is-away')
  })
  window.addEventListener('focus', () => {
    document.body.classList.remove('is-away')
  })
}
