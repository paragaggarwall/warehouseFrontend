import type { ReactNode } from 'react'

const TONES = {
  error: 'border-full bg-red-50 text-full',
  warning: 'border-amber-600 bg-amber-50 text-amber-900',
}

export function Alert({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <div role="alert" className={`rounded-md border-l-4 px-3 py-2 text-sm ${TONES[tone]}`}>
      {children}
    </div>
  )
}
