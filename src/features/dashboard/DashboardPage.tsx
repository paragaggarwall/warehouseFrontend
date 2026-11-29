import type { Dashboard, Movement, Pallet } from '../../api/types'
import { DataTable, type Column } from '../../components/DataTable'
import { formatDateTime } from '../../components/format'
import { Panel } from '../../components/Panel'
import { NotLoaded, StaleWarning } from '../../components/QueryStatus'
import { useGetDashboardQuery } from './dashboardApi'
import { OccupancyChart } from './OccupancyChart'

const palletColumns: Column<Pallet>[] = [
  { header: 'Location', cell: (pallet) => <strong>{pallet.location}</strong> },
  { header: 'Pallet', cell: (pallet) => pallet.pallet_number },
  { header: 'Barcode', cell: (pallet) => pallet.barcode },
  { header: 'Item', cell: (pallet) => pallet.item_name },
  { header: 'Quantity', cell: (pallet) => pallet.quantity.toLocaleString() },
  { header: 'Loaded', cell: (pallet) => formatDateTime(pallet.loaded_at) },
  { header: 'Loaded by', cell: (pallet) => pallet.loaded_by },
]

function StatTiles({ current }: { current: Dashboard['current'] }) {
  const percentFull = Math.round((current.occupied / current.total) * 100)
  const tiles = [
    { label: 'Occupied', value: current.occupied, note: `${percentFull}% of ${current.total}` },
    { label: 'Free', value: current.free, note: 'storage locations' },
    { label: 'Units stored', value: current.total_quantity, note: 'across all pallets' },
  ]
  // Large totals are shortened (for example 2.4M) so they fit a phone.
  const compact = new Intl.NumberFormat(undefined, { notation: 'compact' })

  return (
    <dl className="grid grid-cols-3 gap-2 sm:gap-4">
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className="min-w-0 rounded-lg border border-line bg-white p-3"
          data-testid={`stat-${tile.label.split(' ')[0].toLowerCase()}`}
        >
          <dt className="text-sm text-muted">{tile.label}</dt>
          <dd className="text-2xl font-semibold sm:text-3xl" title={tile.value.toLocaleString()}>
            {tile.value >= 100_000 ? compact.format(tile.value) : tile.value.toLocaleString()}
          </dd>
          <dd className="text-xs text-muted sm:text-sm">{tile.note}</dd>
        </div>
      ))}
    </dl>
  )
}

function MovementList({ movements }: { movements: Movement[] }) {
  if (!movements.length) return <p>No pallets have been moved yet.</p>
  return (
    <ul className="divide-y divide-line">
      {movements.map((movement) => (
        <li key={`${movement.type}-${movement.pallet_id}`} className="py-2">
          <p className="wrap-anywhere">
            <strong>{movement.type === 'load' ? 'Loaded' : 'Unloaded'}</strong>{' '}
            {movement.pallet_number} ({movement.item_name}){' '}
            {movement.type === 'load' ? 'into' : 'from'} <strong>{movement.location}</strong>
          </p>
          <p className="text-sm text-muted">
            {formatDateTime(movement.at)} by {movement.by}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function DashboardPage() {
  const { data, error, fulfilledTimeStamp, refetch } = useGetDashboardQuery(undefined, {
    pollingInterval: 3000,
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  })

  if (!data) return <NotLoaded what="the dashboard" error={error} onRetry={refetch} />

  return (
    <div className="space-y-4">
      <h1 className="font-sign text-3xl font-bold">Dashboard</h1>
      {error && <StaleWarning what="the dashboard" since={fulfilledTimeStamp} />}

      <StatTiles current={data.current} />

      <Panel title="Occupancy over the last 7 days">
        <p className="text-sm text-muted">
          Each bar shows the {data.current.total} storage locations at the end of that day (
          {data.time_zone} time). Today shows the position now.
        </p>
        <OccupancyChart history={data.history} total={data.current.total} />
      </Panel>

      <Panel title="Pallets in stock">
        {data.pallets.length ? (
          <DataTable
            label="Pallets in stock"
            columns={palletColumns}
            rows={data.pallets}
            rowKey={(pallet) => pallet.id}
          />
        ) : (
          <p>The warehouse is empty.</p>
        )}
      </Panel>

      <Panel title="Recent movements">
        <MovementList movements={data.recent_movements} />
      </Panel>
    </div>
  )
}
