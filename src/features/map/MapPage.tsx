import { useState } from 'react'
import { useOutletContext } from 'react-router'

import type { Pallet, User } from '../../api/types'
import { Button } from '../../components/Button'
import { NotLoaded, StaleWarning } from '../../components/QueryStatus'
import { canOperateStock } from '../auth/permissions'
import { FloorGrid, Legend } from './FloorGrid'
import { LoadDialog } from './LoadDialog'
import { LocationDialog } from './LocationDialog'
import { useGetMapQuery } from './mapApi'
import { UnloadDialog } from './UnloadDialog'

// Other people's changes must appear within five seconds.
const POLL_MS = 3000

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

  if (!map) return <NotLoaded what="the map" error={error} onRetry={refetch} />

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

      {error && <StaleWarning what="the map" since={fulfilledTimeStamp} />}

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
