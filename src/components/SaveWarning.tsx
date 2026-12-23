import { useCanSave } from '../lib/progress'

export default function SaveWarning() {
  if (useCanSave()) return null

  return (
    <p role="alert" className="mb-4 rounded-lg bg-margin-tint px-4 py-3">
      Браузер не даёт сохранить прогресс. Выйдите из приватного режима или освободите место, иначе
      после закрытия вкладки результаты пропадут.
    </p>
  )
}
