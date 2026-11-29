import { formatDateTime } from '../../components/format'
import { NotLoaded, StaleWarning } from '../../components/QueryStatus'
import { useGetShuttleQuery } from './shuttleApi'

const LOW_BATTERY = 20

export function ShuttlePage() {
  const { data: shuttle, error, fulfilledTimeStamp, refetch } = useGetShuttleQuery(undefined, {
    pollingInterval: 5000,
    refetchOnMountOrArgChange: true,
  })

  if (!shuttle) return <NotLoaded what="the shuttle status" error={error} onRetry={refetch} />

  const low = shuttle.battery_percent <= LOW_BATTERY

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="font-sign text-3xl font-bold">Shuttle status</h1>
      {error && <StaleWarning what="the shuttle status" since={fulfilledTimeStamp} />}

      <dl className="space-y-4 rounded-lg border border-line bg-white p-4">
        <div>
          <dt className="text-sm text-muted">Identifier</dt>
          <dd className="font-sign text-2xl font-bold">{shuttle.code}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Status</dt>
          <dd className="text-xl font-semibold">{shuttle.status_label}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Battery</dt>
          <dd>
            <span className="text-xl font-semibold">{shuttle.battery_percent}%</span>
            {low && <span className="ml-2 font-semibold text-full">Low battery</span>}
            <div
              role="meter"
              aria-label="Battery level"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={shuttle.battery_percent}
              className="mt-2 h-4 overflow-hidden rounded bg-floor"
            >
              <div
                className={`h-full rounded ${low ? 'bg-full' : 'bg-free-ink'}`}
                style={{ width: `${shuttle.battery_percent}%` }}
              />
            </div>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Record last changed</dt>
          <dd>{formatDateTime(shuttle.updated_at)}</dd>
        </div>
      </dl>
    </div>
  )
}
