import { canSpeak } from './speech'
import { dayNumber, dueWords, newWords, todayLog, type Progress } from './progress'
import { allWords, shuffle, type Topic, type Word } from './words'

export type ExerciseKind = 'en-ru' | 'ru-en' | 'listen' | 'gap' | 'type' | 'build'
export type StepKind = 'intro' | ExerciseKind

export interface Step {
  word: Word
  kind: StepKind
}

export interface Session {
  queue: Step[]
  /** Запасные слова: заменяют те, что отмечены «Уже знаю». */
  spare: Word[]
}

const REVIEW_LIMIT = 20
const GROUP_SIZE = 5

/** После знакомства слово нужно узнать, вспомнить и написать. */
export const practiceSteps = (word: Word): Step[] => [
  { word, kind: 'en-ru' },
  { word, kind: 'gap' },
  { word, kind: 'type' },
]

const reviewKind = (step: number): ExerciseKind => {
  if (step <= 1) return 'ru-en'
  if (step === 2) return canSpeak ? 'listen' : 'gap'
  return 'type'
}

/** Сколько новых слов дать: остаток дневной нормы, а если она выполнена — ещё одна порция. */
export const portionSize = (progress: Progress) => {
  const { goal } = progress.settings
  const left = goal - todayLog(progress).learned
  return left > 0 ? left : goal
}

export const planToday = (progress: Progress) => {
  const { goal } = progress.settings
  const learned = todayLog(progress).learned
  return {
    fresh: Math.min(Math.max(goal - learned, 0), newWords(progress).length),
    review: dueWords(progress).length,
    tomorrow: dueWords(progress, allWords, dayNumber() + 1).length,
  }
}

export const buildSession = (progress: Progress, topic?: Topic, reviewOnly = false): Session => {
  const words = topic?.words ?? allWords
  const review: Step[] = shuffle(dueWords(progress, words).slice(0, REVIEW_LIMIT)).map((word) => ({
    word,
    kind: reviewKind(progress.words[word.id].step),
  }))

  const candidates = reviewOnly ? [] : newWords(progress, words)
  const size = portionSize(progress)
  const fresh = candidates.slice(0, size)
  const learning: Step[] = []

  for (let start = 0; start < fresh.length; start += GROUP_SIZE) {
    const group = fresh.slice(start, start + GROUP_SIZE)
    learning.push(...group.map((word): Step => ({ word, kind: 'intro' })))
    for (const kind of ['en-ru', 'gap', 'type'] as const) {
      learning.push(...shuffle(group).map((word): Step => ({ word, kind })))
    }
  }

  return { queue: [...review, ...learning], spare: candidates.slice(size) }
}
