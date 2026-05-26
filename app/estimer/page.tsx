'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { WizardShell } from '@/components/wizard/WizardShell'
import { Step1CodePostal } from '@/components/wizard/Step1CodePostal'
import { Step2TypeTravaux } from '@/components/wizard/Step2TypeTravaux'
import { Step3Surface } from '@/components/wizard/Step3Surface'
import { Step4Gamme } from '@/components/wizard/Step4Gamme'
import type { Metier, Gamme } from '@/lib/calcul'

interface WizardState {
  codePostal: string
  region: string
  metier: Metier | ''
  quantite: number
  gamme: Gamme | ''
}

const INITIAL_STATE: WizardState = {
  codePostal: '',
  region: '',
  metier: '',
  quantite: 0,
  gamme: '',
}

export default function EstimerPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [state, setState] = useState<WizardState>(INITIAL_STATE)

  function handleStep1(codePostal: string, region: string) {
    setState((s) => ({ ...s, codePostal, region }))
    setStep(2)
  }

  function handleStep2(metier: Metier) {
    setState((s) => ({ ...s, metier, quantite: 0, gamme: '' }))
    setStep(3)
  }

  function handleStep3(quantite: number) {
    setState((s) => ({ ...s, quantite }))
    setStep(4)
  }

  function handleStep4(gamme: Gamme) {
    const params = new URLSearchParams({
      metier: state.metier as string,
      quantite: String(state.quantite),
      gamme,
      region: state.region,
    })
    router.push(`/resultat?${params.toString()}`)
  }

  return (
    <WizardShell currentStep={step}>
      {step === 1 && (
        <Step1CodePostal
          codePostal={state.codePostal}
          region={state.region}
          onNext={handleStep1}
        />
      )}
      {step === 2 && (
        <Step2TypeTravaux
          metier={state.metier}
          onNext={handleStep2}
          onBack={() => setStep(1)}
        />
      )}
      {step === 3 && state.metier && (
        <Step3Surface
          metier={state.metier}
          quantite={state.quantite}
          onNext={handleStep3}
          onBack={() => setStep(2)}
        />
      )}
      {step === 4 && state.metier && (
        <Step4Gamme
          metier={state.metier}
          gamme={state.gamme}
          onSubmit={handleStep4}
          onBack={() => setStep(3)}
        />
      )}
    </WizardShell>
  )
}
