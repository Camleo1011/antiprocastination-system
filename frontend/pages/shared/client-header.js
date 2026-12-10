import markup from './client-header.html?raw'
import './client-header.css'
import { isDemo } from './demo-mode.js'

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
  window.addEventListener('pageshow', ({ persisted }) => {
    if (persisted && demo !== isDemo()) location.reload()
  })
}
