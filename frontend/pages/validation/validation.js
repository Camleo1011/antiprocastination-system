const form = document.querySelector('#validation-form')
const summary = document.querySelector('#error-summary')
const summaryText = document.querySelector('#error-summary-text')
const summaryList = document.querySelector('#error-summary-list')
const status = document.querySelector('#form-status')
const cancelButton = document.querySelector('#cancel')

const fields = {
  nombre: {
    label: 'Nombre',
    input: document.querySelector('#nombre'),
    help: 'nombre-help',
  },
  tiempo_total: {
    label: 'Tiempo total',
    input: document.querySelector('#tiempo_total'),
    help: 'tiempo-total-help',
  },
  horario_inicio: {
    label: 'Hora de inicio',
    input: document.querySelector('#horario_inicio'),
    help: 'horario-inicio-help',
  },
  horario_fin: {
    label: 'Hora de fin',
    input: document.querySelector('#horario_fin'),
    help: 'horario-fin-help',
  },
}

function validate() {
  const errors = {}
  const nombre = fields.nombre.input.value.trim()
  const tiempo = fields.tiempo_total.input.value.trim()
  const inicio = fields.horario_inicio.input.value
  const fin = fields.horario_fin.input.value

  if (!nombre) {
    errors.nombre = 'Escribe un nombre.'
  } else if (Array.from(nombre).length > 150) {
    errors.nombre = 'Usa 150 caracteres como máximo.'
  }

  if (!/^\d+$/.test(tiempo) || Number(tiempo) < 1) {
    errors.tiempo_total = 'Escribe un número entero de 1 o más.'
  }

  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(inicio)) {
    errors.horario_inicio = 'Escribe una hora entre 00:00 y 23:59.'
  }

  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(fin)) {
    errors.horario_fin = 'Escribe una hora entre 00:00 y 23:59.'
  } else if (inicio && fin <= inicio) {
    errors.horario_fin = 'La hora de fin debe ser posterior al inicio.'
  }

  return errors
}

function clearFieldError(name) {
  const { input, help } = fields[name]
  const message = document.querySelector(`#${name}-error`)
  input.removeAttribute('aria-invalid')
  input.setAttribute('aria-describedby', help)
  message.hidden = true
  message.textContent = ''
}

function clearErrors() {
  for (const name of Object.keys(fields)) clearFieldError(name)
  summary.hidden = true
  summaryList.replaceChildren()
  summaryText.textContent = ''
  status.hidden = true
}

function renderErrors(errors) {
  const names = Object.keys(errors)

  for (const name of names) {
    const { input, help } = fields[name]
    const message = document.querySelector(`#${name}-error`)
    input.setAttribute('aria-invalid', 'true')
    input.setAttribute('aria-describedby', `${help} ${name}-error`)
    message.textContent = errors[name]
    message.hidden = false
  }

  const labels = names.map((name) => fields[name].label)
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
      link.textContent = `${fields[name].label}: ${errors[name]}`
      item.append(link)
      return item
    }),
  )
  summary.hidden = false
  summary.focus()
}

form.noValidate = true

form.addEventListener('submit', (event) => {
  event.preventDefault()
  clearErrors()

  const errors = validate()

  if (Object.keys(errors).length) {
    renderErrors(errors)
    return
  }

  status.textContent =
    'Formulario válido. Esta página demuestra el patrón 422 y no guarda datos.'
  status.hidden = false
})

for (const [name, { input }] of Object.entries(fields)) {
  input.addEventListener('input', () => {
    clearFieldError(name)
    status.hidden = true
    if (!summaryList.children.length) return
    summary.hidden = true
    summaryList.replaceChildren()
    summaryText.textContent = ''
  })
}

cancelButton.addEventListener('click', () => {
  form.reset()
  clearErrors()
  fields.nombre.input.focus()
})
