export const demoPreviewTime = new Date('2026-11-02T10:48:00')

function localTime(hour, date) {
  const [year, monthNumber, day] = date.split('-').map(Number)
  return new Date(year, monthNumber - 1, day, hour).toISOString()
}

export function demoGoals(now = new Date()) {
  const today = now.toLocaleDateString('sv-SE')
  const dayStart = new Date(`${today}T00:00:00`).getTime()
  const runningStart = new Date(
    Math.max(dayStart, now.getTime() - 108 * 60000),
  ).toISOString()

  const entries = [
    {
      id: 910001,
      nombre: 'Aprender inglés',
      categoria: 'idiomas',
      horas: 1,
      inicio: '07:00',
      fin: '08:00',
      submeta: 'Repasar vocabulario',
      estado: 'finalizada',
      puntaje: 100,
      inicioReal: localTime(7, today),
      finReal: localTime(8, today),
      evidencia: false,
    },
    {
      id: 910002,
      nombre: 'Aprender cálculo',
      categoria: 'estudio',
      horas: 2,
      inicio: '09:00',
      fin: '11:00',
      submeta: 'Estudiar capítulo 3',
      estado: 'en_curso',
      puntaje: null,
      inicioReal: runningStart,
      finReal: null,
      evidencia: true,
    },
    {
      id: 910003,
      nombre: 'Leer 2 libros',
      categoria: 'lectura',
      horas: 1,
      inicio: '14:00',
      fin: '15:00',
      submeta: 'Leer capítulo 2',
      estado: 'pendiente',
      puntaje: null,
      inicioReal: null,
      finReal: null,
      evidencia: false,
    },
    {
      id: 910004,
      nombre: 'Caminar a diario',
      categoria: 'deporte',
      horas: 1,
      inicio: '18:00',
      fin: '19:00',
      submeta: 'Caminar 1 h',
      estado: 'pendiente',
      puntaje: null,
      inicioReal: null,
      finReal: null,
      evidencia: false,
    },
  ]

  return entries.map((entry) => {
    const meta = {
      id_meta: entry.id,
      nombre: entry.nombre,
      categoria: entry.categoria,
      descripcion: null,
      tiempo_total: entry.horas,
      tipo: 'un_dia',
      dias_destinados: 1,
      fecha_inicio: today,
      fecha_fin: today,
      horario_inicio: entry.inicio,
      horario_fin: entry.fin,
      modo_inicio: 'manual',
      modo_planificacion: 'fechas_usuario',
      modo_desglose: null,
      requiere_evidencia: entry.evidencia,
      estado: 'pendiente',
      fecha_creacion: now.toISOString(),
    }
    const submeta = {
      id_submeta: entry.id + 100,
      id_meta: entry.id,
      nombre: entry.submeta,
      fecha_programada: today,
      horario_inicio: entry.inicio,
      horario_fin: entry.fin,
      hora_inicio_real: entry.inicioReal,
      hora_fin_real: entry.finReal,
      estado: entry.estado,
      puntaje_obtenido: entry.puntaje,
    }
    return { meta, submetas: [submeta], demo: true }
  })
}
