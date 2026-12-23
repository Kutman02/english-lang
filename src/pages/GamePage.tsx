import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import Exercise from '../components/Exercise'
import MatchGame from '../components/MatchGame'
import NextStep from '../components/NextStep'
import Results from '../components/Results'
import SessionBar from '../components/SessionBar'
import SprintGame from '../components/SprintGame'
import { fitsGame, games, isAvailable, resolveSet, type Game } from '../lib/games'
import { answerInGame, finishGame, getProgress, saveRecord } from '../lib/progress'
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
    finishGame()
    const isBest =
      game.record !== undefined &&
      result.value !== undefined &&
      saveRecord(game.id, result.value, game.record.better)
    setOutcome(isBest ? { ...result, note: ['Новый рекорд!', result.note].filter(Boolean).join(' ') } : result)
  }

  if (outcome) {
    return (
      <Results title={outcome.title} note={outcome.note} missed={outcome.missed}>
        <NextStep />
        <button
          type="button"
          className="btn"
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

  if (game.kinds) {
    return <Quiz key={round} game={game} words={set.words} exitTo={listLink} onFinish={finish} />
  }

  return (
    <>
      <SessionBar exitTo={listLink}>{game.title}</SessionBar>
      {game.id === 'match' ? (
        <MatchGame key={round} words={set.words} onFinish={finish} />
      ) : (
        <SprintGame key={round} words={set.words} onFinish={finish} />
      )}
    </>
  )
}

function Quiz({
  game,
  words,
  exitTo,
  onFinish,
}: {
  game: Game
  words: Word[]
  exitTo: string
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
      <SessionBar exitTo={exitTo} share={index / items.length}>
        {index + 1} из {items.length}
      </SessionBar>
      <Exercise key={index} word={item.word} kind={item.kind} onNext={handleNext} />
    </>
  )
}
