import markup from './client-header.html?raw'
import { mountDemoLinks } from './demo-mode.js'

export function mountClientHeader({ root, current, preview = false }) {
  const header = document.querySelector('#client-header')
  header.innerHTML = markup
  const available = ['home', 'agenda', 'metas', 'ranking', 'profile']

  for (const link of header.querySelectorAll('[data-section]')) {
    const section = link.dataset.section
    if (available.includes(section)) link.href = `${root}${section}/`
    else link.setAttribute('aria-disabled', 'true')
    if (section === current) link.setAttribute('aria-current', 'page')
  }

  header.querySelector('[data-preferences]').href = `${root}preferences/`
  mountDemoLinks(header.querySelector('.main-nav'), root)

  if (preview) {
    header.querySelector('.account-name').textContent = 'Ana Gómez'
    header.querySelector('.avatar').textContent = 'A'
  }
}
