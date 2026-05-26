'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { Metier } from '@/lib/calcul'
import prixData from '@/data/prix.json'

interface Step3Props {
  metier: Metier
  quantite: number
  onNext: (quantite: number) => void
  onBack: () => void
}

export function Step3Surface({ metier, quantite: initialQuantite, onNext, onBack }: Step3Props) {
  const [quantite, setQuantite] = useState(initialQuantite > 0 ? String(initialQuantite) : '')
  const metierData = prixData.metiers[metier as keyof typeof prixData.metiers]
  const unite = metierData.unite
  const nom = metierData.nom

  const numVal = parseFloat(quantite)
  const isValid = !isNaN(numVal) && numVal > 0

  const placeholder = unite === 'm²' ? 'Ex : 45' : 'Ex : 8'
  const label = unite === 'm²'
    ? `Surface en m² à peindre`
    : `Nombre de points (${nom.toLowerCase()})`

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy mb-2">Quelle quantité ?</h2>
      <p className="text-gray-500 mb-6">{label}</p>

      <div className="relative">
        <input
          type="number"
          min="1"
          value={quantite}
          onChange={(e) => setQuantite(e.target.value)}
          placeholder={placeholder}
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-navy transition-colors pr-16"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
          {unite}
        </span>
      </div>

      {quantite && !isValid && (
        <p className="text-red-500 text-sm mt-2">Veuillez entrer une valeur supérieure à 0.</p>
      )}

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          ← Précédent
        </Button>
        <Button onClick={() => onNext(numVal)} disabled={!isValid}>
          Suivant →
        </Button>
      </div>
    </div>
  )
}
