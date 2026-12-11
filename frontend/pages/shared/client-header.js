import markup from './client-header.html?raw'
import './client-header.css'
import { isDemo } from './demo-mode.js'

function keepClientFocusVisible(nav) {
  const root = document.documentElement
  const reserveNavSpace = () => {
    root.style.setProperty(
      '--client-nav-height',
      `${nav.getBoundingClientRect().height}px`,
    )
  }

  reserveNavSpace()
  new ResizeObserver(reserveNavSpace).observe(nav, { box: 'border-box' })

  document.addEventListener('focusin', (event) => {
    const target = event.composedPath()[0]
    if (nav.contains(target) || event.target.closest('dialog:modal')) return

    // Check the final position after the browser scrolls to the focused control.
    requestAnimationFrame(() => {
      if (
        !target.matches(':focus-visible') ||
        getComputedStyle(nav).position !== 'fixed'
      )
        return

      const { top, bottom, height } = target.getBoundingClientRect()
      const visibleBottom = nav.getBoundingClientRect().top
      const fits = height <= visibleBottom

      if (
        fits ?
          top < 0 || bottom > visibleBottom
        : bottom <= 0 || top >= visibleBottom
      ) {
        target.scrollIntoView({
          block: 'nearest',
          inline: 'nearest',
          behavior: 'instant',
        })
      }
    })
  })
}

export function mountClientHeader({ root, current }) {
  const header = document.querySelector('#client-header')
  header.innerHTML = markup
  const demo = isDemo()
  const nav = header.querySelector('.main-nav')

  header.querySelector('.brand').href = `${root}home/`
  header.querySelector('[data-preferences]').href = `${root}preferences/`

  for (const link of nav.querySelectorAll('[data-section]')) {
    const section = link.dataset.section
    link.href = `${root}${section}/`
    if (section === current) link.setAttribute('aria-current', 'page')
  }

  if (demo) header.querySelector('[data-preferences]').textContent = 'A'
  keepClientFocusVisible(nav)
  window.addEventListener('pageshow', ({ persisted }) => {
    if (persisted && demo !== isDemo()) location.reload()
  })
}
