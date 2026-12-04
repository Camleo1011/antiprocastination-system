// Mount the dialog markup before binding it to the app's auth handlers.
// onSignIn returns true on success or false for rejected credentials.
export function bindSessionExpiredDialog(dialog, { onSignIn, onSignOut }) {
  const form = dialog.querySelector('form')
  const email = form.elements.namedItem('email')
  const password = form.elements.namedItem('password')
  const toggle = form.querySelector('[data-toggle-password]')
  const signOut = form.querySelector('[data-sign-out]')
  const submit = form.querySelector('[type="submit"]')
  const error = form.querySelector('[role="alert"]')

  function setPasswordVisible(visible) {
    password.type = visible ? 'text' : 'password'
    toggle.textContent = visible ? 'Ocultar' : 'Mostrar'
  }

  function close() {
    form.reset()
    setPasswordVisible(false)
    error.textContent = ''
    dialog.close()
  }

  dialog.addEventListener('cancel', (event) => event.preventDefault())

  toggle.addEventListener('click', () => {
    setPasswordVisible(password.type === 'password')
  })

  form.addEventListener('input', () => {
    error.textContent = ''
  })

  signOut.addEventListener('click', () => {
    close()
    onSignOut()
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (submit.disabled) return

    const credentials = { email: email.value, password: password.value }
    submit.disabled = true
    signOut.disabled = true
    email.readOnly = true
    password.readOnly = true
    error.textContent = ''

    try {
      if (await onSignIn(credentials)) {
        close()
        return
      }
      error.textContent = 'Correo electrónico o contraseña incorrectos.'
    } catch {
      error.textContent = 'No se pudo iniciar sesión. Intenta de nuevo.'
    } finally {
      submit.disabled = false
      signOut.disabled = false
      email.readOnly = false
      password.readOnly = false
      if (dialog.open) password.focus()
    }
  })

  function open(currentEmail = '') {
    if (dialog.open) return

    email.value = currentEmail
    dialog.showModal()
  }

  return { open, close }
}
