import { useEffect, useEffectEvent, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Sheet } from '../components/answers'
import Exercise from '../components/Exercise'
import NextStep from '../components/NextStep'
import Results from '../components/Results'
import SessionBar from '../components/SessionBar'
import SpeakButton from '../components/SpeakButton'
import { pluralWords } from '../lib/plural'
import {
  activeSession,
  dayNumber,
  getProgress,
  learnWord,
  markKnown,
  newWords,
  reviewWord,
  saveSession,
  useProgress,
} from '../lib/progress'
import { buildSession, practiceSteps, type Step } from '../lib/session'
import { speak } from '../lib/speech'
import { allWords, getTopic, getWord, type Topic, type Word } from '../lib/words'

/** Продолжает сегодняшнее незаконченное занятие или собирает новое. */
const startSession = (topic?: Topic) => {
  const progress = getProgress()
  const saved = activeSession(progress)
  if (saved && saved.topic === (topic?.id ?? null)) {
    const toWord = (id: string) => getWord(id) ?? []
    return {
      queue: saved.queue.flatMap(([id, kind]) => {
        const word = getWord(id)
        return word ? [{ word, kind }] : []
      }),
      missed: saved.missed.flatMap(toWord),
      finished: saved.finished,
      total: saved.total,
    }
  }
  const queue = buildSession(progress, topic)
  return { queue, missed: [], finished: 0, total: queue.length }
}

/** Через сколько заданий вернуть слово, в котором была ошибка. */
const RETRY_AFTER = 3

export default function StudyPage() {
  const [params] = useSearchParams()
  const [round, setRound] = useState(0)
  const topic = getTopic(params.get('topic'))

  return (
    <StudySession
      key={`${topic?.id ?? 'all'}-${round}`}
      topic={topic}
      onMore={() => setRound(round + 1)}
    />
  )
}

function StudySession({ topic, onMore }: { topic?: Topic; onMore: () => void }) {
  const progress = useProgress()
  const [initial] = useState(() => startSession(topic))
  const [queue, setQueue] = useState(initial.queue)
  const [missed, setMissed] = useState(initial.missed)
  const [finished, setFinished] = useState(initial.finished)
  const [turn, setTurn] = useState(0)

  const step = queue.at(0)

  if (!step) {
    const canContinue = newWords(progress, topic?.words ?? allWords).length > 0
    const nothingToDo = initial.queue.length === 0
    return (
      <Results
        title={
          nothingToDo
            ? topic
              ? `В теме «${topic.title}» пока нечего учить`
              : 'Пока нечего учить'
            : finished > 0
              ? `Готово: ${pluralWords(finished)}`
              : 'Готово'
        }
        note={
          nothingToDo
            ? 'Все слова уже в работе. Повторение подойдёт по расписанию.'
            : missed.length > 0
              ? 'Слова вернутся, когда их пора будет повторить. С этими были ошибки:'
              : 'Без единой ошибки. Слова вернутся, когда их пора будет повторить.'
        }
        missed={missed}
      >
        <NextStep />
        {canContinue && !nothingToDo && (
          <button type="button" className="btn" onClick={onMore}>
            Ещё слова
          </button>
        )}
        {topic && (
          <Link to={`/words/${topic.id}`} className="btn">
            К теме
          </Link>
        )}
      </Results>
    )
  }

  /** Переходит к следующему заданию и сразу сохраняет место, где остановились. */
  const advance = (next: { queue: Step[]; missed?: Word[]; finished?: number }) => {
    const state = { missed, finished, ...next }
    setQueue(state.queue)
    setMissed(state.missed)
    setFinished(state.finished)
    setTurn(turn + 1)
    saveSession(
      state.queue.length === 0
        ? null
        : {
            day: dayNumber(),
            topic: topic?.id ?? null,
            queue: state.queue.map(({ word, kind }) => [word.id, kind]),
            missed: state.missed.map((word) => word.id),
            finished: state.finished,
            total: initial.total,
          },
    )
  }

  const handleAnswer = (correct: boolean) => {
    const rest = queue.slice(1)

    if (!correct) {
      const position = Math.min(RETRY_AFTER, rest.length)
      advance({
        queue: [...rest.slice(0, position), step, ...rest.slice(position)],
        missed: missed.includes(step.word) ? missed : [...missed, step.word],
      })
      return
    }

    if (rest.some((item) => item.word.id === step.word.id)) return advance({ queue: rest })

    const hadMistake = missed.includes(step.word)
    if (progress.words[step.word.id]) reviewWord(step.word.id, !hadMistake)
    else learnWord(step.word.id, hadMistake)
    advance({ queue: rest, finished: finished + 1 })
  }

  const handleKnown = () => {
    markKnown(step.word.id)
    const rest = queue.filter((item) => item.word.id !== step.word.id)
    // Вместо знакомого слова берём следующее новое, чтобы занятие не становилось короче.
    const planned = new Set(queue.map((item) => item.word.id))
    const replacement = newWords(progress, topic?.words ?? allWords).find(
      (word) => !planned.has(word.id),
    )
    advance({
      queue: replacement
        ? [{ word: replacement, kind: 'intro' }, ...rest, ...practiceSteps(replacement)]
        : rest,
    })
  }

  const wordsLeft = new Set(queue.map((item) => item.word.id)).size

  return (
    <>
      <SessionBar
        exitTo={topic ? `/words/${topic.id}` : '/'}
        share={Math.max(0, 1 - queue.length / initial.total)}
      >
        {pluralWords(wordsLeft)}
      </SessionBar>
      {step.kind === 'intro' ? (
        <Intro
          key={turn}
          word={step.word}
          onNext={() => advance({ queue: queue.slice(1) })}
          onKnown={handleKnown}
        />
      ) : (
        <Exercise key={turn} word={step.word} kind={step.kind} onNext={handleAnswer} />
      )}
    </>
  )
}

function Intro({
  word,
  onNext,
  onKnown,
}: {
  word: Word
  onNext: () => void
  onKnown: () => void
}) {
  const { autoplay } = useProgress().settings
  const announce = useEffectEvent(() => {
    if (autoplay) speak(word.id)
  })
  useEffect(() => announce(), [])

  return (
    <div>
      <h1 className="mb-3 text-lg font-medium">Новое слово</h1>
      <Sheet>
        <p lang="en" className="font-display text-4xl font-semibold break-words sm:text-6xl">
          <span className="on-squared">{word.id}</span>
        </p>
        <p className="font-ipa text-lg text-soft">
          <span className="on-squared">[{word.ipa}]</span>
        </p>
        <span className="rounded-full bg-sheet">
          <SpeakButton text={word.id} />
        </span>
        <p className="text-xl font-medium">
          <span className="on-squared">{word.ru}</span>
        </p>
      </Sheet>

      <div className="mt-5 flex items-center gap-2">
        <SpeakButton text={word.example} />
        <div>
          <p lang="en" className="text-lg">
            {word.example}
          </p>
          <p className="text-soft">{word.exampleRu}</p>
        </div>
      </div>

      {/* Кнопки внизу экрана, под большим пальцем, на одном месте с кнопкой «Дальше» в заданиях. */}
      <div className="fixed inset-x-0 bottom-0 border-t border-grid bg-paper pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-2xl gap-3 px-4 py-4 sm:px-6">
          <button type="button" className="btn" onClick={onKnown}>
            Уже знаю
          </button>
          <button
            type="button"
            autoFocus
            className="btn btn-primary flex-1 sm:ml-auto sm:max-w-60"
            onClick={onNext}
          >
            Дальше
          </button>
        </div>
      </div>
    </div>
  )
}
