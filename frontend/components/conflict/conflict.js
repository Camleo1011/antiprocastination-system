import './conflict.css'

export const planConflict = 'META_CON_SUBMETAS_INICIADAS'

export function showConflict(
  container,
  { code, message, actions, examples = false },
) {
  const notice = document.createElement('section')
  notice.className = 'conflict-notice'
  const heading = document.createElement('h2')
  heading.tabIndex = -1
  heading.textContent = 'No se pudo completar la acción'
  const description = document.createElement('p')
  description.textContent = message
  const reference = document.createElement('p')
  reference.className = 'conflict-reference'
  reference.textContent = `409 ${code}`
  const links = document.createElement('div')
  links.className = 'conflict-links'
  for (const { href, label } of actions) {
    const link = document.createElement('a')
    link.href = href
    link.textContent = label
    links.append(link)
  }
  notice.append(heading, description, reference, links)
  container.replaceChildren(notice)
  if (examples) {
    const catalogue = document.createElement('div')
    catalogue.className = 'conflict-catalogue'
    catalogue.innerHTML = `
      <h2>Otros conflictos frecuentes</h2>
      <table>
        <thead><tr><th scope="col">Código</th><th scope="col">Qué pasó</th><th scope="col">Salida</th></tr></thead>
        <tbody>
          <tr><th scope="row">INICIO_FUERA_DE_FECHA</th><td>Aún no llega la fecha programada.</td><td>Ver agenda</td></tr>
          <tr><th scope="row">EVIDENCIA_FUERA_DE_PLAZO</th><td>Terminó el periodo de gracia.</td><td>Ver resultado</td></tr>
          <tr><th scope="row">EVIDENCIA_MAXIMO_ENVIOS</th><td>Ya usaste tus dos envíos.</td><td>Ver evaluación</td></tr>
        </tbody>
      </table>`
    container.append(catalogue)
  }
  heading.focus()
}
