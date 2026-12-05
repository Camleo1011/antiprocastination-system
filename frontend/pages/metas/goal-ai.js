// Punto de integración con PAN-028 y las operaciones de IA. La rama no
// dispone de consentimiento registrado ni de un contrato HTTP publicado.
export const goalAi = {
  hasConsent() {
    return false
  },
  async requestConsent() {
    return this.hasConsent()
  },
  async recommend() {
    throw new Error('Las recomendaciones de IA no están disponibles.')
  },
  async breakdown() {
    throw new Error('El desglose por IA no está disponible.')
  },
}
