import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import GrammarPractice from '../components/GrammarPractice'
import GrammarResults from '../components/GrammarResults'
import GrammarText from '../components/GrammarText'
import { PASS_PERCENT, getLesson, lessons, type Drill, type Lesson } from '../lib/grammar'
import { finishGrammar } from '../lib/progress'

export default function LessonPage() {
  const { lessonId } = useParams()
  const lesson = getLesson(lessonId)
  if (!lesson) return <Navigate to="/grammar" replace />
  return <LessonView key={lesson.id} lesson={lesson} />
}

type Stage = { name: 'rule' } | { name: 'practice' } | { name: 'done'; missed: Drill[] }

function LessonView({ lesson }: { lesson: Lesson }) {
  const [stage, setStage] = useState<Stage>({ name: 'rule' })
  const number = lessons.indexOf(lesson) + 1
  const next = lessons.at(number)

  const goTo = (target: Stage) => {
    setStage(target)
    window.scrollTo(0, 0)
  }

  const finish = (missed: Drill[]) => {
    const right = lesson.drills.length - missed.length
    finishGrammar({ id: lesson.id, percent: Math.round((right / lesson.drills.length) * 100) })
    goTo({ name: 'done', missed })
  }

  if (stage.name === 'done') {
    const right = lesson.drills.length - stage.missed.length
    const passed = (right / lesson.drills.length) * 100 >= PASS_PERCENT
    return (
      <div className="mx-auto max-w-2xl">
        <GrammarResults
          title={passed ? `Урок ${number} пройден` : 'Правило стоит повторить'}
          note={`С первой попытки верно ${right} из ${lesson.drills.length}.${
            passed ? '' : ' Урок засчитается, когда верных будет хотя бы шесть.'
          }`}
          missed={stage.missed}
        >
          {passed && next && (
            <Link to={`/grammar/${next.id}`} className="btn btn-primary">
              Урок {number + 1}: {next.title}
            </Link>
          )}
          <button
            type="button"
            className={`btn ${passed ? '' : 'btn-primary'}`}
            onClick={() => goTo({ name: 'rule' })}
          >
            {passed ? 'Пройти ещё раз' : 'Вернуться к правилу'}
          </button>
          <Link to="/grammar" className="btn">
            Все уроки
          </Link>
        </GrammarResults>
      </div>
    )
  }

  if (stage.name === 'practice') {
    return (
      <div className="mx-auto max-w-2xl">
        <GrammarPractice drills={lesson.drills} onFinish={finish} />
        <details className="mt-4 border-t border-grid pt-2">
          <summary className="flex min-h-11 cursor-pointer items-center text-pen">
            Подсмотреть правило
          </summary>
          <div className="pt-3 pb-6">
            <GrammarText blocks={lesson.rule} />
          </div>
        </details>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-2xl">
      <Link to="/grammar" className="inline-flex min-h-11 items-center text-pen">
        Все уроки
      </Link>
      <h1 className="text-3xl sm:text-4xl">{lesson.title}</h1>
      <p lang="en" className="mt-3 mb-8 font-display text-xl text-pen sm:text-2xl">
        {lesson.sample}
      </p>
      <GrammarText blocks={lesson.rule} />
      <button
        type="button"
        className="btn btn-primary mt-8 w-full text-lg sm:w-auto sm:px-8"
        onClick={() => goTo({ name: 'practice' })}
      >
        Перейти к упражнениям
      </button>
    </article>
  )
}
