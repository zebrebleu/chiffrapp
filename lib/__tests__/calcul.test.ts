import { describe, it, expect } from 'vitest'
import { calculerEstimation } from '../calcul'

describe('calculerEstimation', () => {
  it('calcule le prix moyen peinture standard en Île-de-France sur 50m²', () => {
    // prix_base_moyen = 35 €/m²
    // × 50 m² = 1750
    // × coef IDF = 1.25 → 2187.5
    // × coef inflation = 1.08 → 2362.5 → arrondi 2363
    const result = calculerEstimation('peinture', 50, 'standard', 'Île-de-France')
    expect(result.moyen).toBe(2363)
  })

  it('retourne min < moyen < max', () => {
    const result = calculerEstimation('peinture', 20, 'eco', 'Bretagne')
    expect(result.min).toBeLessThan(result.moyen)
    expect(result.moyen).toBeLessThan(result.max)
  })

  it('inclut les métadonnées de calcul', () => {
    const result = calculerEstimation('electricite', 10, 'premium', 'Normandie')
    expect(result.coefRegional).toBe(0.90)
    expect(result.coefInflation).toBe(1.08)
    expect(result.region).toBe('Normandie')
    expect(result.unite).toBe('point')
  })

  it('utilise coef 1.0 pour une région inconnue', () => {
    const result = calculerEstimation('peinture', 10, 'standard', 'Région inconnue')
    // 35 × 10 × 1.0 × 1.08 = 378
    expect(result.moyen).toBe(378)
    expect(result.coefRegional).toBe(1.0)
  })

  it('calcule correctement pour plomberie éco en Hauts-de-France, 3 points', () => {
    // prix_base_moyen = 320 €/point
    // × 3 = 960
    // × 0.88 = 844.8
    // × 1.08 = 912.384 → arrondi 912
    const result = calculerEstimation('plomberie', 3, 'eco', 'Hauts-de-France')
    expect(result.moyen).toBe(912)
  })
})
