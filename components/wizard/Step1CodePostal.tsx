'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { isValidCodePostal, getRegionFromCodePostal } from '@/lib/regions'

interface Step1Props {
  codePostal: string
  region: string
  onNext: (codePostal: string, region: string) => void
}

export function Step1CodePostal({ codePostal: initialCP, region: initialRegion, onNext }: Step1Props) {
  const [cp, setCp] = useState(initialCP)
  const [region, setRegion] = useState(initialRegion)
  const [error, setError] = useState('')

  function handleChange(value: string) {
    const clean = value.replace(/\D/g, '').slice(0, 5)
    setCp(clean)
    setError('')

    if (clean.length === 5) {
      if (!isValidCodePostal(clean)) {
        setError('Code postal invalide.')
        setRegion('')
        return
      }
      const found = getRegionFromCodePostal(clean)
      if (!found) {
        setError('Département non reconnu. Vérifiez votre code postal.')
        setRegion('')
      } else {
        setRegion(found)
        setError('')
      }
    } else {
      setRegion('')
    }
  }

  const canProceed = isValidCodePostal(cp) && !!region

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy mb-2">Où se situent vos travaux ?</h2>
      <p className="text-gray-500 mb-6">Votre région influence les prix locaux.</p>

      <label className="block mb-2 font-medium text-navy" htmlFor="cp">
        Code postal
      </label>
      <input
        id="cp"
        type="text"
        inputMode="numeric"
        value={cp}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Ex : 75001"
        className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-navy transition-colors"
        maxLength={5}
      />

      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

      {region && !error && (
        <div className="mt-3 flex items-center gap-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <span>📍</span>
          <span>Région détectée : <strong>{region}</strong></span>
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <Button onClick={() => onNext(cp, region)} disabled={!canProceed}>
          Suivant →
        </Button>
      </div>
    </div>
  )
}
