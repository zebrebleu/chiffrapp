interface SelectCardProps {
  label: string
  description?: string
  icon?: string
  selected: boolean
  onClick: () => void
}

export function SelectCard({
  label,
  description,
  icon,
  selected,
  onClick,
}: SelectCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all min-h-[44px] ${
        selected
          ? 'border-brand-orange bg-orange-50 shadow-md'
          : 'border-gray-200 bg-white hover:border-navy hover:shadow-sm'
      }`}
    >
      {icon && <span className="text-2xl mb-2 block">{icon}</span>}
      <span className="font-semibold text-navy block">{label}</span>
      {description && (
        <span className="text-sm text-gray-500 mt-1 block">{description}</span>
      )}
    </button>
  )
}
