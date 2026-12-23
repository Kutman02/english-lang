import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import Exercise from '../components/Exercise'
import MatchGame from '../components/MatchGame'
import Results from '../components/Results'
import SprintGame from '../components/SprintGame'
import { fitsGame, games, isAvailable, resolveSet, type Game } from '../lib/games'
import { answerInGame, getProgress, saveRecord } from '../lib/progress'
import { shuffle, type Word } from '../lib/words'

export interface Outcome {
  title: string
  note?: string
  missed: Word[]
  /** Число для рекорда, если игра его ведёт. */
  value?: number
}

export default function GamePage() {
  const { gameId } = useParams()
  const [params] = useSearchParams()
  const [round, setRound] = useState(0)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  // Набор фиксируем на входе: ответы в игре не должны менять его на ходу.
  const [set] = useState(() => resolveSet(getProgress(), params.get('set')))
  const game = games.find((item) => item.id === gameId)

  if (!game || !isAvailable(game)) return <Navigate to="/games" replace />

  const listLink = `/games?set=${set.id}`

  const finish = (result: Outcome) => {
    const isBest =
      game.record !== undefined &&
      result.value !== undefined &&
      saveRecord(game.id, result.value, game.record.better)
    setOutcome(isBest ? { ...result, note: ['Новый рекорд!', result.note].filter(Boolean).join(' ') } : result)
  }

  if (outcome) {
    return (
      <Results title={outcome.title} note={outcome.note} missed={outcome.missed}>
        <button
          type="button"
          autoFocus
          className="btn btn-primary"
          onClick={() => {
            setOutcome(null)
            setRound(round + 1)
          }}
        >
          Сыграть ещё
        </button>
        <Link to={listLink} className="btn">
          Другие игры
        </Link>
      </Results>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="font-display text-xl font-semibold">{game.title}</p>
        <Link to={listLink} className="inline-flex min-h-11 shrink-0 items-center text-pen">
          Выйти из игры
        </Link>
      </div>
      {game.id === 'match' ? (
        <MatchGame key={round} words={set.words} onFinish={finish} />
      ) : game.id === 'sprint' ? (
        <SprintGame key={round} words={set.words} onFinish={finish} />
      ) : (
        <Quiz key={round} game={game} words={set.words} onFinish={finish} />
      )}
    </div>
  )
}

function Quiz({
  game,
  words,
  onFinish,
}: {
  game: Game
  words: Word[]
  onFinish: (outcome: Outcome) => void
}) {
  const [items] = useState(() =>
    shuffle(words.filter((word) => fitsGame(game, word)))
      .slice(0, game.rounds)
      .map((word, index) => ({ word, kind: game.kinds![index % game.kinds!.length] })),
  )
  const [index, setIndex] = useState(0)
  const [missed, setMissed] = useState<Word[]>([])

  const item = items.at(index)
  if (!item) return <Navigate to="/games" replace />

  const handleNext = (correct: boolean) => {
    answerInGame(item.word.id, correct)
    const allMissed = correct ? missed : [...missed, item.word]
    if (index + 1 < items.length) {
      setMissed(allMissed)
      setIndex(index + 1)
      return
    }
    onFinish({
      title: `Верно ${items.length - allMissed.length} из ${items.length}`,
      note: allMissed.length === 0 ? 'Ни одной ошибки.' : undefined,
      missed: allMissed,
    })
  }

  return (
    <>
      <p className="mb-4 text-soft">
        Задание {index + 1} из {items.length}
      </p>
      <Exercise key={index} word={item.word} kind={item.kind} onNext={handleNext} />
    </>
  )
}
