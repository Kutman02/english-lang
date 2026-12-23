import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import GrammarPractice from '../components/GrammarPractice'
import GrammarResults from '../components/GrammarResults'
import NextStep from '../components/NextStep'
import TextBody from '../components/TextBody'
import type { Drill } from '../lib/grammar'
import { finishReading } from '../lib/progress'
import { getText, type ReadingText } from '../lib/texts'

export default function ReadingQuizPage() {
  const { textId } = useParams()
  const text = getText(textId)
  if (!text) return <Navigate to="/read" replace />
  return <ReadingQuiz key={text.id} text={text} />
}

function ReadingQuiz({ text }: { text: ReadingText }) {
  const [missed, setMissed] = useState<Drill[] | null>(null)
  const total = text.questions.length

  if (missed) {
    return (
      <GrammarResults
        title={missed.length === 0 ? 'Всё понятно' : `Верно ${total - missed.length} из ${total}`}
        note={
          missed.length === 0
            ? 'Вы ответили на все вопросы с первого раза.'
            : 'Перечитайте места, где были ошибки, и послушайте текст ещё раз.'
        }
        missed={missed}
      >
        <NextStep />
        <Link to={`/read/${text.id}`} className="btn">
          Вернуться к тексту
        </Link>
        <Link to="/read" className="btn">
          Все тексты
        </Link>
      </GrammarResults>
    )
  }

  return (
    <>
      <GrammarPractice
        drills={text.questions}
        exitTo={`/read/${text.id}`}
        onFinish={(result) => {
          finishReading(text.id, Math.round(((total - result.length) / total) * 100))
          setMissed(result)
        }}
      />
      <details className="mt-6 border-t border-grid pt-2">
        <summary className="flex min-h-11 cursor-pointer items-center text-pen">
          Подсмотреть текст
        </summary>
        <div className="pt-3 pb-6">
          <TextBody text={text} />
        </div>
      </details>
    </>
  )
}
