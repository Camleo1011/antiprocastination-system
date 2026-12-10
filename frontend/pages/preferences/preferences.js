import { isDemo, scopedStorageKey } from '../shared/demo-mode.js'
import {
  getAiConsent,
  showAiConsent,
} from '../../components/ai-consent/ai-consent.js'
import { mountClientHeader } from '../shared/client-header.js'

const demo = isDemo()
const key = scopedStorageKey('focusstrike:preferences:v1')
const form = document.querySelector('#preferences-form')
const timezone = document.querySelector('#timezone')
const timezoneError = document.querySelector('#timezone-error')
const push = document.querySelector('#push')
const pushPermission = document.querySelector('#push-permission')
const savedStatus = document.querySelector('#preferences-status')
const systemZone = Intl.DateTimeFormat().resolvedOptions().timeZone
const consentDate = new Intl.DateTimeFormat('es-CO', { dateStyle: 'short' })

mountClientHeader({ root: '../' })
if (demo) {
  document.querySelector('#push-description').textContent =
    'La preferencia se guarda en la demo. El navegador no enviará notificaciones.'
}
for (const zone of Intl.supportedValuesOf?.('timeZone') ?? [systemZone]) {
  const option = document.createElement('option')
  option.value = zone
  document.querySelector('#timezones').append(option)
}

let saved = {}
try {
  saved = JSON.parse(localStorage.getItem(key) ?? '{}') ?? {}
} catch {
  // An unavailable or outdated record falls back to the browser settings.
}

timezone.value = saved.zone || systemZone
document
  .querySelector('#timezone-hint')
  .prepend(`Tu navegador indica ${systemZone}. `)

function permission() {
  if (demo) return 'granted'
  return globalThis.Notification?.permission ?? 'unsupported'
}

function renderPush(enabled) {
  const state = permission()
  push.checked = enabled && state === 'granted'
  push.disabled = state === 'denied' || state === 'unsupported'
  document.querySelector('#push-state').textContent =
    push.checked ? 'Activadas' : 'Desactivadas'
  const messages = {
    denied:
      'Permiso denegado. Para habilitar las notificaciones, cambia los permisos del sitio en tu navegador.',
    unsupported: 'Las notificaciones no están disponibles en este navegador.',
  }
  pushPermission.textContent = messages[state] ?? ''
  pushPermission.hidden = !messages[state]
}

function renderConsent() {
  const accepted = getAiConsent()
  document.querySelector('#consent-state').textContent =
    accepted ?
      `Aceptado el ${consentDate.format(new Date(accepted))}`
    : 'Sin aceptación registrada'
}

push.addEventListener('change', async () => {
  const enabled = push.checked
  savedStatus.textContent = ''
  if (enabled && permission() === 'default') {
    push.disabled = true
    try {
      await Notification.requestPermission()
    } catch {
      // A failed browser request leaves the option off.
    }
  }
  renderPush(enabled)
})

timezone.addEventListener('input', () => {
  timezone.removeAttribute('aria-invalid')
  timezoneError.hidden = true
  savedStatus.textContent = ''
})

document
  .querySelector('#review-consent')
  .addEventListener('click', async () => {
    await showAiConsent()
    renderConsent()
  })

form.addEventListener('submit', (event) => {
  event.preventDefault()
  let zone
  try {
    const input = timezone.value.trim()
    if (!input || /^[+-]/.test(input)) throw new RangeError()
    zone = new Intl.DateTimeFormat('es-CO', {
      timeZone: input,
    }).resolvedOptions().timeZone
  } catch {
    timezoneError.hidden = false
    timezoneError.textContent =
      'Ingresa una zona horaria válida, como America/Bogota.'
    timezone.setAttribute('aria-invalid', 'true')
    timezone.focus()
    savedStatus.textContent = ''
    return
  }

  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        zone,
        push: push.checked && permission() === 'granted',
      }),
    )
    savedStatus.textContent = 'Preferencias guardadas en este navegador.'
  } catch {
    savedStatus.textContent =
      'El navegador no permitió guardar tus preferencias.'
  }
})

renderPush(Boolean(saved.push))
renderConsent()
form.noValidate = true
form.querySelector('[type="submit"]').disabled = false
