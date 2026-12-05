import { clockMinutes, clockTime, validateBreakdown } from '../goal-store.js'
import { element } from '../goals-ui.js'

const fields = {
  nombre: { label: 'Nombre de la submeta', type: 'text', maxlength: '150' },
  horario_inicio: { label: 'Inicio', type: 'time' },
  duration: { label: 'Duración (h)', type: 'number', min: '1', step: '1' },
}
const dateLabel = new Intl.DateTimeFormat('es', {
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})

export function mountManualBreakdown(form, { onInput, onContinue }) {
  const container = form.querySelector('#manual-rows')
  const error = form.querySelector('#manual-error')
  let data
  let originalSlots
  let controls
  let showErrors

  function values() {
    return controls.map(({ inputs, date }) => ({
      fecha_programada: date,
      ...Object.fromEntries(
        Object.entries(inputs).map(([key, input]) => [key, input.value]),
      ),
    }))
  }

  function refresh() {
    const rows = values()
    const result = validateBreakdown(
      data,
      originalSlots.map((slot) => slot.fecha_programada),
      rows,
    )
    for (const [index, { inputs, messages, finish }] of controls.entries()) {
      const { horario_inicio, duration } = rows[index]
      const end =
        (
          horario_inicio &&
          Number(duration) > 0 &&
          Number.isInteger(Number(duration))
        ) ?
          clockMinutes(horario_inicio) + Number(duration) * 60
        : null
      finish.textContent = end !== null && end <= 1440 ? clockTime(end) : '—'
      for (const [name, input] of Object.entries(inputs)) {
        const message = showErrors ? (result.rowErrors[index][name] ?? '') : ''
        messages[name].textContent = message
        if (message) input.setAttribute('aria-invalid', 'true')
        else input.removeAttribute('aria-invalid')
      }
    }
    form.querySelector('#manual-assigned').textContent = `${result.assigned} h`
    form.querySelector('#manual-difference').textContent = result.differenceText
    error.textContent = showErrors ? result.error : ''
    error.hidden = !error.textContent
    return result
  }

  function rowControls(slot, index, saved) {
    const date = slot.fecha_programada
    const card = element('fieldset', null, 'goals-card manual-row')
    card.append(
      element(
        'legend',
        `Submeta ${index + 1} · ${dateLabel.format(new Date(`${date}T00:00:00Z`))}`,
      ),
    )
    const inputs = {}
    const messages = {}
    for (const [name, { label, ...attributes }] of Object.entries(fields)) {
      const field = element('div', null, 'field')
      const id = `submeta-${index}-${name}`
      const caption = element('label', label)
      caption.htmlFor = id
      const input = element('input')
      input.id = id
      for (const [key, value] of Object.entries(attributes))
        input.setAttribute(key, value)
      input.required = true
      input.value = saved?.[name] ?? slot[name] ?? ''
      const message = element('span', null, 'field-error')
      message.id = `${id}-error`
      input.setAttribute('aria-describedby', message.id)
      inputs[name] = input
      messages[name] = message
      field.append(caption, input, message)
      card.append(field)
    }
    const finish = element('span')
    const calculated = element('p', 'Fin calculado ', 'manual-finish')
    calculated.append(finish)
    card.append(calculated)
    container.append(card)
    return { inputs, messages, date, finish }
  }

  form.addEventListener('input', () => {
    refresh()
    onInput(values())
  })

  form.querySelector('#balance-hours').addEventListener('click', () => {
    for (const [index, { inputs }] of controls.entries()) {
      const slot = originalSlots[index]
      inputs.duration.value = slot.duration
      inputs.horario_inicio.value = slot.horario_inicio
    }
    refresh()
    onInput(values())
  })

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    showErrors = true
    if (refresh().error) {
      const firstInvalid = container.querySelector('[aria-invalid="true"]')
      ;(firstInvalid ?? error).focus()
      return
    }
    onContinue(values())
  })

  return function render(goal, slots, rows) {
    data = goal
    originalSlots = slots
    showErrors = false
    const savedRows = new Map(rows?.map((row) => [row.fecha_programada, row]))
    form.querySelector('#manual-goal').textContent = goal.nombre.trim()
    form.querySelector('#manual-total').textContent = `${goal.tiempo_total} h`
    container.replaceChildren()
    controls = slots.map((slot, index) =>
      rowControls(slot, index, savedRows.get(slot.fecha_programada)),
    )
    refresh()
  }
}
