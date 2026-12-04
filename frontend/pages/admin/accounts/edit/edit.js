import {
  canManageAccount,
  getAccount,
  updateAccount,
} from '../../admin-store.js'
import { escapeHtml, mountAdminLayout } from '../../admin-ui.js'

const id = new URLSearchParams(location.search).get('id')
const { main, level, base } = mountAdminLayout({
  active: 'accounts',
  base: '../../',
})
const account = getAccount(id)

function renderNotFound() {
  main.innerHTML = `
    <a class="admin-back" href="${base}accounts/">‹ Volver a cuentas</a>
    <div class="admin-empty">
      <h1>No encontramos la cuenta</h1>
      <p>Puede que se haya eliminado o que el enlace no sea válido.</p>
      <a class="admin-button" href="${base}accounts/">Volver a cuentas</a>
    </div>`
}

function renderDenied() {
  main.innerHTML = `
    <a class="admin-back" href="${base}accounts/">‹ Volver a cuentas</a>
    <div class="admin-denied" role="alert">
      <h1>Sección no disponible para tu nivel</h1>
      <p>Tu nivel no permite editar esta cuenta.</p>
      <a class="admin-button" href="${base}accounts/">Volver a cuentas</a>
    </div>`
}

if (!account) {
  renderNotFound()
} else if (!canManageAccount(level, account)) {
  renderDenied()
} else {
  main.innerHTML = `
    <a class="admin-back" href="${base}accounts/detail/?id=${account.id}">‹ ${escapeHtml(account.nombre)}</a>
    <h1>Editar cuenta</h1>
    <p class="admin-subtitle">El cambio de rol y de nivel se hace en otras pantallas, solo para el super.</p>

    <div class="admin-form-error-summary" id="edit-error-summary" role="alert" tabindex="-1" hidden>
      <h2>No se pudo continuar</h2>
      <p id="edit-error-summary-text"></p>
      <ul id="edit-error-summary-list"></ul>
    </div>

    <p class="admin-form-alert" id="edit-alert" role="alert" tabindex="-1" hidden></p>

    <form class="admin-form" id="edit-form" novalidate>
      <div class="admin-card">
        <div class="admin-form-grid">
          <div class="admin-field">
            <label for="nombre">Nombre</label>
            <input id="nombre" name="nombre" type="text" maxlength="150" autocomplete="off" value="${escapeHtml(account.nombre)}" aria-describedby="nombre-help" />
            <p class="admin-field-help" id="nombre-help">Hasta 150 caracteres.</p>
            <p class="admin-field-error" id="nombre-error" hidden></p>
          </div>

          <div class="admin-field">
            <label for="correo">Correo</label>
            <input id="correo" name="correo" type="email" autocomplete="off" value="${escapeHtml(account.correo)}" aria-describedby="correo-help" />
            <p class="admin-field-help" id="correo-help">Se usa para iniciar sesión.</p>
            <p class="admin-field-error" id="correo-error" hidden></p>
          </div>
        </div>
      </div>

      <div class="admin-form-actions">
        <a class="admin-button" href="${base}accounts/detail/?id=${account.id}">Cancelar</a>
        <button class="admin-button admin-button--primary" type="submit">Guardar</button>
      </div>
    </form>`

  const form = document.querySelector('#edit-form')
  const summary = document.querySelector('#edit-error-summary')
  const summaryText = document.querySelector('#edit-error-summary-text')
  const summaryList = document.querySelector('#edit-error-summary-list')
  const alertBox = document.querySelector('#edit-alert')

  const fieldLabels = {
    nombre: 'Nombre',
    correo: 'Correo',
  }
  const fields = {
    nombre: { input: form.elements.nombre, help: 'nombre-help' },
    correo: { input: form.elements.correo, help: 'correo-help' },
  }

  function setFieldError(name, message = '') {
    const { input, help } = fields[name]
    const output = document.querySelector(`#${name}-error`)
    if (!input || !output) return
    output.textContent = message
    output.hidden = !message
    if (message) {
      input.setAttribute('aria-invalid', 'true')
      input.setAttribute('aria-describedby', `${help} ${name}-error`)
    } else {
      input.removeAttribute('aria-invalid')
      input.setAttribute('aria-describedby', help)
    }
  }

  function clearErrors() {
    for (const name of Object.keys(fields)) setFieldError(name)
    summary.hidden = true
    summaryList.replaceChildren()
    summaryText.textContent = ''
    alertBox.hidden = true
    alertBox.textContent = ''
  }

  function renderSummary(errors) {
    const names = Object.keys(errors)
    const labels = names.map((name) => fieldLabels[name] ?? name)
    const list =
      labels.length > 1 ?
        `${labels.slice(0, -1).join(', ')} y ${labels.at(-1)}`
      : labels[0]

    summaryText.textContent = `Revisa ${names.length} ${names.length === 1 ? 'campo' : 'campos'}: ${list}.`
    summaryList.replaceChildren(
      ...names.map((name) => {
        const item = document.createElement('li')
        const link = document.createElement('a')
        link.href = `#${name}`
        link.textContent = `${fieldLabels[name] ?? name}: ${errors[name]}`
        item.append(link)
        return item
      }),
    )
    summary.hidden = false
    summary.focus()
  }

  function showAlert(message) {
    alertBox.textContent = message
    alertBox.hidden = false
    alertBox.focus()
  }

  summaryList.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]')
    if (!link) return
    const field = document.getElementById(link.hash.slice(1))
    if (!field) return
    event.preventDefault()
    field.focus()
  })

  for (const [name, { input }] of Object.entries(fields)) {
    input.addEventListener('input', () => {
      setFieldError(name)
      summary.hidden = true
      alertBox.hidden = true
    })
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    clearErrors()

    const result = updateAccount(id, {
      nombre: form.nombre.value,
      correo: form.correo.value,
    })

    if (result.account) {
      location.href = `../detail/?id=${id}&updated=1`
      return
    }

    if (result.code === 'RECURSO_NO_ENCONTRADO') {
      renderNotFound()
      return
    }

    for (const [name, message] of Object.entries(result.fieldErrors)) {
      setFieldError(name, message)
    }

    if (
      result.code === 'CORREO_DUPLICADO' &&
      Object.keys(result.fieldErrors).length === 1
    ) {
      showAlert('Ese correo ya está registrado.')
      return
    }

    renderSummary(result.fieldErrors)
  })
}
