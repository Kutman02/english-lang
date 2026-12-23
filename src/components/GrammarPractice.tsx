import { useState } from 'react'
import type { Drill } from '../lib/grammar'
import GrammarExercise from './GrammarExercise'
import SessionBar from './SessionBar'

/**
 * Ошибочные задания возвращаются в конец, пока на них не ответят верно.
 * В результат идёт только первая попытка.
 */
export default function GrammarPractice({
  drills,
  exitTo,
  onFinish,
}: {
  drills: Drill[]
  exitTo: string
  onFinish: (missed: Drill[]) => void
}) {
  const [queue, setQueue] = useState(drills)
  const [missed, setMissed] = useState<Drill[]>([])
  const [turn, setTurn] = useState(0)

  const [drill, ...rest] = queue

  const handleNext = (correct: boolean) => {
    if (correct && rest.length === 0) return onFinish(missed)
    if (!correct && !missed.includes(drill)) setMissed([...missed, drill])
    setQueue(correct ? rest : [...rest, drill])
    setTurn(turn + 1)
  }

  return (
    <>
      <SessionBar exitTo={exitTo} share={1 - queue.length / drills.length}>
        осталось {queue.length}
      </SessionBar>
      <GrammarExercise key={turn} drill={drill} onNext={handleNext} />
    </>
  )
}
