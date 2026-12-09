import {
  getAiConsent,
  showAiConsent,
} from '../../components/ai-consent/ai-consent.js'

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
    throw new Error('Las recomendaciones de IA no están disponibles.')
  },
  async breakdown() {
    throw new Error('El desglose por IA no está disponible.')
  },
}
