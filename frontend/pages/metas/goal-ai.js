import {
  getAiConsent,
  showAiConsent,
} from '../../components/ai-consent/ai-consent.js'
import { isDemo } from '../shared/demo-mode.js'
import { planWorkDates } from './goal-store.js'

// El consentimiento se puede probar en el navegador. Las peticiones de IA requieren un contrato HTTP.
export const goalAi = {
  hasConsent() {
    return Boolean(getAiConsent())
  },
  async requestConsent() {
    return this.hasConsent() || showAiConsent()
  },
  reviewConsent: showAiConsent,
  async recommend() {
    if (isDemo()) {
      return [
        'Reparte el esfuerzo entre más fechas para reducir las horas por día.',
        'Deja espacio entre jornadas para descansar y revisar tu avance.',
      ]
    }
    throw new Error('Las recomendaciones de IA no están disponibles.')
  },
  async breakdown({ data, dates }) {
    if (isDemo()) {
      const { error, slots } = planWorkDates(data, dates)
      if (error) throw new Error(error)
      return slots.map((slot, index) => ({
        ...slot,
        nombre: `Sesión ${index + 1}: ${Array.from(data.nombre.trim()).slice(0, 130).join('')}`,
        descripcion: 'Completa el bloque previsto y registra tu avance.',
      }))
    }
    throw new Error('El desglose por IA no está disponible.')
  },
}
