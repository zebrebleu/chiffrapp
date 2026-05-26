interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  children,
  className = '',
  ...props
}: ButtonProps) {
  const base =
    'px-6 py-3 rounded-xl font-semibold text-sm transition-all min-h-[44px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed'
  const variants = {
    primary:
      'bg-brand-orange text-white hover:bg-orange-600 active:bg-orange-700',
    secondary:
      'border-2 border-navy text-navy hover:bg-navy hover:text-white',
    ghost: 'text-navy hover:underline',
  }
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
