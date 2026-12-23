import { useEffect } from 'react'
import { FiBookOpen, FiEdit3, FiGrid, FiMessageCircle, FiPlay, FiSettings } from 'react-icons/fi'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import '../lib/install'
import { useCanSave } from '../lib/progress'
import { stopSpeaking } from '../lib/speech'

const links = [
  { to: '/', label: 'Сегодня', Icon: FiGrid },
  { to: '/words', label: 'Слова', Icon: FiBookOpen },
  { to: '/grammar', label: 'Грамматика', Icon: FiEdit3 },
  { to: '/games', label: 'Игры', Icon: FiPlay },
  { to: '/phrases', label: 'Фразы', Icon: FiMessageCircle },
]

export default function Layout() {
  const { pathname } = useLocation()
  const canSave = useCanSave()

  useEffect(() => {
    window.scrollTo(0, 0)
    return stopSpeaking
  }, [pathname])

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pb-24 sm:px-6 md:pb-8">
      <header className="flex items-center gap-2 py-3 md:py-5">
        <Link to="/" className="mr-auto font-display text-xl leading-tight font-bold">
          English Lang{' '}
          <span className="font-sans text-sm font-normal text-soft">from KutSoft</span>
        </Link>

        <nav
          aria-label="Разделы"
          className="fixed inset-x-0 bottom-0 z-10 border-t border-grid bg-sheet pb-[env(safe-area-inset-bottom)] md:static md:border-0 md:bg-transparent md:pb-0"
        >
          <ul className="grid grid-cols-5 md:flex md:gap-1">
            {links.map(({ to, label, Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium md:min-h-10 md:rounded-lg md:px-3 md:text-base ${
                      isActive ? 'text-pen md:bg-pen-tint' : 'text-soft hover:text-ink'
                    }`
                  }
                >
                  <Icon className="size-5 md:hidden" aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <NavLink
          to="/settings"
          aria-label="Настройки"
          title="Настройки"
          className={({ isActive }) =>
            `flex size-11 items-center justify-center rounded-lg ${
              isActive ? 'bg-pen-tint text-pen' : 'text-soft hover:text-ink'
            }`
          }
        >
          <FiSettings className="size-5" aria-hidden="true" />
        </NavLink>
      </header>

      {!canSave && (
        <p role="alert" className="mb-4 rounded-lg bg-margin-tint px-4 py-3">
          Браузер не даёт сохранить прогресс. Выйдите из приватного режима или освободите место,
          иначе после закрытия вкладки результаты пропадут.
        </p>
      )}

      <main className="flex-1 pt-2 md:pt-4">
        <Outlet />
      </main>
    </div>
  )
}
