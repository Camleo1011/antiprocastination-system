import { canViewEvidences } from '../admin-store.js'
import { mountAdminLayout } from '../admin-ui.js'
import { mountEvidenceList } from './evidence-list.js'
import { listExampleEvidences } from './evidence-demo.js'

const { main, level } = mountAdminLayout({ active: 'evidences' })

if (canViewEvidences(level)) {
  const demo = new URLSearchParams(location.search).get('demo') === '1'
  mountEvidenceList(main, {
    demo,
    loadPage: demo ? listExampleEvidences : undefined,
    detailUrl: (id) =>
      `./detail/?id=${encodeURIComponent(id)}${demo ? '&demo=1' : ''}`,
  })
} else {
  main.innerHTML = `
    <h1>Evidencias</h1>
    <section class="admin-denied">
      <h2>Acceso restringido</h2>
      <p>Se requiere un nivel de administración para consultar evidencias.</p>
    </section>`
}
