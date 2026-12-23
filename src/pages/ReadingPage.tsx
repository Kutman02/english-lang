import { useState } from 'react'
import { FiPause, FiPlay } from 'react-icons/fi'
import { Link, Navigate, useParams } from 'react-router-dom'
import TextBody from '../components/TextBody'
import { canSpeak, speakAll, stopSpeaking } from '../lib/speech'
import { getText, type ReadingText } from '../lib/texts'

export default function ReadingPage() {
  const { textId } = useParams()
  const text = getText(textId)
  if (!text) return <Navigate to="/read" replace />
  return <Reading key={text.id} text={text} />
}

function Reading({ text }: { text: ReadingText }) {
  const [playing, setPlaying] = useState<number | null>(null)
  const [showRu, setShowRu] = useState(false)
  const [hideText, setHideText] = useState(false)

  const togglePlay = () => {
    if (playing !== null) {
      stopSpeaking()
      setPlaying(null)
      return
    }
    speakAll(
      text.sentences.map((sentence) => sentence.en),
      setPlaying,
    )
  }

  return (
    <article className="mx-auto max-w-2xl">
      <Link to="/read" className="inline-flex min-h-11 items-center text-pen">
        Все тексты
      </Link>
      <h1 lang="en" className="text-3xl sm:text-4xl">
        {text.titleEn}
      </h1>
      <p className="mt-2 text-lg text-soft">{text.title}</p>

      {canSpeak && (
        <button type="button" className="btn btn-primary mt-6" onClick={togglePlay}>
          {playing !== null ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
          {playing !== null ? 'Остановить' : 'Слушать весь текст'}
        </button>
      )}

      <div className="mt-4 mb-4 flex flex-wrap gap-x-8">
        <Toggle label="Показать перевод" checked={showRu} onChange={setShowRu} />
        {canSpeak && (
          <Toggle label="Скрыть текст и только слушать" checked={hideText} onChange={setHideText} />
        )}
      </div>

      {hideText ? (
        <p className="border border-grid bg-sheet px-4 py-10 text-center text-lg text-soft">
          {playing === null
            ? 'Текст скрыт. Нажмите «Слушать весь текст».'
            : `Предложение ${playing + 1} из ${text.sentences.length}`}
        </p>
      ) : (
        <>
          <TextBody
            key={String(showRu)}
            text={text}
            playing={playing}
            showRu={showRu}
            onSelect={() => setPlaying(null)}
          />
          {!showRu && (
            <p className="mt-3 text-soft">Нажмите на предложение, чтобы услышать его и увидеть перевод.</p>
          )}
        </>
      )}

      <Link
        to={`/read/${text.id}/questions`}
        className="btn btn-primary mt-8 min-h-14 w-full text-lg sm:w-auto sm:px-8"
      >
        Ответить на вопросы
      </Link>
    </article>
  )
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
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
