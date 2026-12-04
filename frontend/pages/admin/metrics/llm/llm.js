import { canViewLlm, getLlmMetrics } from '../../admin-store.js'
import { formatNumber, mountAdminLayout } from '../../admin-ui.js'

const { main, level, base } = mountAdminLayout({
  active: 'metrics',
  base: '../../',
})

const defaultFrom = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 10)
const money = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function currency(value) {
  return `USD ${money.format(value ?? 0)}`
}

function seconds(value) {
  return `${Math.round((value ?? 0) / 1000)} s`
}

if (!canViewLlm(level)) {
  main.innerHTML = `
    <a class="admin-back" href="${base}metrics/">‹ Métricas</a>
    <div class="admin-denied" role="alert">
      <h1>Sección no disponible para tu nivel</h1>
      <p>Solo el nivel super puede ver las métricas del LLM.</p>
      <a class="admin-button" href="${base}metrics/">Volver a métricas</a>
    </div>`
} else {
  main.innerHTML = `
    <a class="admin-back" href="${base}metrics/">‹ Métricas</a>
    <h1>Métricas del uso del LLM</h1>
    <p class="admin-subtitle">Llamadas, tokens, costo y latencia por operación.</p>

    <div class="admin-filters admin-filters--single">
      <label>
        Desde
        <input id="llm-desde" type="date" value="${defaultFrom}" />
      </label>
    </div>

    <section id="llm-summary" class="admin-metrics admin-metrics--two" aria-label="Totales del periodo"></section>

    <div id="llm-table" class="admin-table-wrap"></div>
    <div id="llm-empty" class="admin-empty" hidden>
      <h2>Sin llamadas en el periodo</h2>
      <p>No hay registros del LLM para las fechas seleccionadas.</p>
    </div>
    <p class="admin-note">
      Las llamadas incluyen las fallidas y los reintentos. Importes en dólares con coma decimal.
    </p>`

  const fromInput = main.querySelector('#llm-desde')
  const summary = main.querySelector('#llm-summary')
  const table = main.querySelector('#llm-table')
  const empty = main.querySelector('#llm-empty')

  function render() {
    const data = getLlmMetrics(fromInput.value || defaultFrom)

    summary.innerHTML = `
      <div class="admin-metric-card">
        <h2>Llamadas</h2>
        <strong>${formatNumber(data.totals.llamadas)}</strong>
      </div>
      <div class="admin-metric-card">
        <h2>Costo acumulado</h2>
        <strong>${currency(data.totals.costo)}</strong>
      </div>`

    if (!data.rows.length) {
      table.hidden = true
      empty.hidden = false
      return
    }

    empty.hidden = true
    table.hidden = false
    table.innerHTML = `
      <table class="admin-table">
        <caption class="admin-sr-only">Métricas del uso del LLM por operación</caption>
        <thead>
          <tr>
            <th scope="col">Operación</th>
            <th scope="col">Llamadas</th>
            <th scope="col">Tokens</th>
            <th scope="col">Costo acumulado</th>
            <th scope="col">Latencia prom.</th>
          </tr>
        </thead>
        <tbody>
          ${data.rows
            .map(
              (row) => `
            <tr>
              <td data-label="Operación">${row.operacion}</td>
              <td data-label="Llamadas">${formatNumber(row.llamadas)}</td>
              <td data-label="Tokens">${formatNumber(row.tokens)}</td>
              <td data-label="Costo acumulado">${currency(row.costo)}</td>
              <td data-label="Latencia prom.">${seconds(row.latencia)}</td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>`
  }

  fromInput.addEventListener('change', render)
  render()
}
