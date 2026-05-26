import prixData from '@/data/prix.json'

export type Gamme = 'eco' | 'standard' | 'premium'
export type Metier = 'peinture' | 'plomberie' | 'electricite'

export interface PrixBase {
  min: number
  moyen: number
  max: number
}

export interface ResultatEstimation {
  min: number
  moyen: number
  max: number
  prixBase: PrixBase
  coefRegional: number
  coefInflation: number
  region: string
  metier: Metier
  unite: string
  nomMetier: string
}

export function calculerEstimation(
  metier: Metier,
  quantite: number,
  gamme: Gamme,
  region: string
): ResultatEstimation {
  const metierData = prixData.metiers[metier as keyof typeof prixData.metiers]
  const gammeData = metierData.gammes[gamme as keyof typeof metierData.gammes]
  const coefsRegionaux = prixData.coefsRegionaux as Record<string, number>
  const coefRegional = coefsRegionaux[region] ?? 1.0
  const coefInflation = prixData.metadata.coefInflation

  const calc = (val: number) =>
    Math.round(val * quantite * coefRegional * coefInflation)

  return {
    min: calc(gammeData.min),
    moyen: calc(gammeData.moyen),
    max: calc(gammeData.max),
    prixBase: {
      min: gammeData.min,
      moyen: gammeData.moyen,
      max: gammeData.max,
    },
    coefRegional,
    coefInflation,
    region,
    metier,
    unite: metierData.unite,
    nomMetier: metierData.nom,
  }
}
