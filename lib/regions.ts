import prixData from '@/data/prix.json'

export function isValidCodePostal(cp: string): boolean {
  return /^\d{5}$/.test(cp)
}

export function getRegionFromCodePostal(codePostal: string): string | null {
  if (!isValidCodePostal(codePostal)) return null

  const dept = codePostal.startsWith('20') ? '20' : codePostal.slice(0, 2)
  const depts = prixData.departements as Record<string, string>
  return depts[dept] ?? null
}
