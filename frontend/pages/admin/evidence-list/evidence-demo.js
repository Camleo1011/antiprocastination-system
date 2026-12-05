import { listPersistentErrors } from '../admin-store.js'

const verdicts = {
  Excelente: 'excelente',
  Incoherente: 'incoherente',
  Inválida: 'invalida',
}

function records() {
  return listPersistentErrors().flatMap((record) =>
    record.evidencias.map((evidence) => ({
      id: `${record.id}-${evidence.envio}`,
      usuario: record.usuario,
      submeta: record.submeta,
      intento: evidence.envio,
      archivo: evidence.archivo,
      dictamen: verdicts[evidence.dictamen] ?? null,
      estado: evidence.estado === 'Evaluada' ? 'evaluada' : 'error_persistente',
    })),
  )
}

export function listExampleEvidences({ filters, page, pageSize }) {
  const normalize = (value) => value.toLocaleLowerCase('es')
  const matches = records().filter(
    (record) =>
      (!filters.usuario ||
        normalize(record.usuario).includes(normalize(filters.usuario))) &&
      (!filters.dictamen ||
        (record.dictamen ?? 'sin_dictamen') === filters.dictamen) &&
      (!filters.estado || record.estado === filters.estado) &&
      !filters.desde &&
      !filters.hasta,
  )
  const start = (page - 1) * pageSize
  return {
    items: matches.slice(start, start + pageSize),
    total: matches.length,
  }
}

export function getExampleEvidence(id) {
  return records().find((record) => record.id === id)
}
