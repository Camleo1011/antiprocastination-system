import { showRateLimit } from '../../components/rate-limit/rate-limit.js'
import { startDemo } from '../shared/demo-mode.js'

const form = document.querySelector('.login form')
const demoButton = document.querySelector('.demo-button')
const submitButton = form.querySelector("button[type='submit']")
const notice = document.querySelector('.notice')
const password = document.querySelector('#password')
const toggle = document.querySelector('.password-toggle')

const messages = {
  email: {
    required: 'Ingresa tu correo electrónico',
    invalid: 'Formato de correo no válido',
  },
  password: { required: 'Ingresa tu contraseña' },
}

const fields = Array.from(
  form.querySelectorAll('input[required]'),
  (input) => ({
    input,
    error: document.getElementById(`${input.id}-error`),
    description: input.getAttribute('aria-describedby'),
  }),
)

function clearError({ input, error, description }) {
  input.removeAttribute('aria-invalid')
  if (description) {
    input.setAttribute('aria-describedby', description)
  } else {
    input.removeAttribute('aria-describedby')
  }
  error.hidden = true
  error.textContent = ''
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  if (submitButton.disabled) return
  let firstInvalid

  for (const field of fields) {
    const { input, error, description } = field
    const { valid, valueMissing } = input.validity
    if (valid) {
      clearError(field)
      continue
    }

    const { required, invalid = required } = messages[input.id]
    error.textContent = valueMissing ? required : invalid
    error.hidden = false
    input.setAttribute('aria-invalid', 'true')
    input.setAttribute(
      'aria-describedby',
      description ? `${error.id} ${description}` : error.id,
    )
    firstInvalid ??= input
  }

  notice.hidden = Boolean(firstInvalid)
  firstInvalid?.focus()
})

for (const field of fields) {
  field.input.addEventListener('input', () => {
    clearError(field)
    notice.hidden = true
  })
}

toggle.addEventListener('click', () => {
  const isHidden = password.type === 'password'

  password.type = isHidden ? 'text' : 'password'
  toggle.textContent = isHidden ? 'Ocultar' : 'Mostrar'
  toggle.setAttribute('aria-pressed', String(isHidden))
})

form.noValidate = true
submitButton.disabled = false

demoButton?.addEventListener('click', startDemo)

const retry = new URLSearchParams(location.search).get('retry-after')
const seconds = Number(retry)
if (Number.isInteger(seconds) && seconds > 0 && seconds <= 900) {
  showRateLimit(document.querySelector('#login-rate-limit'), {
    retryAfter: seconds,
    submit: submitButton,
    focusField: document.querySelector('#email'),
    recoveryUrl: '../recover/',
  })
}
