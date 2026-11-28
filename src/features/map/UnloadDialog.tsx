import { useState } from 'react'

import { readApiError, type ApiError } from '../../api/errors'
import type { Pallet } from '../../api/types'
import { useAppDispatch } from '../../app/hooks'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { Modal } from '../../components/Modal'
import { succeeded } from '../../components/noticesSlice'
import { useUnloadPalletMutation } from './mapApi'

interface Props {
  /** The pallet as it was when the user chose Unload. Its ID is what gets sent. */
  pallet: Pallet
  /** False once the latest map no longer shows this pallet. */
  stillThere: boolean
  onClose: () => void
}

export function UnloadDialog({ pallet, stillThere, onClose }: Props) {
  const dispatch = useAppDispatch()
  const [unloadPallet, { isLoading }] = useUnloadPalletMutation()
  const [failure, setFailure] = useState<ApiError | null>(null)

  async function handleConfirm() {
    setFailure(null)
    const result = await unloadPallet(pallet.id)
    if (result.error) {
      setFailure(readApiError(result.error))
      return
    }
    dispatch(succeeded(`Unloaded pallet ${pallet.pallet_number} from ${pallet.location}.`))
    onClose()
  }

  const gone = !stillThere && !isLoading

  return (
    <Modal title="Unload pallet" onClose={isLoading ? () => {} : onClose}>
      <div className="space-y-3">
        <p>
          Return pallet <strong>{pallet.pallet_number}</strong> ({pallet.item_name}) from{' '}
          <strong>{pallet.location}</strong> to A1? It will leave warehouse stock.
        </p>
        {failure && (
          <Alert tone="error">
            {failure.outcomeUnknown
              ? `${failure.message} The pallet may or may not have been unloaded. Check the map before trying again.`
              : `Pallet not unloaded. ${failure.message}`}
          </Alert>
        )}
        {gone && !failure && (
          <Alert tone="warning">This pallet is no longer in {pallet.location}.</Alert>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isLoading} data-autofocus>
            {gone ? 'Close' : 'Cancel'}
          </Button>
          <Button variant="danger" onClick={handleConfirm} disabled={isLoading || gone}>
            {isLoading ? 'Unloading…' : 'Unload pallet'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
