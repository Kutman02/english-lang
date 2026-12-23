import { Link, Navigate, useParams } from 'react-router-dom'
import GrammarText from '../components/GrammarText'
import { getLesson } from '../lib/grammar'

export default function LessonPage() {
  const { lessonId } = useParams()
  const lesson = getLesson(lessonId)
  if (!lesson) return <Navigate to="/grammar" replace />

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
      <Link
        to={`/grammar/${lesson.id}/practice`}
        className="btn btn-primary mt-8 min-h-14 w-full text-lg sm:w-auto sm:px-8"
      >
        Перейти к упражнениям
      </Link>
    </article>
  )
}
