import { useEffect, useEffectEvent, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Sheet } from '../components/answers'
import Exercise from '../components/Exercise'
import Results from '../components/Results'
import SpeakButton from '../components/SpeakButton'
import { pluralWords } from '../lib/plural'
import {
  getProgress,
  learnWord,
  markKnown,
  newWords,
  reviewWord,
  useProgress,
} from '../lib/progress'
import { buildSession, practiceSteps, type Step } from '../lib/session'
import { speak } from '../lib/speech'
import { allWords, getTopic, type Topic, type Word } from '../lib/words'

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
  const [initial] = useState(() => buildSession(getProgress(), topic))
  const [queue, setQueue] = useState(initial.queue)
  const [spare, setSpare] = useState(initial.spare)
  const [missed, setMissed] = useState<Word[]>([])
  const [finished, setFinished] = useState(0)
  const [turn, setTurn] = useState(0)
  const [closing, setClosing] = useState(false)

  const step = queue.at(0)
  const back = topic ? `/words/${topic.id}` : '/'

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
            ? 'Все слова уже в работе. Повторение подойдёт по расписанию, а пока можно поиграть.'
            : missed.length > 0
              ? 'Слова вернутся, когда их пора будет повторить. С этими были ошибки:'
              : 'Без единой ошибки. Слова вернутся, когда их пора будет повторить.'
        }
        missed={missed}
      >
        {canContinue && !nothingToDo && (
          <button type="button" className="btn btn-primary" onClick={onMore}>
            Учить дальше
          </button>
        )}
        <Link to={topic ? `/games?set=${topic.id}` : '/games'} className="btn">
          Поиграть
        </Link>
        <Link to={back} className="btn">
          {topic ? 'К теме' : 'На главную'}
        </Link>
      </Results>
    )
  }

  const advance = (nextQueue: Step[]) => {
    setQueue(nextQueue)
    setTurn(turn + 1)
  }

  const handleAnswer = (correct: boolean) => {
    const rest = queue.slice(1)

    if (!correct) {
      if (!missed.includes(step.word)) setMissed([...missed, step.word])
      const position = Math.min(RETRY_AFTER, rest.length)
      advance([...rest.slice(0, position), step, ...rest.slice(position)])
      return
    }

    if (!rest.some((item) => item.word.id === step.word.id)) {
      const hadMistake = missed.includes(step.word)
      if (progress.words[step.word.id]) reviewWord(step.word.id, !hadMistake)
      else learnWord(step.word.id, hadMistake)
      setFinished(finished + 1)
    }
    advance(rest)
  }

  const handleKnown = () => {
    markKnown(step.word.id)
    const rest = queue.filter((item) => item.word.id !== step.word.id)
    const [replacement, ...others] = spare
    if (replacement) {
      setSpare(others)
      advance([{ word: replacement, kind: 'intro' }, ...rest, ...practiceSteps(replacement)])
    } else {
      advance(rest)
    }
  }

  const wordsLeft = new Set(queue.map((item) => item.word.id)).size
  // Доля пройденных заданий, а не слов: полоса движется после каждого ответа.
  const share = 1 - queue.length / Math.max(initial.queue.length, queue.length)

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center gap-4">
        <div
          role="progressbar"
          aria-label="Ход занятия"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(share * 100)}
          className="h-2 flex-1 bg-grid"
        >
          <div
            className="h-full bg-pen transition-[width] duration-300"
            style={{ width: `${share * 100}%` }}
          />
        </div>
        <span className="text-sm text-soft">осталось {pluralWords(wordsLeft)}</span>
        <button type="button" className="min-h-11 text-pen" onClick={() => setClosing(true)}>
          Закончить
        </button>
      </div>

      {closing && (
        <div className="mb-6 rounded-xl bg-pen-tint px-4 py-4" role="alert">
          <p>
            Пройденные слова уже сохранены. Слова, по которым остались задания, придётся начать
            заново.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link to={back} className="btn">
              Закончить
            </Link>
            <button type="button" className="btn btn-primary" onClick={() => setClosing(false)}>
              Продолжить занятие
            </button>
          </div>
        </div>
      )}

      {step.kind === 'intro' ? (
        <Intro
          key={turn}
          word={step.word}
          onNext={() => advance(queue.slice(1))}
          onKnown={handleKnown}
        />
      ) : (
        <Exercise key={turn} word={step.word} kind={step.kind} onNext={handleAnswer} />
      )}
    </div>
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

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          autoFocus
          className="btn btn-primary flex-1 sm:flex-none sm:px-10"
          onClick={onNext}
        >
          Дальше
        </button>
        <button type="button" className="btn" onClick={() => speak(word.id)}>
          Послушать
        </button>
        <button type="button" className="btn" onClick={onKnown}>
          Уже знаю
        </button>
      </div>
    </div>
  )
}
