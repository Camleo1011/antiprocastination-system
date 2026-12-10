function localTime(hour, date) {
  const [year, monthNumber, day] = date.split('-').map(Number)
  return new Date(year, monthNumber - 1, day, hour).toISOString()
}

export function demoGoals(now = new Date()) {
  const today = now.toLocaleDateString('sv-SE')
  const runningStart = new Date(now.getTime() - 108 * 60_000).toISOString()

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
      evidencia: true,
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
    const dates = [today]
    if (entry.categoria === 'lectura') {
      for (const offset of [1, 2]) {
        const day = new Date(now)
        day.setDate(day.getDate() + offset)
        dates.push(day.toLocaleDateString('sv-SE'))
      }
    }
    const meta = {
      id_meta: entry.id,
      nombre: entry.nombre,
      categoria: entry.categoria,
      descripcion: null,
      tiempo_total: entry.horas * dates.length,
      tipo: dates.length === 1 ? 'un_dia' : 'multidia',
      dias_destinados: dates.length,
      fecha_inicio: today,
      fecha_fin: dates.at(-1),
      horario_inicio: entry.inicio,
      horario_fin: entry.fin,
      modo_inicio: 'manual',
      modo_planificacion: 'fechas_usuario',
      modo_desglose: dates.length > 1 ? 'manual' : null,
      requiere_evidencia: entry.evidencia,
      estado: entry.estado,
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
      ...(entry.puntaje === 100 ? {
        evidencias_demo: [{
          id: 'example-vocabulary',
          attempt: 1,
          fileName: 'vocabulario.txt',
          receivedAt: entry.finReal,
          window: 'initial',
          status: 'evaluated',
          verdict: 'excellent',
          justification: 'Ejemplo de una actividad de vocabulario completada.',
        }],
      } : {}),
    }
    const laterReading = dates.slice(1).map((day, index) => ({
      ...submeta,
      id_submeta: entry.id + 200 + index,
      nombre: `Leer capítulo ${index + 3}`,
      fecha_programada: day,
    }))
    return { meta, submetas: [submeta, ...laterReading], demo: true }
  })
}
