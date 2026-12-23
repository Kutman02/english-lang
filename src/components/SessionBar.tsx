import type { ReactNode } from 'react'
import { FiX } from 'react-icons/fi'
import { Link } from 'react-router-dom'

/** Верхняя строка занятия: выход, ход и сколько осталось. */
export default function SessionBar({
  exitTo,
  share,
  children,
}: {
  exitTo: string
  /** Доля пройденного от 0 до 1. */
  share?: number
  children?: ReactNode
}) {
  return (
    <div className="sticky top-0 z-10 -mx-4 mb-4 flex items-center gap-3 bg-paper px-2 py-2 sm:-mx-6 sm:mb-6 sm:px-4 sm:py-4">
      <Link
        to={exitTo}
        aria-label="Выйти"
        title="Выйти"
        className="flex size-11 shrink-0 items-center justify-center rounded-lg text-soft hover:text-ink"
      >
        <FiX className="size-6" aria-hidden="true" />
      </Link>
      {share !== undefined && (
        <div
          role="progressbar"
          aria-label="Пройдено"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(share * 100)}
          className="h-3 flex-1 overflow-hidden rounded-full bg-grid"
        >
          <div
            className="h-full rounded-full bg-pen transition-[width] duration-300"
            style={{ width: `${share * 100}%` }}
          />
        </div>
      )}
      <div className="pr-2 text-sm whitespace-nowrap text-soft">{children}</div>
    </div>
  )
}
