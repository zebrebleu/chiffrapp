'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { SelectCard } from '@/components/ui/SelectCard'
import type { Metier } from '@/lib/calcul'

const METIERS: { id: Metier; icon: string; label: string; description: string }[] = [
  {
    id: 'peinture',
    icon: '🖌️',
    label: 'Peinture intérieure',
    description: 'Murs, plafonds, préparation des surfaces',
  },
  {
    id: 'plomberie',
    icon: '🔧',
    label: 'Plomberie sanitaire',
    description: 'Lavabo, évier, WC, douche, baignoire',
  },
  {
    id: 'electricite',
    icon: '⚡',
    label: 'Électricité',
    description: 'Prises, interrupteurs, luminaires, tableau',
  },
]

interface Step2Props {
  metier: Metier | ''
  onNext: (metier: Metier) => void
  onBack: () => void
}

export function Step2TypeTravaux({ metier: initialMetier, onNext, onBack }: Step2Props) {
  const [selected, setSelected] = useState<Metier | ''>(initialMetier)

  return (
    <div>
      <h2 className="text-2xl font-bold text-navy mb-2">Quel type de travaux ?</h2>
      <p className="text-gray-500 mb-6">Sélectionnez le corps de métier principal.</p>

      <div className="flex flex-col gap-3">
        {METIERS.map((m) => (
          <SelectCard
            key={m.id}
            icon={m.icon}
            label={m.label}
            description={m.description}
            selected={selected === m.id}
            onClick={() => setSelected(m.id)}
          />
        ))}
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          ← Précédent
        </Button>
        <Button onClick={() => onNext(selected as Metier)} disabled={!selected}>
          Suivant →
        </Button>
      </div>
    </div>
  )
}
