import { Link } from 'react-router-dom'
import { isPassed, lessons, nextLesson, passedLessons } from '../lib/grammar'
import { useProgress } from '../lib/progress'

export default function GrammarPage() {
  const progress = useProgress()
  const passed = passedLessons(progress).length
  const next = nextLesson(progress)

  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Грамматика</h1>
      <p className="mt-3 max-w-xl text-lg text-soft">
        {passed === 0
          ? 'Короткое правило, потом восемь упражнений. Уроки идут от простого к сложному, но открыть можно любой.'
          : `Пройдено ${passed} из ${lessons.length}.`}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {next && (
          <Link to={`/grammar/${next.id}`} className="btn btn-primary">
            {passed === 0 ? 'Начать с первого урока' : `Урок ${lessons.indexOf(next) + 1}: ${next.title}`}
          </Link>
        )}
        {passed >= 2 && (
          <Link to="/grammar/review" className="btn">
            Повторить пройденное
          </Link>
        )}
      </div>

      <ol className="mt-8 grid gap-x-8 md:grid-cols-2">
        {lessons.map((lesson, index) => {
          const score = progress.grammar[lesson.id]
          return (
            <li key={lesson.id} className="min-w-0 border-b border-grid">
              <Link
                to={`/grammar/${lesson.id}`}
                className="flex h-full items-center gap-4 py-3 hover:text-pen"
              >
                <span className="w-7 shrink-0 text-right font-display text-lg text-soft tabular-nums">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg leading-snug font-semibold">
                    {lesson.title}
                  </span>
                  <span lang="en" className="block truncate text-sm text-soft">
                    {lesson.sample}
                  </span>
                </span>
                {score !== undefined && (
                  <span
                    className={`shrink-0 text-sm font-medium tabular-nums ${
                      isPassed(progress, lesson) ? 'text-ok' : 'text-margin'
                    }`}
                  >
                    {score}%
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ol>
    </>
  )
}
