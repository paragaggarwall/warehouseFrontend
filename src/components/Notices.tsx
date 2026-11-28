import { useEffect } from 'react'

import { useAppDispatch, useAppSelector } from '../app/hooks'
import { dismissed, type Notice } from './noticesSlice'

const VISIBLE_MS = 6000

function NoticeItem({ notice }: { notice: Notice }) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const timer = setTimeout(() => dispatch(dismissed(notice.id)), VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [dispatch, notice.id])

  return (
    <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-md bg-free-ink py-1 pr-1 pl-4 text-white shadow-lg">
      <span>{notice.message}</span>
      <button
        type="button"
        className="min-h-11 rounded px-3 font-semibold"
        onClick={() => dispatch(dismissed(notice.id))}
      >
        Dismiss
      </button>
    </div>
  )
}

/** Success messages. Errors stay inside the form or dialog that caused them. */
export function Notices() {
  const notices = useAppSelector((state) => state.notices)
  // The live region is always present so screen readers announce new messages.
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-5 mx-auto flex max-w-md flex-col gap-2 p-4 sm:mr-0"
    >
      {notices.map((notice) => (
        <NoticeItem key={notice.id} notice={notice} />
      ))}
    </div>
  )
}
