const home = document.querySelector('.fs-home')
const toggle = document.querySelector('.fs-theme')
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
const themeKey = 'focusstrike-landing-theme'

// La preferencia manual es local a la landing; sin ella se sigue el sistema.
function currentTheme() {
  return home.dataset.theme || (systemTheme.matches ? 'dark' : 'light')
}
function updateThemeButton() {
  const label =
    currentTheme() === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'
  toggle.setAttribute('aria-label', label)
  toggle.title = label
}
try {
  const saved = localStorage.getItem(themeKey)
  if (saved === 'light' || saved === 'dark') home.dataset.theme = saved
} catch {
  // El selector sigue funcionando si el almacenamiento está bloqueado.
}
updateThemeButton()
toggle.hidden = false
toggle.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark'
  home.dataset.theme = next
  try {
    localStorage.setItem(themeKey, next)
  } catch {
    /* Sin persistencia. */
  }
  updateThemeButton()
})
systemTheme.addEventListener('change', updateThemeButton)

const field = document.querySelector('.fs-field')
const cell = field.querySelector('.fs-cell')
const coordinates = field.querySelector('.fs-coordinates')
const followsPointer = window.matchMedia(
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
)
let frame = 0
let point = null

// Solo se actualiza una vez por frame y se ajusta a las celdas de CSS.
function paint() {
  frame = 0
  if (!point || !followsPointer.matches) return
  const rect = field.getBoundingClientRect()
  const size =
    parseFloat(getComputedStyle(field).getPropertyValue('--fs-cell')) || 32
  const x = Math.max(
    0,
    Math.min(field.clientWidth - 1, point.x - rect.left - field.clientLeft),
  )
  const y = Math.max(
    0,
    Math.min(field.clientHeight - 1, point.y - rect.top - field.clientTop),
  )
  const col = Math.floor(x / size)
  const row = Math.floor(y / size)
  field.style.setProperty('--x', `${x}px`)
  field.style.setProperty('--y', `${y}px`)
  cell.style.transform = `translate(${col * size}px, ${row * size}px)`
  coordinates.textContent = `X: ${String(col).padStart(2, '0')} / Y: ${String(row).padStart(2, '0')}`
}
field.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || !followsPointer.matches) return
  point = { x: event.clientX, y: event.clientY }
  if (!frame) frame = requestAnimationFrame(paint)
})
function resetField() {
  point = null
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  field.style.removeProperty('--x')
  field.style.removeProperty('--y')
  cell.style.removeProperty('transform')
  coordinates.textContent = 'X: 02 / Y: 02'
}

field.addEventListener('pointerleave', resetField)
field.addEventListener('pointercancel', resetField)
followsPointer.addEventListener('change', resetField)
