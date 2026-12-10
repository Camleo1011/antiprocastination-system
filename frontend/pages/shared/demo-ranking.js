import { listGoals } from '../metas/goal-store.js'

export function demoRanking() {
  const ownScore = listGoals().reduce(
    (score, { submetas }) =>
      score + submetas.reduce((sum, task) => sum + (task.puntaje_obtenido ?? 0), 0),
    1140,
  )
  const sample = [
    ['Camila Ortiz', 3420],
    ['Daniel Rojas', 2980],
    ['Elena Mora', 2980],
    ['Felipe Arias', 2710],
    ['Gabriela León', 2455],
    ['Lucía Paz', 2190],
    ['Lina Silva', 2120],
    ['Julián Pinto', 1990],
    ['Carlos Peña', 1720],
    ['Mariana Franco', 1410],
    ['Hugo Salas', 1310],
    ['Ana Gómez', ownScore, true],
    ['Iván Peña', 1205],
    ['Erika Rivera', 1100],
    ['Luis Torres', 1090],
    ['Sara Vera', 980],
    ['Andrés Gil', 970],
    ['Laura Ocampo', 810],
  ]
  sample.sort((first, second) => second[1] - first[1])
  let position = 0
  return sample.map(([name, score, own], index) => {
    if (sample[index - 1]?.[1] !== score) position = index + 1
    return { name, score, own, position }
  })
}
