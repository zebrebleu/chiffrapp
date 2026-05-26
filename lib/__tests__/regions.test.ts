import { describe, it, expect } from 'vitest'
import { isValidCodePostal, getRegionFromCodePostal } from '../regions'

describe('isValidCodePostal', () => {
  it('accepte un code postal à 5 chiffres', () => {
    expect(isValidCodePostal('75001')).toBe(true)
  })
  it('accepte un code postal commençant par 0', () => {
    expect(isValidCodePostal('01000')).toBe(true)
  })
  it('rejette un code postal trop court', () => {
    expect(isValidCodePostal('7500')).toBe(false)
  })
  it('rejette un code postal trop long', () => {
    expect(isValidCodePostal('750011')).toBe(false)
  })
  it('rejette un code postal avec lettres', () => {
    expect(isValidCodePostal('7500A')).toBe(false)
  })
  it('rejette une chaîne vide', () => {
    expect(isValidCodePostal('')).toBe(false)
  })
})

describe('getRegionFromCodePostal', () => {
  it('retourne Île-de-France pour 75001 (Paris)', () => {
    expect(getRegionFromCodePostal('75001')).toBe('Île-de-France')
  })
  it('retourne Île-de-France pour 92100 (Boulogne)', () => {
    expect(getRegionFromCodePostal('92100')).toBe('Île-de-France')
  })
  it('retourne Bretagne pour 29000 (Quimper)', () => {
    expect(getRegionFromCodePostal('29000')).toBe('Bretagne')
  })
  it("retourne Provence-Alpes-Côte d'Azur pour 13001 (Marseille)", () => {
    expect(getRegionFromCodePostal('13001')).toBe("Provence-Alpes-Côte d'Azur")
  })
  it('retourne Corse pour 20000 (Ajaccio)', () => {
    expect(getRegionFromCodePostal('20000')).toBe('Corse')
  })
  it('retourne null pour un département inconnu (99xxx)', () => {
    expect(getRegionFromCodePostal('99000')).toBeNull()
  })
  it('retourne null pour un code postal invalide', () => {
    expect(getRegionFromCodePostal('7500')).toBeNull()
  })
})
