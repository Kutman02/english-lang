import { useState } from 'react'
import type { Drill } from '../lib/grammar'
import { plural } from '../lib/plural'
import GrammarExercise from './GrammarExercise'

/**
 * Ошибочные задания возвращаются в конец, пока на них не ответят верно.
 * В результат идёт только первая попытка.
 */
export default function GrammarPractice({
  drills,
  onFinish,
}: {
  drills: Drill[]
  onFinish: (missed: Drill[]) => void
}) {
  const [queue, setQueue] = useState(drills)
  const [missed, setMissed] = useState<Drill[]>([])
  const [turn, setTurn] = useState(0)

  const [drill, ...rest] = queue
  const share = 1 - queue.length / drills.length

  const handleNext = (correct: boolean) => {
    if (correct && rest.length === 0) return onFinish(missed)
    if (!correct && !missed.includes(drill)) setMissed([...missed, drill])
    setQueue(correct ? rest : [...rest, drill])
    setTurn(turn + 1)
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-4">
        <div
          role="progressbar"
          aria-label="Ход урока"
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
        <span className="text-sm text-soft">
          осталось {plural(queue.length, 'задание', 'задания', 'заданий')}
        </span>
      </div>
      <GrammarExercise key={turn} drill={drill} onNext={handleNext} />
    </>
  )
}
