const demoCode = '482915'
const form = document.querySelector('.reset form')
const code = document.querySelector('#code')
const password = document.querySelector('#password')
const confirmation = document.querySelector('#confirmation')
const alert = document.querySelector('.reset-error')
const alertMessage = document.querySelector('#reset-error')
const success = document.querySelector('#reset-success')
const login = document.querySelector('#reset-login')
const toggles = document.querySelectorAll('.reset-toggle')

document.querySelector('#demo-code').textContent = demoCode

function setFieldError(field, message = '') {
  const error = document.getElementById(`${field.id}-error`)
  error.textContent = message
  error.hidden = !message
  if (message) field.setAttribute('aria-invalid', 'true')
  else field.removeAttribute('aria-invalid')
}

function fail(field, message, summary = message) {
  setFieldError(field, message)
  field.setAttribute('aria-invalid', 'true')
  alert.hidden = false
  alertMessage.textContent = summary
  field.focus()
}

function setPasswordVisible(button, visible) {
  const field = document.getElementById(button.getAttribute('aria-controls'))
  const action = visible ? 'Ocultar' : 'Mostrar'
  const label =
    field === password ? 'nueva contraseña' : 'confirmación de contraseña'
  field.type = visible ? 'text' : 'password'
  button.textContent = action
  button.setAttribute('aria-label', `${action} ${label}`)
}

for (const toggle of toggles) {
  toggle.disabled = false
  toggle.addEventListener('click', () => {
    const field = document.getElementById(toggle.getAttribute('aria-controls'))
    setPasswordVisible(toggle, field.type === 'password')
  })
}

for (const field of [code, password, confirmation]) {
  field.addEventListener('input', () => {
    setFieldError(field)
    if (field === password) setFieldError(confirmation)
    alert.hidden = true
    success.hidden = true
    login.hidden = true
  })
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  for (const field of [code, password, confirmation]) setFieldError(field)

  if (!code.validity.valid) {
    fail(code, 'Ingresa un código de 6 dígitos.')
  } else if (code.value !== demoCode) {
    fail(code, 'El código no es válido o ya no está disponible.')
  } else if (password.validity.valueMissing) {
    fail(password, 'Ingresa una nueva contraseña.')
  } else if (!password.validity.valid) {
    fail(
      password,
      '',
      'La contraseña es débil. Tu código sigue siendo válido: elige otra y vuelve a intentarlo.',
    )
  } else if (confirmation.validity.valueMissing) {
    fail(confirmation, 'Confirma la nueva contraseña.')
  } else if (confirmation.value !== password.value) {
    fail(confirmation, 'Las contraseñas no coinciden.')
  } else {
    alert.hidden = true
    form.reset()
    for (const toggle of toggles) setPasswordVisible(toggle, false)
    success.hidden = false
    login.hidden = false
    login.focus()
  }
})

form.noValidate = true
form.querySelector('[type="submit"]').disabled = false
