import { Button as HeadlessButton, type ButtonProps } from '@headlessui/react'

const VARIANTS = {
  primary: 'bg-ink text-white hover:bg-ink/85',
  secondary: 'border border-line bg-white text-ink hover:bg-floor',
  danger: 'bg-full text-white hover:bg-full/85',
  onDark: 'border border-white/40 text-white hover:bg-white/10',
}

type Props = Omit<ButtonProps, 'className'> & {
  variant?: keyof typeof VARIANTS
  className?: string
}

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: Props) {
  return (
    <HeadlessButton
      type={type}
      className={`min-h-11 shrink-0 rounded-md px-4 font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
