import {
  canCreateAccount,
  createAccount,
  levelOrder,
  levels,
} from '../../admin-store.js'
import { mountAdminLayout } from '../../admin-ui.js'

const { main, level, base } = mountAdminLayout({
  active: 'accounts',
  base: '../../',
})

if (!canCreateAccount(level)) {
  main.innerHTML = `
    <a class="admin-back" href="${base}accounts/">‹ Volver a cuentas</a>
    <div class="admin-denied" role="alert">
      <h1>Sección no disponible para tu nivel</h1>
      <p>Tu nivel de acceso no permite crear cuentas.</p>
      <a class="admin-button" href="${base}accounts/">Volver a cuentas</a>
    </div>`
} else {
  const roleOptions =
    level === 'super' ?
      `<option value="cliente">Cliente</option>
       <option value="administrador">Administrador</option>`
    : '<option value="cliente">Cliente</option>'
  const levelOptions = levelOrder
    .map((key) => `<option value="${key}">${levels[key].label}</option>`)
    .join('')
  const levelNote =
    level === 'super' ?
      'Puedes crear cuentas cliente y administrador.'
    : 'Puedes crear cuentas cliente. Las cuentas administrador las gestiona un super.'

  main.innerHTML = `
    <a class="admin-back" href="${base}accounts/">‹ Volver a cuentas</a>
    <h1>Crear cuenta</h1>
    <p class="admin-subtitle">${levelNote}</p>

    <div class="admin-form-error-summary" id="account-error-summary" role="alert" tabindex="-1" hidden>
      <h2>No se pudo continuar</h2>
      <p id="account-error-summary-text"></p>
      <ul id="account-error-summary-list"></ul>
    </div>

    <p class="admin-form-alert" id="account-alert" role="alert" tabindex="-1" hidden></p>

    <form class="admin-form" id="account-form" novalidate>
      <div class="admin-card">
        <div class="admin-form-grid">
          <div class="admin-field">
            <label for="nombre">Nombre</label>
            <input id="nombre" name="nombre" type="text" maxlength="150" autocomplete="off" aria-describedby="nombre-help" />
            <p class="admin-field-help" id="nombre-help">Hasta 150 caracteres.</p>
            <p class="admin-field-error" id="nombre-error" hidden></p>
          </div>

          <div class="admin-field">
            <label for="correo">Correo electrónico</label>
            <input id="correo" name="correo" type="email" autocomplete="off" aria-describedby="correo-help" />
            <p class="admin-field-help" id="correo-help">Se usará para iniciar sesión.</p>
            <p class="admin-field-error" id="correo-error" hidden></p>
          </div>

          <div class="admin-field admin-field--wide">
            <label for="contrasena">Contraseña inicial</label>
            <div class="admin-password">
              <input id="contrasena" name="contrasena" type="password" autocomplete="new-password" aria-describedby="contrasena-help" />
              <button class="admin-password-toggle" type="button" id="toggle-password" aria-controls="contrasena" aria-pressed="false">Mostrar</button>
            </div>
            <p class="admin-field-help" id="contrasena-help">Mínimo 8 caracteres, con una letra y un número.</p>
            <p class="admin-field-error" id="contrasena-error" hidden></p>
          </div>

          <div class="admin-field">
            <label for="rol">Rol</label>
            <select id="rol" name="rol" aria-describedby="rol-help">${roleOptions}</select>
            <p class="admin-field-help" id="rol-help">Rol de la cuenta nueva.</p>
            <p class="admin-field-error" id="rol-error" hidden></p>
          </div>

          <div class="admin-field" id="level-field" hidden>
            <label for="nivel">Nivel de acceso</label>
            <select id="nivel" name="nivel" aria-describedby="nivel-help">
              <option value="">Elige un nivel</option>
              ${levelOptions}
            </select>
            <p class="admin-field-help" id="nivel-help">Obligatorio para administradores.</p>
            <p class="admin-field-error" id="nivel-error" hidden></p>
          </div>

          <div class="admin-field admin-field--wide" id="client-notice">
            <p class="admin-notice">
              La persona deberá declarar que es mayor de 18 años en su primer inicio de sesión. Su zona horaria será America/Bogota hasta entonces.
            </p>
          </div>
        </div>
      </div>

      <div class="admin-form-actions">
        <a class="admin-button" href="../">Cancelar</a>
        <button class="admin-button admin-button--primary" type="submit">Crear cuenta</button>
      </div>
    </form>`

  const form = document.querySelector('#account-form')
  const summary = document.querySelector('#account-error-summary')
  const summaryText = document.querySelector('#account-error-summary-text')
  const summaryList = document.querySelector('#account-error-summary-list')
  const alertBox = document.querySelector('#account-alert')
  const levelField = document.querySelector('#level-field')
  const clientNotice = document.querySelector('#client-notice')
  const passwordInput = document.querySelector('#contrasena')
  const passwordToggle = document.querySelector('#toggle-password')

  const fieldLabels = {
    nombre: 'Nombre',
    correo: 'Correo electrónico',
    contrasena: 'Contraseña inicial',
    rol: 'Rol',
    nivel: 'Nivel de acceso',
  }

  const fields = {
    nombre: { input: form.elements.nombre, help: 'nombre-help' },
    correo: { input: form.elements.correo, help: 'correo-help' },
    contrasena: { input: form.elements.contrasena, help: 'contrasena-help' },
    rol: { input: form.elements.rol, help: 'rol-help' },
    nivel: { input: form.elements.nivel, help: 'nivel-help' },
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

  function updateRoleUi() {
    const isAdmin = form.rol.value === 'administrador'
    levelField.hidden = !isAdmin
    clientNotice.hidden = isAdmin
    form.nivel.required = isAdmin
    if (!isAdmin) {
      form.nivel.value = ''
      setFieldError('nivel')
    }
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
    const eventName = input.tagName === 'SELECT' ? 'change' : 'input'
    input.addEventListener(eventName, () => {
      setFieldError(name)
      summary.hidden = true
      alertBox.hidden = true
      if (name === 'rol') updateRoleUi()
    })
  }

  passwordToggle.addEventListener('click', () => {
    const showing = passwordInput.type === 'text'
    passwordInput.type = showing ? 'password' : 'text'
    passwordToggle.setAttribute('aria-pressed', String(!showing))
    passwordToggle.textContent = showing ? 'Mostrar' : 'Ocultar'
  })

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    clearErrors()

    const result = createAccount(
      {
        nombre: form.nombre.value,
        correo: form.correo.value,
        contrasena: form.contrasena.value,
        rol: form.rol.value,
        nivel: form.rol.value === 'administrador' ? form.nivel.value : null,
      },
      level,
    )

    if (result.account) {
      location.href = `../detail/?id=${result.account.id}&created=1`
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

  updateRoleUi()
}
