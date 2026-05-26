interface ProgressBarProps {
  currentStep: number
  totalSteps: number
  labels: string[]
}

export function ProgressBar({ currentStep, totalSteps, labels }: ProgressBarProps) {
  const percent = (currentStep / totalSteps) * 100

  return (
    <div className="mb-8">
      <div className="flex justify-between mb-2">
        {labels.slice(0, totalSteps).map((label, i) => (
          <span
            key={i}
            className={`text-xs font-medium ${
              i + 1 <= currentStep ? 'text-navy' : 'text-gray-400'
            }`}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-2 bg-brand-orange rounded-full transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs text-gray-500 mt-1">
        Étape {currentStep} sur {totalSteps}
      </p>
    </div>
  )
}
