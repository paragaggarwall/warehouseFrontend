import { Fragment } from 'react'

import type { StorageLocation, WarehouseMap } from '../../api/types'

// Shape differs as well as colour: an empty dashed outline against a solid box.
function StateIcon({ occupied }: { occupied: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4 sm:size-5" aria-hidden="true">
      {occupied ? (
        <>
          <rect x="1" y="2" width="14" height="12" rx="1" fill="currentColor" />
          <path d="M6 2h4v5H6z" className="fill-full" />
        </>
      ) : (
        <rect
          x="2"
          y="2"
          width="12"
          height="12"
          rx="1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
      )}
    </svg>
  )
}

const cellBase =
  'flex aspect-square min-w-0 flex-col items-center justify-center gap-0.5 rounded-md ' +
  'p-0.5 font-sign text-[11px] leading-tight sm:text-sm'

function LocationCell({
  location,
  onSelect,
}: {
  location: StorageLocation
  onSelect: (code: string) => void
}) {
  const { code, pallet } = location
  const style = pallet
    ? 'bg-full text-white hover:brightness-110'
    : 'border-2 border-free-ink bg-free text-free-ink hover:brightness-95'

  return (
    <button
      type="button"
      className={`${cellBase} ${style}`}
      onClick={() => onSelect(code)}
      aria-label={
        pallet ? `${code}, occupied, pallet ${pallet.pallet_number}` : `${code}, free`
      }
      data-testid={`cell-${code}`}
      data-state={pallet ? 'occupied' : 'free'}
    >
      <span className="font-sign text-base font-bold sm:text-xl">{code}</span>
      <StateIcon occupied={Boolean(pallet)} />
      <span className="font-semibold">{pallet ? 'Occupied' : 'Free'}</span>
      {pallet && (
        <span className="hidden w-full truncate px-1 text-center sm:block">
          {pallet.pallet_number}
        </span>
      )}
    </button>
  )
}

function TransferCell({ code }: { code: string }) {
  return (
    <div
      className="hazard-tape aspect-square min-w-0 rounded-md p-1 sm:p-1.5"
      role="img"
      aria-label={`${code}, transfer point, not a storage location`}
      data-testid={`cell-${code}`}
      data-state="transfer"
    >
      <div className="flex size-full flex-col items-center justify-center rounded-sm bg-safety font-sign text-[11px] leading-tight sm:text-sm">
        <span className="font-sign text-base font-bold sm:text-xl">{code}</span>
        <span className="font-semibold">Transfer</span>
      </div>
    </div>
  )
}

export function FloorGrid({
  map,
  onSelect,
}: {
  map: WarehouseMap
  onSelect: (code: string) => void
}) {
  const byCode = new Map(map.locations.map((location) => [location.code, location]))

  return (
    <section
      aria-label="Warehouse floor"
      className="grid grid-cols-[1rem_repeat(5,minmax(0,1fr))] items-center gap-1 rounded-lg border border-line bg-white p-2 sm:grid-cols-[1.5rem_repeat(5,minmax(0,1fr))] sm:gap-2 sm:p-4"
    >
      <span />
      {map.columns.map((column) => (
        <span key={column} className="text-center font-sign font-bold text-muted" aria-hidden="true">
          {column}
        </span>
      ))}
      {map.rows.map((row) => (
        <Fragment key={row}>
          <span className="text-center font-sign font-bold text-muted" aria-hidden="true">
            {row}
          </span>
          {map.columns.map((column) => {
            const code = `${column}${row}`
            const location = byCode.get(code)
            return location ? (
              <LocationCell key={code} location={location} onSelect={onSelect} />
            ) : (
              <TransferCell key={code} code={code} />
            )
          })}
        </Fragment>
      ))}
    </section>
  )
}

export function Legend() {
  const swatch = 'inline-block size-5 rounded'
  return (
    <ul aria-label="Legend" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
      <li className="flex items-center gap-2">
        <span className={`${swatch} border-2 border-free-ink bg-free`} />
        Free (dashed square)
      </li>
      <li className="flex items-center gap-2">
        <span className={`${swatch} bg-full`} />
        Occupied (solid box)
      </li>
      <li className="flex items-center gap-2">
        <span className={`${swatch} hazard-tape`} />
        A1 transfer point
      </li>
    </ul>
  )
}
