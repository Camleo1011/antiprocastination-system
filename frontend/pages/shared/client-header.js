import markup from './client-header.html?raw'
import './client-header.css'
import { isDemo } from './demo-mode.js'

export function mountClientHeader({ root, current, preview = false }) {
  const header = document.querySelector('#client-header')
  header.innerHTML = markup
  const demo = isDemo()
  const nav = header.querySelector('.main-nav')

  header.querySelector('.brand').href = `${root}home/`
  header.querySelector('[data-preferences]').href = `${root}preferences/`

  for (const link of nav.querySelectorAll('[data-section]')) {
    const section = link.dataset.section
    const demoAgenda = demo && section === 'agenda'
    const previewPage =
      preview && current === 'home' && ['ranking', 'profile'].includes(section)
    const query =
      demoAgenda ? '?demo=1'
      : previewPage ? '?preview=1'
      : ''
    link.href = `${root}${section}/${query}`
    if (section === current) link.setAttribute('aria-current', 'page')
  }

  if (preview || demo) header.querySelector('[data-preferences]').textContent = 'A'
}
