import { canViewEvidences } from '../admin-store.js'
import { mountAdminLayout } from '../admin-ui.js'
import { mountEvidenceList } from './evidence-list.js'

const { main, level } = mountAdminLayout({ active: 'evidences' })

if (canViewEvidences(level)) {
  mountEvidenceList(main)
} else {
  main.innerHTML = `
    <h1>Evidencias</h1>
    <section class="admin-denied">
      <h2>Acceso restringido</h2>
      <p>Se requiere un nivel de administración para consultar evidencias.</p>
    </section>`
}
