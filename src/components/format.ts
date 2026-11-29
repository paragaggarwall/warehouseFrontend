/** A timestamp from the API, shown in the viewer's own language and time zone. */
export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
