import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import GrammarPractice from '../components/GrammarPractice'
import GrammarResults from '../components/GrammarResults'
import GrammarText from '../components/GrammarText'
import NextStep from '../components/NextStep'
import { PASS_PERCENT, getLesson, lessons, type Drill, type Lesson } from '../lib/grammar'
import { finishGrammar } from '../lib/progress'

export default function LessonPracticePage() {
  const { lessonId } = useParams()
  const lesson = getLesson(lessonId)
  if (!lesson) return <Navigate to="/grammar" replace />
  return <LessonPractice key={lesson.id} lesson={lesson} />
}

function LessonPractice({ lesson }: { lesson: Lesson }) {
  const [missed, setMissed] = useState<Drill[] | null>(null)
  const rulePath = `/grammar/${lesson.id}`
  const total = lesson.drills.length

  if (missed) {
    const right = total - missed.length
    const passed = (right / total) * 100 >= PASS_PERCENT
    return (
      <GrammarResults
        title={
          passed ? `Урок ${lessons.indexOf(lesson) + 1} пройден` : 'Правило стоит повторить'
        }
        note={`С первой попытки верно ${right} из ${total}.${
          passed ? '' : ' Урок засчитается, когда верных будет хотя бы шесть.'
        }`}
        missed={missed}
      >
        {passed ? (
          <NextStep />
        ) : (
          <Link to={rulePath} className="btn btn-primary">
            Вернуться к правилу
          </Link>
        )}
        <Link to="/grammar" className="btn">
          Все уроки
        </Link>
      </GrammarResults>
    )
  }

  return (
    <>
      <GrammarPractice
        drills={lesson.drills}
        exitTo={rulePath}
        onFinish={(result) => {
          const percent = Math.round(((total - result.length) / total) * 100)
          finishGrammar({ id: lesson.id, percent })
          setMissed(result)
        }}
      />
      <details className="mt-6 border-t border-grid pt-2">
        <summary className="flex min-h-11 cursor-pointer items-center text-pen">
          Подсмотреть правило
        </summary>
        <div className="pt-3 pb-6">
          <GrammarText blocks={lesson.rule} />
        </div>
      </details>
    </>
  )
}
