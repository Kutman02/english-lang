import { FiCheck } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import WordMap from '../components/WordMap'
import { lessons, passedLessons } from '../lib/grammar'
import { todayPlan, type PlanStep } from '../lib/plan'
import { plural } from '../lib/plural'
import { activeSession, countLevels, streak, thisWeek, useProgress } from '../lib/progress'
import { isRead, texts } from '../lib/texts'
import { allWords } from '../lib/words'

export default function HomePage() {
  const progress = useProgress()
  const plan = todayPlan(progress)
  const next = plan.find((step) => !step.done)
  const left = plan.filter((step) => !step.done).length
  const levels = countLevels(progress, allWords)
  const isStart = Object.keys(progress.days).length === 0 && !progress.session
  const isResuming = next?.id === 'words' && activeSession(progress) !== null

  return (
    <>
      <div className="grid gap-x-14 gap-y-10 md:grid-cols-[1fr_18rem]">
        <section>
          <h1 className="text-4xl sm:text-5xl">
            {isStart
              ? 'Начните с трёх шагов на сегодня'
              : left === 0
                ? 'План на сегодня выполнен'
                : left === plan.length
                  ? 'Ваш план на сегодня'
                  : left === 1
                    ? 'Остался последний шаг'
                    : 'Осталось два шага'}
          </h1>
          <p className="mt-3 max-w-xl text-lg text-soft">
            {isStart
              ? 'Каждый день здесь новый план: слова, правило или текст и одна игра. Выбирать ничего не нужно.'
              : left === 0
                ? 'Завтра будет новый. Если есть силы, возьмите ещё слов или прочитайте текст.'
                : 'Идите по порядку или начните с любого шага.'}
          </p>

          <ol className="mt-6 border border-grid bg-sheet">
            {plan.map((step) => (
              <li key={step.id} className="border-b border-grid last:border-b-0">
                <PlanRow step={step} isNext={step === next} />
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-wrap gap-3">
            {next ? (
              <Link to={next.to} className="btn btn-primary min-h-14 w-full px-8 text-lg sm:w-auto">
                {isResuming ? 'Продолжить' : 'Начать'}: {next.title}
              </Link>
            ) : (
              <>
                {levels.new > 0 && (
                  <Link to="/study" className="btn btn-primary">
                    Взять ещё слов
                  </Link>
                )}
                <Link to="/read" className="btn">
                  Почитать
                </Link>
              </>
            )}
          </div>
        </section>

        <aside className="grid content-start gap-8 sm:grid-cols-2 md:grid-cols-1">
          <Week days={thisWeek(progress)} streak={streak(progress)} />
          <section>
            <h2 className="text-xl">Путь до Elementary</h2>
            <ul className="mt-3 grid gap-3">
              <Track
                label="Слова"
                to="/words"
                value={levels.known + levels.learning}
                total={allWords.length}
              />
              <Track
                label="Грамматика"
                to="/grammar"
                value={passedLessons(progress).length}
                total={lessons.length}
              />
              <Track
                label="Тексты"
                to="/read"
                value={texts.filter((text) => isRead(progress, text)).length}
                total={texts.length}
              />
            </ul>
            <Link to="/level" className="mt-3 inline-flex min-h-11 items-center text-pen">
              Проверить уровень
              {progress.tests.length > 0 && ` (прошлый раз ${progress.tests.at(-1)?.percent}%)`}
            </Link>
          </section>
        </aside>
      </div>

      <section className="mt-12 sm:mt-16">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="text-xl">Тысяча слов, клетка за клеткой</h2>
          <p className="text-soft">
            Выучено {levels.known}, в работе {levels.learning}
          </p>
        </div>
        <WordMap progress={progress} />
      </section>
    </>
  )
}

function PlanRow({ step, isNext }: { step: PlanStep; isNext: boolean }) {
  return (
    <Link to={step.to} className="flex min-h-18 items-center gap-4 px-4 py-3 hover:bg-pen-tint">
      <span
        className={`flex size-7 shrink-0 items-center justify-center border-2 ${
          step.done ? 'border-pen bg-pen text-on-pen' : isNext ? 'border-pen' : 'border-grid'
        }`}
      >
        {step.done && <FiCheck className="size-5" aria-hidden="true" />}
        <span className="sr-only">{step.done ? 'Сделано' : 'Не сделано'}</span>
      </span>
      <span className="min-w-0">
        <span className="block font-display text-xl leading-snug font-semibold">{step.title}</span>
        <span className="block text-soft">{step.detail}</span>
      </span>
    </Link>
  )
}

function Week({ days, streak: length }: { days: ReturnType<typeof thisWeek>; streak: number }) {
  return (
    <section>
      <h2 className="text-xl">
        {length > 1 ? `${plural(length, 'день', 'дня', 'дней')} подряд` : 'Эта неделя'}
      </h2>
      <ol className="mt-3 grid max-w-72 grid-cols-7">
        {days.map((day) => (
          <li key={day.name} className="text-center text-sm">
            <span
              className={`-mr-px block aspect-square border ${
                day.active ? 'border-pen bg-pen' : 'border-grid bg-sheet'
              }`}
            />
            <span className={day.isToday ? 'font-bold' : 'text-soft'}>{day.name}</span>
            <span className="sr-only">{day.active ? ': занимались' : ': не занимались'}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Track({
  label,
  to,
  value,
  total,
}: {
  label: string
  to: string
  value: number
  total: number
}) {
  return (
    <li>
      <Link to={to} className="block hover:text-pen">
        <span className="flex justify-between gap-3">
          <span>{label}</span>
          <span className="text-soft tabular-nums">
            {value} из {total}
          </span>
        </span>
        <span className="mt-1 block h-2 overflow-hidden rounded-full bg-grid">
          <span
            className="block h-full rounded-full bg-pen"
            style={{ width: `${(value / total) * 100}%` }}
          />
        </span>
      </Link>
    </li>
  )
}
