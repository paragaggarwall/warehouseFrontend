import type { SerializedError } from '@reduxjs/toolkit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

export interface ApiError {
  status?: number
  /** One sentence that can be shown to the user. */
  message: string
  /** Messages keyed by request field, from 400 and 409 responses. */
  fields: Record<string, string>
  /** True when no clear answer arrived, so the change may or may not have been saved. */
  outcomeUnknown: boolean
}

const firstText = (value: unknown): string | undefined => {
  const item = Array.isArray(value) ? value[0] : value
  return typeof item === 'string' ? item : undefined
}

export function readApiError(error: FetchBaseQueryError | SerializedError): ApiError {
  const status = 'status' in error && typeof error.status === 'number' ? error.status : undefined

  if (status === undefined || status >= 500) {
    return {
      status,
      message: status ? 'The server had a problem.' : 'No response from the server.',
      fields: {},
      outcomeUnknown: true,
    }
  }

  const data = (error as { data?: unknown }).data
  const fields: Record<string, string> = {}
  let message: string | undefined

  if (data && typeof data === 'object') {
    for (const [key, value] of Object.entries(data)) {
      const text = firstText(value)
      if (!text) continue
      if (key === 'detail' || key === 'non_field_errors') message = text
      else fields[key] = text
    }
  }

  const fallback = Object.keys(fields).length
    ? 'Check the highlighted fields.'
    : 'The request failed.'
  return { status, message: message ?? fallback, fields, outcomeUnknown: false }
}
