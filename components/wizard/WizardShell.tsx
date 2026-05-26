'use client'

import { ProgressBar } from '@/components/ui/ProgressBar'

const STEP_LABELS = ['Localisation', 'Type travaux', 'Quantité', 'Gamme']

interface WizardShellProps {
  currentStep: number
  children: React.ReactNode
}

export function WizardShell({ currentStep, children }: WizardShellProps) {
  return (
    <div className="min-h-screen bg-brand-bg py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Logo */}
        <div className="text-center mb-6">
          <span className="text-xl font-bold text-navy">
            Chiffr<span className="text-brand-orange">app</span>
          </span>
        </div>

        {/* Progress */}
        <ProgressBar
          currentStep={currentStep}
          totalSteps={4}
          labels={STEP_LABELS}
        />

        {/* Step content */}
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
          {children}
        </div>
      </div>
    </div>
  )
}
