export function openDialog({
  title,
  description = '',
  body = '',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  focusCancel = true,
  onConfirm,
}) {
  const previousFocus = document.activeElement
  const dialog = document.createElement('dialog')
  dialog.className = 'admin-dialog'
  dialog.setAttribute('aria-labelledby', 'admin-dialog-title')
  if (description)
    dialog.setAttribute('aria-describedby', 'admin-dialog-description')

  dialog.innerHTML = `
    <form class="admin-dialog-form" id="admin-dialog-form" novalidate>
      <h2 id="admin-dialog-title">${title}</h2>
      ${description ? `<p class="admin-dialog-description" id="admin-dialog-description">${description}</p>` : ''}
      <div class="admin-dialog-body">${body}</div>
      <p class="admin-form-alert" id="admin-dialog-error" role="alert" tabindex="-1" hidden></p>
      <div class="admin-dialog-actions">
        <button class="admin-button" type="button" data-dialog-cancel>${cancelLabel}</button>
        <button class="admin-button ${danger ? 'admin-button--danger' : 'admin-button--primary'}" type="submit">
          ${confirmLabel}
        </button>
      </div>
    </form>`

  document.body.append(dialog)
  const form = dialog.querySelector('#admin-dialog-form')
  const error = dialog.querySelector('#admin-dialog-error')
  const cancel = dialog.querySelector('[data-dialog-cancel]')

  function close() {
    dialog.close()
    dialog.remove()
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
      previousFocus.focus()
    }
  }

  function showError(message) {
    error.textContent = message
    error.hidden = false
    error.focus()
  }

  cancel.addEventListener('click', close)
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault()
    close()
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    error.hidden = true
    const result = await onConfirm(
      Object.fromEntries(new FormData(form)),
      dialog,
    )
    if (result === false) return
    if (result?.error) {
      showError(result.error)
      return
    }
    close()
  })

  dialog.showModal()
  if (focusCancel) cancel.focus()
  else {
    const firstField = form.querySelector('input, select, textarea')
    ;(firstField ?? cancel).focus()
  }

  return dialog
}
