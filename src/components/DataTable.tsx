import type { ReactNode } from 'react'

export interface Column<Row> {
  header: string
  cell: (row: Row) => ReactNode
  /** On a phone card, use the whole width and show no label (for button rows). */
  fullWidthOnPhone?: boolean
}

interface Props<Row> {
  label: string
  columns: Column<Row>[]
  rows: Row[]
  rowKey: (row: Row) => string | number
}

/**
 * A table on wide screens and one card per row on phones. The explicit roles keep
 * it a table for screen readers after CSS changes how the elements are displayed.
 */
export function DataTable<Row>({ label, columns, rows, rowKey }: Props<Row>) {
  return (
    <table role="table" aria-label={label} className="w-full text-left text-sm max-sm:block">
      <thead role="rowgroup" className="max-sm:sr-only">
        <tr role="row" className="border-b border-line">
          {columns.map((column) => (
            <th key={column.header} role="columnheader" scope="col" className="p-2 text-muted">
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-sm:block max-sm:space-y-3">
        {rows.map((row) => (
          <tr
            key={rowKey(row)}
            role="row"
            className="border-line max-sm:block max-sm:rounded-md max-sm:border max-sm:p-3 sm:border-b sm:last:border-0"
          >
            {columns.map((column) => (
              <td
                key={column.header}
                role="cell"
                className="max-sm:flex max-sm:justify-between max-sm:gap-4 max-sm:py-1 sm:p-2"
              >
                {!column.fullWidthOnPhone && (
                  <span className="shrink-0 text-muted sm:hidden" aria-hidden="true">
                    {column.header}
                  </span>
                )}
                <span
                  className={`min-w-0 wrap-anywhere ${
                    column.fullWidthOnPhone ? 'max-sm:w-full max-sm:pt-2' : 'max-sm:text-right'
                  }`}
                >
                  {column.cell(row)}
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
