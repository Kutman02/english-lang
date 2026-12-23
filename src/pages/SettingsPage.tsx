import { useState, type ChangeEvent } from 'react'
import { install, useCanInstall } from '../lib/install'
import { pluralWords } from '../lib/plural'
import {
  GOALS,
  getProgress,
  parseProgress,
  replaceProgress,
  resetProgress,
  updateSettings,
  useProgress,
  type Settings,
} from '../lib/progress'
import { canSpeak, speak, useVoices, voicesFor } from '../lib/speech'

const downloadProgress = () => {
  const blob = new Blob([JSON.stringify(getProgress())], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `english-lang-${new Date().toLocaleDateString('sv')}.json`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export default function SettingsPage() {
  const progress = useProgress()
  const { settings } = progress
  const canInstall = useCanInstall()
  const voices = voicesFor(useVoices(), settings.accent)
  const [message, setMessage] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    let imported = null
    try {
      imported = parseProgress(JSON.parse(await file.text()))
    } catch {
      // Не JSON — ниже покажем то же сообщение, что и для чужого файла.
    }
    input.value = ''
    if (!imported) {
      setMessage('В этом файле нет прогресса English Lang. Выберите файл, который скачали здесь.')
      return
    }
    replaceProgress(imported)
    setMessage(`Прогресс загружен: ${pluralWords(Object.keys(imported.words).length)}.`)
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-3xl sm:text-4xl">Настройки</h1>

      <div className="mt-8 grid gap-6">
        <label>
          <span className="mb-2 block font-medium">Новых слов в день</span>
          <select
            className="field"
            value={settings.goal}
            onChange={(event) => updateSettings({ goal: Number(event.target.value) })}
          >
            {GOALS.map((goal) => (
              <option key={goal} value={goal}>
                {goal} (вся тысяча за {Math.ceil(1000 / goal)} дн.)
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="mb-2 block font-medium">Оформление</span>
          <select
            className="field"
            value={settings.theme}
            onChange={(event) => updateSettings({ theme: event.target.value as Settings['theme'] })}
          >
            <option value="system">Как в системе</option>
            <option value="light">Светлое</option>
            <option value="dark">Тёмное</option>
          </select>
        </label>

        {canSpeak && (
          <>
            <label>
              <span className="mb-2 block font-medium">Произношение</span>
              <select
                className="field"
                value={settings.accent}
                onChange={(event) =>
                  updateSettings({ accent: event.target.value as Settings['accent'], voice: '' })
                }
              >
                <option value="en-GB">Британское (как в транскрипции)</option>
                <option value="en-US">Американское</option>
              </select>
            </label>
            {voices.length > 1 && (
              <label>
                <span className="mb-2 block font-medium">Голос</span>
                <select
                  className="field"
                  value={voices.some((voice) => voice.name === settings.voice) ? settings.voice : ''}
                  onChange={(event) => updateSettings({ voice: event.target.value })}
                >
                  <option value="">Лучший из доступных</option>
                  {voices.map((voice) => (
                    <option key={voice.voiceURI} value={voice.name}>
                      {voice.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <Checkbox
              label="Говорить медленнее"
              checked={settings.slow}
              onChange={(slow) => updateSettings({ slow })}
            />
            <Checkbox
              label="Озвучивать слова автоматически"
              checked={settings.autoplay}
              onChange={(autoplay) => updateSettings({ autoplay })}
            />
            <button
              type="button"
              className="btn justify-self-start"
              onClick={() => speak('Hello! Welcome to English Lang.')}
            >
              Проверить голос
            </button>
          </>
        )}
      </div>

      <h2 className="mt-12 text-2xl">Ваш прогресс</h2>
      <p className="mt-2 text-soft">
        Он хранится только в этом браузере. Если очистить данные сайта, прогресс пропадёт, поэтому
        иногда скачивайте копию. Через неё же можно перейти на другое устройство.
      </p>
      <p className="mt-2 text-soft">
        На iPhone добавьте приложение на экран «Домой»: Safari стирает данные сайтов, которые не
        открывали неделю.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn" onClick={downloadProgress}>
          Скачать копию
        </button>
        <label className="btn cursor-pointer focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-pen">
          Загрузить копию
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={importFile}
          />
        </label>
        {!confirmReset && (
          <button type="button" className="btn text-margin" onClick={() => setConfirmReset(true)}>
            Начать с нуля
          </button>
        )}
      </div>
      {confirmReset && (
        <div className="mt-4 rounded-xl bg-margin-tint p-4" role="alert">
          <p>
            Удалить прогресс по {Object.keys(progress.words).length} сл. и рекорды? Вернуть их можно
            будет только из скачанной копии.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn text-margin"
              onClick={() => {
                resetProgress()
                setConfirmReset(false)
                setMessage('Прогресс удалён.')
              }}
            >
              Удалить прогресс
            </button>
            <button type="button" className="btn" onClick={() => setConfirmReset(false)}>
              Оставить
            </button>
          </div>
        </div>
      )}
      <p role="status" className="mt-4">
        {message}
      </p>

      {canInstall && (
        <>
          <h2 className="mt-12 text-2xl">Приложение на устройстве</h2>
          <button type="button" className="btn mt-4" onClick={() => void install()}>
            Установить English Lang
          </button>
        </>
      )}
    </div>
  )
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-5 accent-pen"
      />
      {label}
    </label>
  )
}
