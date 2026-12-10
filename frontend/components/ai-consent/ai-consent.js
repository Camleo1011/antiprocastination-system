import { isDemo, scopedStorageKey } from '../../pages/shared/demo-mode.js'
import markup from './ai-consent.html?raw'
import './ai-consent.css'

const key = scopedStorageKey('focusstrike:ai-consent:preview:v1')
let acceptedAt = null
let pending

export function getAiConsent() {
  try {
    return localStorage.getItem(key) ?? acceptedAt
  } catch {
    return acceptedAt
  }
}

export function showAiConsent() {
  if (pending) return pending

  const template = document.createElement('template')
  template.innerHTML = markup.trim()
  const dialog = template.content.firstElementChild
  if (isDemo()) {
    dialog.querySelector('#ai-consent-title').textContent = 'Simulación de IA'
    dialog.querySelector('#ai-consent-intro').textContent =
      'La demo genera planes y evalúa evidencias localmente. No envía datos ni archivos a un servicio externo.'
    dialog.querySelectorAll('form > p:not([id])').forEach((paragraph) => paragraph.remove())
    dialog.querySelector('[value="accept"]').textContent = 'Usar la simulación'
  }
  const trigger = document.activeElement
  document.body.append(dialog)

  pending = new Promise((resolve) => {
    dialog.addEventListener(
      'close',
      () => {
        const accepted = dialog.returnValue === 'accept'
        if (accepted && !getAiConsent()) {
          acceptedAt = new Date().toISOString()
          try {
            localStorage.setItem(key, acceptedAt)
          } catch {
            // Consent is retained in memory if browser storage is unavailable.
          }
        }
        dialog.remove()
        if (trigger?.isConnected) trigger.focus()
        pending = undefined
        resolve(accepted)
      },
      { once: true },
    )
  })
  dialog.showModal()
  return pending
}
