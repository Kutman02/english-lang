import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { stopSpeaking } from '../lib/speech'
import SaveWarning from './SaveWarning'

/** Занятие на весь экран: без меню, только задание. Снизу — место под панель с ответом. */
export default function FocusLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    return stopSpeaking
  }, [pathname])

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 pb-48 sm:px-6">
      <SaveWarning />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
