import { Link } from 'react-router-dom'
import WordMap from '../components/WordMap'
import { lessons, nextLesson } from '../lib/grammar'
import { plural, pluralWords } from '../lib/plural'
import { countLevels, streak, useProgress } from '../lib/progress'
import { planToday, portionSize } from '../lib/session'
import { allWords } from '../lib/words'

export default function HomePage() {
  const progress = useProgress()
  const plan = planToday(progress)
  const levels = countLevels(progress, allWords)
  const days = streak(progress)
  const lesson = nextLesson(progress)
  const isStart = levels.new === allWords.length
  const isDone = plan.fresh === 0 && plan.review === 0
  const more = Math.min(portionSize(progress), levels.new)

  const parts = [
    plan.fresh > 0 && plural(plan.fresh, 'новое слово', 'новых слова', 'новых слов'),
    plan.review > 0 && `${plan.review} на повторение`,
  ].filter(Boolean)

  const title = isStart
    ? `1000 слов — это 1000 клеток. Закрасьте первые ${plan.fresh}`
    : isDone
      ? 'На сегодня всё готово'
      : `Сегодня ${parts.join(' и ')}`

  const note = isStart
    ? 'Узнаёте слово, слышите его, вставляете в предложение и пишете сами. Дальше приложение напомнит о нём, когда пора повторить.'
    : isDone
      ? plan.tomorrow > 0
        ? `Завтра повторим ${pluralWords(plan.tomorrow)}.`
        : 'Можно взять ещё слова или закрепить пройденное в играх.'
      : null

  return (
    <>
      <section>
        <h1 className="max-w-2xl text-3xl sm:text-5xl">{title}</h1>
        {note && <p className="mt-4 max-w-xl text-lg text-soft">{note}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!isDone && (
            <Link to="/study" className="btn btn-primary px-8 text-lg">
              Начать занятие
            </Link>
          )}
          {isDone && more > 0 && (
            <Link to="/study" className="btn btn-primary">
              Взять ещё {pluralWords(more)}
            </Link>
          )}
          {!isStart && (
            <Link to="/games" className="btn">
              Поиграть
            </Link>
          )}
        </div>
        {lesson && (
          <p className="mt-5">
            <Link
              to={`/grammar/${lesson.id}`}
              className="inline-flex min-h-11 items-center text-pen underline decoration-grid decoration-2 underline-offset-4 hover:decoration-pen"
            >
              Грамматика, урок {lessons.indexOf(lesson) + 1}: {lesson.title}
            </Link>
          </p>
        )}
      </section>

      <section className="mt-10 sm:mt-14">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="text-xl">
            Выучено {levels.known} из {allWords.length}
          </h2>
          <p className="text-soft">
            {[
              levels.learning > 0 && `в работе ${levels.learning}`,
              days > 1 && `${plural(days, 'день', 'дня', 'дней')} подряд`,
            ]
              .filter(Boolean)
              .join(', ')}
          </p>
        </div>
        <WordMap progress={progress} />
      </section>
    </>
  )
}
