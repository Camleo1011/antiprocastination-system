import { openDialog } from '../admin/admin-dialog.js'
import { deleteGoal, getGoal } from './goal-store.js'

export function confirmGoalDeletion(id) {
  let record
  try {
    record = getGoal(id)
  } catch {
    return 'No se pudo consultar la meta en el almacenamiento del navegador.'
  }
  if (!record) return 'La meta ya no existe.'

  const dialog = openDialog({
    title: '¿Eliminar la meta?',
    description: 'Se borrará de forma permanente.',
    body: `
      <ul class="goal-delete-contents">
        <li data-subgoal-count></li>
        <li>Sus evidencias, evaluaciones y archivos asociados</li>
      </ul>
      <p>Tu puntaje acumulado se conserva.</p>
      <label class="end-of-day goal-delete-check">
        <input type="checkbox" name="confirmar" value="true" />
        Entiendo que no se puede deshacer
      </label>`,
    confirmLabel: 'Eliminar meta',
    danger: true,
    onConfirm(data) {
      try {
        const result = deleteGoal(id, { confirmar: data.confirmar === 'true' })
        if (result.error) return { error: result.error }
        location.replace('./?resultado=eliminada')
      } catch {
        return { error: 'No se pudo eliminar la meta. Vuelve a intentar.' }
      }
    },
  })

  dialog.classList.add('goal-delete-dialog')
  dialog.querySelector('h2').textContent =
    `¿Eliminar la meta «${record.meta.nombre}»?`
  const count = record.submetas.length
  dialog.querySelector('[data-subgoal-count]').textContent =
    count === 1 ? 'Su submeta' : `Sus ${count} submetas`
  const checkbox = dialog.querySelector('[name="confirmar"]')
  const confirm = dialog.querySelector('[type="submit"]')
  confirm.disabled = true
  checkbox.addEventListener('change', () => {
    confirm.disabled = !checkbox.checked
  })
}
