import markup from './agenda-header.html?raw'
import { mountDemoLinks } from '../shared/demo-mode.js'

export function mountAgendaHeader({ readOnly = false } = {}) {
  const container = document.querySelector('#agenda-header')
  container.innerHTML = markup
  if (!readOnly) {
    mountDemoLinks(container.querySelector('.app-nav'), '../')
    return
  }

  for (const link of container.querySelectorAll('a')) {
    const label = document.createElement('span')
    label.className = link.className
    label.append(...link.childNodes)
    if (link.closest('.app-nav')) {
      label.className = 'nav-disabled'
      label.setAttribute('aria-disabled', 'true')
    }
    if (
      link.parentElement?.matches('.app-nav') &&
      link.getAttribute('href') === '../index.html'
    ) {
      label.setAttribute('aria-current', 'page')
    }
    link.replaceWith(label)
  }
  container.querySelector('.account').remove()
}
