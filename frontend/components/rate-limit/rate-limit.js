import './rate-limit.css'

export function showRateLimit(
  container,
  { retryAfter, submit, focusField, recoveryUrl },
) {
  const panel = document.createElement('section')
  panel.className = 'rate-limit'
  panel.innerHTML = `
    <h2>Demasiados intentos</h2>
    <p>Espera antes de volver a intentar iniciar sesión.</p>
    <p>Tiempo restante de bloqueo</p>
    <output role="timer" aria-live="off"></output>
    <p class="rate-limit-status" role="status"></p>
    <a>Recuperar contraseña</a>`
  panel.querySelector('a').href = recoveryUrl
  const timer = panel.querySelector('output')
  const status = panel.querySelector('[role="status"]')
  const deadline = Date.now() + retryAfter * 1000
  let announced = Math.ceil(retryAfter / 30)
  submit.disabled = true
  container.replaceChildren(panel)

  function update() {
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    const minutes = String(Math.floor(remaining / 60)).padStart(2, '0')
    const seconds = String(remaining % 60).padStart(2, '0')
    timer.value = `${minutes}:${seconds}`

    if (!remaining) {
      clearInterval(interval)
      status.textContent = 'Ya puedes volver a intentarlo.'
      submit.disabled = false
      focusField.focus()
      return
    }

    const intervalRemaining = Math.ceil(remaining / 30)
    if (intervalRemaining < announced) {
      status.textContent = `Quedan ${Math.floor(remaining / 60)} minutos y ${remaining % 60} segundos.`
      announced = intervalRemaining
    }
  }

  const interval = setInterval(update, 250)
  update()
  return () => {
    clearInterval(interval)
    submit.disabled = false
    panel.remove()
  }
}
