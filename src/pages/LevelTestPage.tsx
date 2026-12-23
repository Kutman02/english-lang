import { useState } from 'react'
import Exercise from '../components/Exercise'
import GrammarExercise from '../components/GrammarExercise'
import NextStep from '../components/NextStep'
import SessionBar from '../components/SessionBar'
import { lessons, type Drill } from '../lib/grammar'
import { finishTest, useProgress } from '../lib/progress'
import { shuffle, topics, type Word } from '../lib/words'

type Question = { type: 'word'; word: Word; kind: 'en-ru' | 'gap' } | { type: 'rule'; drill: Drill }

const WORDS = 18
const RULES = 12

/** Слова из разных тем и правила из разных уроков, чтобы проверить уровень целиком. */
const makeQuestions = (): Question[] => {
  const words = shuffle(topics)
    .slice(0, WORDS)
    .map((topic, index): Question => ({
      type: 'word',
      word: shuffle(topic.words)[0],
      kind: index % 2 === 0 ? 'en-ru' : 'gap',
    }))
  const rules = shuffle(lessons)
    .slice(0, RULES)
    .map((lesson): Question => ({
      type: 'rule',
      drill: shuffle(lesson.drills.filter((drill) => drill.kind === 'choose'))[0],
    }))
  return shuffle([...words, ...rules])
}

const verdict = (percent: number) => {
  if (percent < 40) return 'Это начало пути. Идите по плану каждый день, и результат вырастет.'
  if (percent < 75) return 'Основа уже есть. Продолжайте план: он закроет пробелы.'
  if (percent < 90) return 'Вы уверенно держитесь на уровне Elementary.'
  return 'Elementary освоен. Можно браться за материалы уровня Pre-Intermediate.'
}

export default function LevelTestPage() {
  const { tests } = useProgress()
  const [stage, setStage] = useState<'intro' | 'test' | 'done'>('intro')
  const [questions, setQuestions] = useState(makeQuestions)
  const [index, setIndex] = useState(0)
  const [right, setRight] = useState({ word: 0, rule: 0 })

  if (stage === 'intro') {
    return (
      <>
        <SessionBar exitTo="/" />
        <h1 className="text-3xl sm:text-4xl">Проверка уровня</h1>
        <p className="mt-4 text-lg">
          {WORDS + RULES} вопросов: слова из разных тем и правила из разных уроков. На расписание
          повторений ответы не влияют.
        </p>
        <p className="mt-3 text-lg text-soft">
          Пройдите сейчас, а потом раз в пару недель, чтобы видеть, как растёт результат.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-8 min-h-14 w-full text-lg sm:w-auto sm:px-8"
          onClick={() => setStage('test')}
        >
          Начать проверку
        </button>
        <History tests={tests} />
      </>
    )
  }

  if (stage === 'done') {
    const percent = tests.at(-1)?.percent ?? 0
    return (
      <section className="pt-8 sm:pt-14">
        <h1 className="text-3xl sm:text-4xl">Ваш результат: {percent}%</h1>
        <p className="mt-3 text-lg text-soft">{verdict(percent)}</p>
        <p className="mt-3 text-lg">
          Слова: {right.word} из {WORDS}. Грамматика: {right.rule} из {RULES}.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <NextStep />
          <button
            type="button"
            className="btn"
            onClick={() => {
              setQuestions(makeQuestions())
              setIndex(0)
              setRight({ word: 0, rule: 0 })
              setStage('test')
            }}
          >
            Пройти ещё раз
          </button>
        </div>
        <History tests={tests} />
      </section>
    )
  }

  const question = questions[index]

  const handleNext = (correct: boolean) => {
    const next = correct ? { ...right, [question.type]: right[question.type] + 1 } : right
    setRight(next)
    if (index + 1 < questions.length) {
      setIndex(index + 1)
      return
    }
    finishTest(Math.round(((next.word + next.rule) / questions.length) * 100))
    setStage('done')
  }

  return (
    <>
      <SessionBar exitTo="/" share={index / questions.length}>
        {index + 1} из {questions.length}
      </SessionBar>
      {question.type === 'word' ? (
        <Exercise key={index} word={question.word} kind={question.kind} onNext={handleNext} />
      ) : (
        <GrammarExercise key={index} drill={question.drill} onNext={handleNext} />
      )}
    </>
  )
}

const formatDay = (day: number) =>
  new Date(day * 86_400_000).toLocaleDateString('ru', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })

function History({ tests }: { tests: { day: number; percent: number }[] }) {
  if (tests.length === 0) return null

  return (
    <>
      <h2 className="mt-10 text-xl">Прошлые проверки</h2>
      <ol className="mt-3 grid gap-3">
        {tests
          .slice(-6)
          .reverse()
          .map((test, index) => (
            <li key={index} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3">
              <span>{formatDay(test.day)}</span>
              <span className="h-3 overflow-hidden rounded-full bg-grid">
                <span
                  className="block h-full rounded-full bg-pen"
                  style={{ width: `${test.percent}%` }}
                />
              </span>
              <span className="text-right tabular-nums">{test.percent}%</span>
            </li>
          ))}
      </ol>
    </>
  )
}
