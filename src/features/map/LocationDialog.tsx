import type { Pallet, StorageLocation } from '../../api/types'
import { Button } from '../../components/Button'
import { formatDateTime } from '../../components/format'
import { Modal } from '../../components/Modal'

interface Props {
  /** Taken from the latest map, so the dialog stays current while open. */
  location: StorageLocation
  canOperate: boolean
  onLoad: (code: string) => void
  onUnload: (pallet: Pallet) => void
  onClose: () => void
}

export function LocationDialog({ location, canOperate, onLoad, onUnload, onClose }: Props) {
  const { code, pallet } = location

  return (
    <Modal title={`Location ${code}`} onClose={onClose}>
      {pallet ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          {[
            ['Pallet number', pallet.pallet_number],
            ['Barcode', pallet.barcode],
            ['Item', pallet.item_name],
            ['Quantity', pallet.quantity.toLocaleString()],
            ['Loaded', formatDateTime(pallet.loaded_at)],
            ['Loaded by', pallet.loaded_by],
          ].map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className="min-w-0 font-semibold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>This location is free.</p>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        {canOperate &&
          (pallet ? (
            <Button variant="danger" onClick={() => onUnload(pallet)}>
              Unload
            </Button>
          ) : (
            <Button onClick={() => onLoad(code)}>Load pallet here</Button>
          ))}
      </div>
    </Modal>
  )
}
