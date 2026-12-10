const field = document.querySelector('.fs-field')
const cell = field.querySelector('.fs-cell')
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
}

field.addEventListener('pointerleave', resetField)
field.addEventListener('pointercancel', resetField)
followsPointer.addEventListener('change', resetField)
