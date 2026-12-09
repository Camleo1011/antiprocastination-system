import './service-error.css'

export function showServiceError(
  container,
  { status, reference, retry, checkStatus },
) {
  const panel = document.createElement('section')
  panel.className = 'service-error'
  panel.innerHTML = `
    <h1 tabindex="-1">Algo salió mal de nuestro lado</h1>
    <p>Puedes volver a intentarlo en unos segundos. Conservaremos lo que estabas haciendo.</p>
    <p class="service-reference"></p>
    <p class="service-note">Si falla la IA, puedes armar tu desglose manualmente.</p>
    <div class="service-actions">
      <button class="primary-button" type="button">Reintentar</button>
      <button class="service-secondary" type="button">Comprobar estado</button>
    </div>
    <p role="status"></p>`
  const [retryButton, statusButton] = panel.querySelectorAll('button')
  const message = panel.querySelector('[role="status"]')
  const code = status === 503 ? 'SERVICIO_NO_DISPONIBLE' : 'ERROR_INTERNO'
  panel.querySelector('.service-reference').textContent =
    `${status} ${code} · ref. ${reference}`
  container.replaceChildren(panel)
  panel.querySelector('h1').focus()

  async function runRetry() {
    if (retryButton.disabled) return
    clearTimeout(autoRetry)
    retryButton.disabled = true
    statusButton.disabled = true
    message.textContent = 'Reintentando…'
    try {
      if (await retry()) {
        panel.remove()
        return
      }
      message.textContent =
        'El servicio sigue sin responder. Intenta de nuevo en unos segundos.'
    } catch {
      message.textContent =
        'No se pudo conectar. Intenta de nuevo en unos segundos.'
    } finally {
      retryButton.disabled = false
      statusButton.disabled = false
    }
  }

  statusButton.addEventListener('click', async () => {
    statusButton.disabled = true
    message.textContent = 'Comprobando estado…'
    try {
      const result = await checkStatus()
      if (!retryButton.disabled) message.textContent = result
    } catch {
      if (!retryButton.disabled)
        message.textContent = 'No se pudo comprobar el estado.'
    } finally {
      if (!retryButton.disabled) statusButton.disabled = false
    }
  })

  const autoRetry = status === 503 ? setTimeout(runRetry, 30_000) : undefined
  if (autoRetry) message.textContent = 'Se volverá a intentar en 30 segundos.'
  retryButton.addEventListener('click', runRetry)
}
