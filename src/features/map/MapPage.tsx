import { useState } from 'react'
import { useOutletContext } from 'react-router'

import { readApiError } from '../../api/errors'
import type { Pallet, User } from '../../api/types'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { canOperateStock } from '../auth/permissions'
import { FloorGrid, Legend } from './FloorGrid'
import { LoadDialog } from './LoadDialog'
import { LocationDialog } from './LocationDialog'
import { useGetMapQuery } from './mapApi'
import { UnloadDialog } from './UnloadDialog'

// Other people's changes must appear within five seconds.
const POLL_MS = 10000

type OpenDialog =
  | { type: 'location'; code: string }
  | { type: 'load'; destination: string }
  | { type: 'unload'; pallet: Pallet }
  | null

export function MapPage() {
  const user = useOutletContext<User>()
  const [dialog, setDialog] = useState<OpenDialog>(null)
  const { data: map, error, fulfilledTimeStamp, refetch } = useGetMapQuery(undefined, {
    pollingInterval: POLL_MS,
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  })

  if (!map) {
    if (!error) return <p role="status">Loading the map…</p>
    return (
      <div className="space-y-3">
        <Alert tone="error">Could not load the map. {readApiError(error).message}</Alert>
        <Button onClick={refetch}>Try again</Button>
      </div>
    )
  }

  const operator = canOperateStock(user.role)
  const occupied = map.locations.filter((location) => location.pallet).length
  const free = map.locations.length - occupied
  const close = () => setDialog(null)

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-sign text-3xl font-bold">Warehouse map</h1>
          <p className="text-muted" data-testid="occupancy-summary">
            {occupied} occupied, {free} free
          </p>
        </div>
        {operator && (
          <Button onClick={() => setDialog({ type: 'load', destination: '' })} disabled={!free}>
            {free ? 'Load pallet' : 'Warehouse full'}
          </Button>
        )}
      </div>

      {error && (
        <Alert tone="warning">
          Cannot refresh the map. Showing it as of{' '}
          {new Date(fulfilledTimeStamp ?? 0).toLocaleTimeString()}. Retrying.
        </Alert>
      )}

      <FloorGrid map={map} onSelect={(code) => setDialog({ type: 'location', code })} />
      <Legend />

      {dialog?.type === 'location' && (
        <LocationDialog
          location={map.locations.find((location) => location.code === dialog.code)!}
          canOperate={operator}
          onLoad={(destination) => setDialog({ type: 'load', destination })}
          onUnload={(pallet) => setDialog({ type: 'unload', pallet })}
          onClose={close}
        />
      )}
      {operator && dialog?.type === 'load' && (
        <LoadDialog initialLocation={dialog.destination} locations={map.locations} onClose={close} />
      )}
      {operator && dialog?.type === 'unload' && (
        <UnloadDialog
          pallet={dialog.pallet}
          stillThere={map.locations.some((location) => location.pallet?.id === dialog.pallet.id)}
          onClose={close}
        />
      )}
    </div>
  )
}
