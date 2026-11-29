import { useId, type ReactNode } from 'react'

/** A white block with a heading, announced by that heading. */
export function Panel({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId()
  return (
    <section
      aria-labelledby={headingId}
      className="space-y-3 rounded-lg border border-line bg-white p-4"
    >
      <h2 id={headingId} className="font-sign text-xl font-bold">
        {title}
      </h2>
      {children}
    </section>
  )
}
