import './theme.css'

// Keep the preference already saved by the public landing page.
const storageKey = 'focusstrike-landing-theme'
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
const root = document.documentElement

const icons = {
  light:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  dark: '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
}

function validTheme(value) {
  return value === 'light' || value === 'dark' ? value : null
}

let preference
try {
  preference = validTheme(localStorage.getItem(storageKey))
} catch {
  // The system theme remains available when storage is blocked.
}

function refreshTheme() {
  root.dataset.theme = preference ?? (systemTheme.matches ? 'dark' : 'light')
  for (const control of document.querySelectorAll('theme-switch')) {
    control.updateTheme?.()
  }
}

class ThemeSwitch extends HTMLElement {
  connectedCallback() {
    if (!this.firstElementChild) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'theme-switch-button'
      button.addEventListener('click', () => {
        preference = root.dataset.theme === 'dark' ? 'light' : 'dark'
        try {
          localStorage.setItem(storageKey, preference)
        } catch {
          // The current page still changes theme without persistent storage.
        }
        refreshTheme()
      })
      this.append(button)
    }
    this.updateTheme()
  }

  updateTheme() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    const label =
      next === 'light' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'
    const button = this.firstElementChild
    if (!button) return
    button.setAttribute('aria-label', label)
    button.title = label
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[next]}</svg>`
  }
}

refreshTheme()
customElements.define('theme-switch', ThemeSwitch)
systemTheme.addEventListener('change', refreshTheme)
window.addEventListener('storage', (event) => {
  if (event.key !== storageKey && event.key !== null) return
  preference = validTheme(event.newValue)
  refreshTheme()
})
