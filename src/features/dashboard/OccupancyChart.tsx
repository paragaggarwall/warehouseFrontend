import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { DayOccupancy } from '../../api/types'

// The API sends calendar days. Reading and formatting them as UTC keeps the same
// date whatever the viewer's time zone is.
const formatDay = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, { ...options, timeZone: 'UTC' })

const SERIES = [
  { key: 'occupied', name: 'Occupied', color: 'var(--color-chart-occupied)' },
  { key: 'free', name: 'Free', color: 'var(--color-chart-free)' },
] as const

// A white label needs a segment this tall (in locations) to sit inside it.
const SMALLEST_LABELLED = 3

interface Props {
  history: DayOccupancy[]
  total: number
}

export function OccupancyChart({ history, total }: Props) {
  const today = history.at(-1)?.date
  const dayName = (date: string) =>
    date === today ? 'Today' : formatDay(date, { weekday: 'short' })

  return (
    <div className="space-y-2">
      <ul aria-label="Chart legend" className="flex gap-5 text-sm">
        {SERIES.map((series) => (
          <li key={series.key} className="flex items-center gap-2">
            <span className="size-3 rounded-xs" style={{ background: series.color }} />
            {series.name}
          </li>
        ))}
      </ul>

      <div
        className="h-64 text-xs"
        role="group"
        aria-label="Chart of occupied and free locations per day. The same values are in the table below."
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={history} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-floor)" />
            {/* Two short lines per day, so all seven fit on a narrow phone. */}
            <XAxis
              dataKey="date"
              interval={0}
              tickLine={false}
              stroke="var(--color-line)"
              height={36}
              tick={({ x, y, payload }) => (
                <text x={x} y={y} textAnchor="middle" fill="var(--color-muted)">
                  <tspan x={x} dy="0.9em">
                    {dayName(payload.value)}
                  </tspan>
                  <tspan x={x} dy="1.2em">
                    {formatDay(payload.value, { day: 'numeric' })}
                  </tspan>
                </text>
              )}
            />
            <YAxis
              domain={[0, total]}
              ticks={[0, 0.25, 0.5, 0.75, 1].map((share) => Math.round(share * total))}
              width={28}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-muted)' }}
            />
            <Tooltip
              cursor={{ fill: 'var(--color-floor)', opacity: 0.6 }}
              content={({ active, payload }) => {
                const day = payload?.[0]?.payload as DayOccupancy | undefined
                if (!active || !day) return null
                return (
                  <div className="rounded-md border border-line bg-white p-2 text-sm shadow">
                    <p className="font-semibold">
                      {formatDay(day.date, { weekday: 'short', day: 'numeric', month: 'short' })}
                    </p>
                    <p>Occupied: {day.occupied}</p>
                    <p>Free: {day.free}</p>
                  </div>
                )
              }}
            />
            {SERIES.map((series, index) => (
              <Bar
                key={series.key}
                dataKey={series.key}
                name={series.name}
                stackId="locations"
                fill={series.color}
                // A white edge leaves a gap between the two stacked segments.
                stroke="white"
                strokeWidth={2}
                maxBarSize={24}
                radius={index === SERIES.length - 1 ? [4, 4, 0, 0] : 0}
                isAnimationActive={false}
              >
                {series.key === 'occupied' && (
                  <LabelList
                    dataKey="occupied"
                    position="insideTop"
                    fill="white"
                    formatter={(value) => (Number(value) >= SMALLEST_LABELLED ? value : '')}
                  />
                )}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <details>
        <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">
          View values as a table
        </summary>
        <table aria-label="Occupancy by day" className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th scope="col" className="py-1">
                Day
              </th>
              <th scope="col">Occupied</th>
              <th scope="col">Free</th>
            </tr>
          </thead>
          <tbody>
            {history.map((day) => (
              <tr key={day.date} data-date={day.date} className="border-b border-line last:border-0">
                <th scope="row" className="py-1 font-normal">
                  {formatDay(day.date, { weekday: 'short', day: 'numeric', month: 'short' })}
                  {day.date === today && ' (today)'}
                </th>
                <td>{day.occupied}</td>
                <td>{day.free}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
