import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import GrammarPractice from '../components/GrammarPractice'
import GrammarResults from '../components/GrammarResults'
import { reviewDrills, type Drill } from '../lib/grammar'
import { finishGrammar, getProgress } from '../lib/progress'

/** Случайные упражнения из всех пройденных уроков вперемешку. */
export default function GrammarReviewPage() {
  const [drills, setDrills] = useState(() => reviewDrills(getProgress()))
  const [missed, setMissed] = useState<Drill[] | null>(null)

  if (drills.length === 0) return <Navigate to="/grammar" replace />

  return (
    <div className="mx-auto max-w-2xl">
      {missed ? (
        <GrammarResults
          title={`Верно ${drills.length - missed.length} из ${drills.length}`}
          note={
            missed.length > 0
              ? 'Правило рядом с каждой ошибкой ниже.'
              : 'Ни одной ошибки: правила усвоены.'
          }
          missed={missed}
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setDrills(reviewDrills(getProgress()))
              setMissed(null)
            }}
          >
            Повторить ещё
          </button>
          <Link to="/grammar" className="btn">
            Все уроки
          </Link>
        </GrammarResults>
      ) : (
        <GrammarPractice
          drills={drills}
          onFinish={(result) => {
            finishGrammar()
            setMissed(result)
          }}
        />
      )}
    </div>
  )
}
