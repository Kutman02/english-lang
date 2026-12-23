import { useEffect, useEffectEvent, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { FiMic } from 'react-icons/fi'
import { useProgress } from '../lib/progress'
import { compareSpeech, listen } from '../lib/recognition'
import { stopSpeaking } from '../lib/speech'
import { sentenceTokens, shuffle } from '../lib/words'

/** Общие части заданий: ими пользуются и слова, и грамматика. */

const AUTO_NEXT_MS = 1300

/** null — ещё не ответили. */
export type Result = boolean | null

/** Лист в клетку с заданием. */
export function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="squared flex min-h-48 flex-col items-center justify-center gap-3 py-6 pr-16 pl-4 text-center sm:min-h-60 sm:px-16">
      {children}
    </div>
  )
}

export function Blank() {
  return (
    <span className="mx-1 inline-block w-20 border-b-2 border-pen" role="img" aria-label="пропуск" />
  )
}

/** Итог ответа. После верного сама переходит дальше, после ошибки ждёт кнопку. */
export function Feedback({
  result,
  onNext,
  children,
}: {
  result: Result
  onNext: (correct: boolean) => void
  children: ReactNode
}) {
  const next = useEffectEvent(() => onNext(true))
  useEffect(() => {
    if (result !== true) return
    const timer = window.setTimeout(() => next(), AUTO_NEXT_MS)
    return () => window.clearTimeout(timer)
  }, [result])

  return (
    <div aria-live="polite">
      {result !== null && (
        <div
          className={`feedback fixed inset-x-0 bottom-0 z-20 border-t-2 pb-[env(safe-area-inset-bottom)] ${
            result ? 'border-ok bg-ok-tint' : 'border-margin bg-margin-tint'
          }`}
        >
          <div className="mx-auto max-w-2xl px-4 py-4 sm:flex sm:min-h-24 sm:items-center sm:justify-between sm:gap-6 sm:px-6">
            <div className="max-h-[40dvh] overflow-y-auto">
              {result ? <p className="text-lg font-semibold text-ok">Верно</p> : children}
            </div>
            <button
              type="button"
              // После верного ответа фокус не трогаем: на телефоне закроется клавиатура.
              autoFocus={!result}
              className={`btn mt-3 w-full shrink-0 sm:mt-0 sm:w-auto sm:px-8 ${result ? '' : 'btn-primary'}`}
              onClick={() => onNext(result)}
            >
              Дальше
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function ChoiceAnswer({
  options,
  correct,
  lang,
  result,
  onAnswer,
}: {
  options: string[]
  correct: string
  lang: 'en' | 'ru'
  result: Result
  onAnswer: (correct: boolean) => void
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const solved = result !== null

  const pick = (option: string) => {
    if (solved) return
    setPicked(option)
    onAnswer(option === correct)
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
    const option = options[Number(event.key) - 1]
    if (option) pick(option)
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  return (
    <div
      className={`grid gap-2 sm:gap-3 ${options.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}
    >
      {options.map((option, index) => {
        const tone = !solved
          ? ''
          : option === correct
            ? 'border-ok bg-ok-tint text-ok'
            : option === picked
              ? 'border-margin bg-margin-tint text-margin'
              : 'opacity-50'
        return (
          <button
            key={option}
            type="button"
            aria-disabled={solved}
            onClick={() => pick(option)}
            lang={lang}
            className={`btn min-h-14 justify-start text-left text-lg ${tone}`}
          >
            <span aria-hidden="true" className="hidden w-5 text-sm text-soft sm:inline">
              {index + 1}
            </span>
            {option === '—' ? <span lang="ru">без артикля</span> : option}
          </button>
        )
      })}
    </div>
  )
}

export function TypeAnswer({
  start,
  check,
  result,
  onAnswer,
}: {
  /** Начало ответа для подсказки. */
  start: string
  /** true или false — ответ засчитан; строка — подсказка, и можно попробовать ещё. */
  check: (typed: string) => boolean | string
  result: Result
  onAnswer: (correct: boolean) => void
}) {
  const [value, setValue] = useState('')
  const [hint, setHint] = useState('')
  const solved = result !== null

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (solved || !value.trim()) return
    const verdict = check(value)
    if (typeof verdict === 'string') setHint(verdict)
    else onAnswer(verdict)
  }

  return (
    <form onSubmit={submit}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          autoFocus
          lang="en"
          aria-label="Ваш ответ по-английски"
          aria-describedby="type-hint"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          readOnly={solved}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className={`field font-display text-xl ${
            result === true ? 'border-ok text-ok' : result === false ? 'border-margin text-margin' : ''
          }`}
        />
        <button type="submit" className="btn btn-primary" disabled={solved || !value.trim()}>
          Проверить
        </button>
      </div>
      {!solved && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button
            type="button"
            className="min-h-11 text-pen"
            onClick={() => setHint(`Начинается на «${start}».`)}
          >
            Подсказать начало
          </button>
          <button type="button" className="min-h-11 text-pen" onClick={() => onAnswer(false)}>
            Не помню
          </button>
          <p id="type-hint" role="status" className="text-soft">
            {hint}
          </p>
        </div>
      )}
    </form>
  )
}

export function BuildAnswer({
  sentence,
  result,
  onAnswer,
}: {
  sentence: string
  result: Result
  onAnswer: (correct: boolean) => void
}) {
  const [tiles] = useState(() => {
    const tokens = sentenceTokens(sentence)
    const mixed = shuffle(tokens)
    // Готовый порядок с первого раза — не задание.
    return mixed.join(' ') === tokens.join(' ') ? [...mixed.slice(1), mixed[0]] : mixed
  })
  const [order, setOrder] = useState<number[]>([])
  const solved = result !== null
  const complete = order.length === tiles.length

  return (
    <div lang="en">
      <div
        className={`flex min-h-16 flex-wrap items-center gap-2 border-b-2 py-2 ${
          result === true ? 'border-ok' : result === false ? 'border-margin' : 'border-pen'
        }`}
      >
        {order.map((tile) => (
          <button
            key={tile}
            type="button"
            aria-disabled={solved}
            onClick={() => !solved && setOrder(order.filter((item) => item !== tile))}
            className="btn px-4 text-lg"
          >
            {tiles[tile]}
          </button>
        ))}
      </div>
      <div className="mt-4 flex min-h-16 flex-wrap gap-2">
        {tiles.map((text, tile) =>
          order.includes(tile) ? null : (
            <button
              key={tile}
              type="button"
              aria-disabled={solved}
              onClick={() => !solved && setOrder([...order, tile])}
              className="btn px-4 text-lg"
            >
              {text}
            </button>
          ),
        )}
      </div>
      {!solved && (
        <button
          type="button"
          lang="ru"
          className="btn btn-primary mt-4 w-full sm:w-auto"
          disabled={!complete}
          onClick={() =>
            onAnswer(
              order.map((tile) => tiles[tile]).join(' ') === sentenceTokens(sentence).join(' '),
            )
          }
        >
          Проверить
        </button>
      )}
    </div>
  )
}

export function SpeakAnswer({
  sentence,
  result,
  onAnswer,
}: {
  sentence: string
  result: Result
  onAnswer: (correct: boolean) => void
}) {
  const { accent } = useProgress().settings
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState<{ text: string; ok: boolean }[]>([])
  const [error, setError] = useState('')
  const cancel = useRef<() => void>(undefined)
  const solved = result !== null

  useEffect(() => () => cancel.current?.(), [])

  const start = () => {
    stopSpeaking()
    setError('')
    setListening(true)
    cancel.current = listen(accent, (outcome) => {
      setListening(false)
      if ('error' in outcome) return setError(outcome.error)
      const { words, passed } = compareSpeech(sentence, outcome.variants)
      setHeard(words)
      if (passed) onAnswer(true)
    })
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      {!solved && (
        <button
          type="button"
          disabled={listening}
          onClick={start}
          className={`btn btn-primary min-h-16 px-8 text-lg ${listening ? 'listening' : ''}`}
        >
          <FiMic className="size-6" aria-hidden="true" />
          {listening ? 'Слушаю…' : heard.length > 0 ? 'Сказать ещё раз' : 'Сказать'}
        </button>
      )}
      <div role="status" className="min-h-14">
        {error && <p className="text-margin">{error}</p>}
        {!error && heard.length > 0 && (
          <>
            <p lang="en" className="text-xl font-semibold">
              {heard.map(({ text, ok }, index) => (
                <span key={index} className={ok ? 'text-ok' : 'text-margin underline'}>
                  {text}{' '}
                </span>
              ))}
            </p>
            {!solved && <p className="mt-1 text-soft">Подчёркнутые слова прозвучали неясно.</p>}
          </>
        )}
      </div>
      {!solved && !listening && (heard.length > 0 || error) && (
        <button type="button" className="min-h-11 text-pen" onClick={() => onAnswer(false)}>
          Пропустить
        </button>
      )}
    </div>
  )
}
