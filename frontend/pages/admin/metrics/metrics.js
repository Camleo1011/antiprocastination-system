import { canViewMetrics, getAppMetrics } from '../admin-store.js'
import { formatNumber, mountAdminLayout } from '../admin-ui.js'

const { main, level, base } = mountAdminLayout({ active: 'metrics' })

if (!canViewMetrics(level)) {
  main.innerHTML = `
    <div class="admin-denied" role="alert">
      <h2>Sección no disponible para tu nivel</h2>
      <p>Tu nivel de acceso no permite ver las métricas de la aplicación.</p>
      <a class="admin-button" href="${base}">Volver al panel</a>
    </div>`
} else {
  const metrics = getAppMetrics()
  main.innerHTML = `
    <h1>Métricas de la aplicación</h1>
    <p class="admin-subtitle">Datos acumulados de la plataforma.</p>
    <section class="admin-metrics admin-metrics--three" aria-label="Métricas de la aplicación">
      <div class="admin-metric-card">
        <h2>Usuarios registrados</h2>
        <strong>${formatNumber(metrics.usuarios)}</strong>
      </div>
      <div class="admin-metric-card">
        <h2>Metas creadas</h2>
        <strong>${formatNumber(metrics.metas)}</strong>
      </div>
      <div class="admin-metric-card">
        <h2>Evidencias evaluadas</h2>
        <strong>${formatNumber(metrics.evidencias)}</strong>
      </div>
    </section>`
}
