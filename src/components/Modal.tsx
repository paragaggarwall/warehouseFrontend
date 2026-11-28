import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import type { ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
}

/** A sheet from the bottom on phones, a centred dialog on wider screens. */
export function Modal({ title, onClose, children }: Props) {
  return (
    <Dialog open onClose={onClose} className="fixed inset-0 z-10">
      <DialogBackdrop className="fixed inset-0 bg-ink/60" />
      <div className="fixed inset-0 flex items-end justify-center sm:items-center sm:p-4">
        <DialogPanel className="max-h-[92dvh] w-full overflow-y-auto rounded-t-xl bg-white p-5 sm:max-w-md sm:rounded-lg">
          <DialogTitle className="mb-4 font-sign text-2xl font-bold">{title}</DialogTitle>
          {children}
        </DialogPanel>
      </div>
    </Dialog>
  )
}
