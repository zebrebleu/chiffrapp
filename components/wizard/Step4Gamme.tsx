'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { SelectCard } from '@/components/ui/SelectCard'
import type { Gamme, Metier } from '@/lib/calcul'
import prixData from '@/data/prix.json'

interface Step4Props {
  metier: Metier
  gamme: Gamme | ''
  onSubmit: (gamme: Gamme) => void
  onBack: () => void
}

export function Step4Gamme({ metier, gamme: initialGamme, onSubmit, onBack }: Step4Props) {
  const [selected, setSelected] = useState<Gamme | ''>(initialGamme)
  const metierData = prixData.metiers[metier as keyof typeof prixData.metiers]

  const gammes: { id: Gamme; icon: string }[] = [
    { id: 'eco', icon: '💚' },
    { id: 'standard', icon: '⭐' },
    { id: 'premium', icon: '✨' },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy mb-2">Quelle gamme ?</h2>
      <p className="text-gray-500 mb-6">Le niveau de prestation souhaité.</p>

      <div className="flex flex-col gap-3">
        {gammes.map(({ id, icon }) => {
          const g = metierData.gammes[id]
          return (
            <SelectCard
              key={id}
              icon={icon}
              label={g.label}
              description={`${g.description} — à partir de ${g.min} €/${metierData.unite}`}
              selected={selected === id}
              onClick={() => setSelected(id)}
            />
          )
        })}
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          ← Précédent
        </Button>
        <Button onClick={() => onSubmit(selected as Gamme)} disabled={!selected}>
          Calculer mon estimation →
        </Button>
      </div>
    </div>
  )
}
