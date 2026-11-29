import type { FormEvent, ReactNode } from 'react'

import type { ApiError } from '../../api/errors'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { Modal } from '../../components/Modal'

interface Props {
  title: string
  submitLabel: string
  busy: boolean
  failure: ApiError | null
  danger?: boolean
  submitDisabled?: boolean
  onSubmit: () => void
  onClose: () => void
  children: ReactNode
}

/** The frame shared by the user dialogs: error message, fields and two buttons. */
export function FormDialog(props: Props) {
  const { busy, failure } = props

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    props.onSubmit()
  }

  return (
    // Closing is ignored while saving, so the result is never missed.
    <Modal title={props.title} onClose={busy ? () => {} : props.onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        {failure && (
          <Alert tone="error">
            {failure.outcomeUnknown
              ? `${failure.message} The change may or may not have been saved. Check the list before trying again.`
              : failure.message}
          </Alert>
        )}
        {props.children}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={props.onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant={props.danger ? 'danger' : 'primary'}
            disabled={busy || props.submitDisabled}
          >
            {busy ? 'Saving…' : props.submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
