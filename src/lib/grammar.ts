import type { Progress } from './progress'
import { normalizeAnswer, shuffle } from './words'

export type RuleBlock =
  | { kind: 'text'; text: string }
  | { kind: 'table'; rows: string[][] }
  | { kind: 'examples'; items: { en: string; ru: string }[] }

export interface Drill {
  id: string
  /** question — вопрос к тексту с тремя вариантами ответа. */
  kind: 'choose' | 'type' | 'build' | 'question'
  /** Предложение с пропуском ___ или целое, если его надо собрать. */
  sentence: string
  /** Для choose и question: первый верный, остальные нет. Для type: все верные. */
  answers: string[]
  ru: string
  why: string
}

export interface Lesson {
  id: string
  title: string
  sample: string
  rule: RuleBlock[]
  drills: Drill[]
}

const files = import.meta.glob<string>('../data/grammar/*.txt', {
  eager: true,
  import: 'default',
  query: '?raw',
})

const parseRule = (lines: string[]) => {
  const blocks: RuleBlock[] = []
  for (const line of lines) {
    const last = blocks.at(-1)
    if (line.startsWith('| ')) {
      const row = line.slice(2).split(' | ')
      if (last?.kind === 'table') last.rows.push(row)
      else blocks.push({ kind: 'table', rows: [row] })
    } else if (line.startsWith('+ ')) {
      const [en, ru] = line.slice(2).split(' | ')
      if (last?.kind === 'examples') last.items.push({ en, ru })
      else blocks.push({ kind: 'examples', items: [{ en, ru }] })
    } else if (line.trim()) {
      blocks.push({ kind: 'text', text: line })
    }
  }
  return blocks
}

const parseDrill = (line: string, id: string): Drill => {
  const cells = line.slice(2).split(' | ')
  if (line.startsWith('~')) {
    const [sentence, ru, why] = cells
    return { id, kind: 'build', sentence, answers: [], ru, why }
  }
  const [sentence, answers, ru, why] = cells
  const kind = line.startsWith('?') ? 'choose' : 'type'
  return { id, kind, sentence, answers: answers.split(' / '), ru, why }
}

const parseLesson = (path: string, source: string): Lesson => {
  const id = path.replace(/^.*\/\d+-/, '').replace(/\.txt$/, '')
  const [rule, practice] = source.trim().split('\n---\n')
  const [title, sample, ...lines] = rule.split('\n')
  return {
    id,
    title: title.slice(2),
    sample: sample.slice(2),
    rule: parseRule(lines),
    drills: practice
      .split('\n')
      .filter(Boolean)
      .map((line, index) => parseDrill(line, `${id}-${index}`)),
  }
}

export const lessons: Lesson[] = Object.entries(files)
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([path, source]) => parseLesson(path, source))

/** С этого результата урок считается пройденным. */
export const PASS_PERCENT = 75
const REVIEW_SIZE = 12

export const getLesson = (id: string | undefined) => lessons.find((lesson) => lesson.id === id)

export const isPassed = (progress: Progress, lesson: Lesson) =>
  (progress.grammar[lesson.id] ?? 0) >= PASS_PERCENT

export const passedLessons = (progress: Progress) =>
  lessons.filter((lesson) => isPassed(progress, lesson))

export const nextLesson = (progress: Progress) =>
  lessons.find((lesson) => !isPassed(progress, lesson))

export const reviewDrills = (progress: Progress) =>
  shuffle(passedLessons(progress).flatMap((lesson) => lesson.drills)).slice(0, REVIEW_SIZE)

/** Делит предложение на части до и после пропуска; подсказка в скобках идёт отдельно. */
export const splitDrill = (drill: Drill) => {
  const note = /\s*\(([^)]*)\)/.exec(drill.sentence)
  const [before, after = ''] = drill.sentence.replace(note?.[0] ?? '', '').split('___')
  return { before, note: note?.[1] ?? '', after }
}

/** Готовое верное предложение. */
export const solvedSentence = (drill: Drill) => {
  if (drill.kind === 'build') return drill.sentence
  if (drill.kind === 'question') return drill.answers[0]
  const { before, after } = splitDrill(drill)
  const answer = drill.answers[0] === '—' ? '' : drill.answers[0]
  return `${before}${answer}${after}`.replace(/\s+/g, ' ').trim()
}

export const isRightAnswer = (drill: Drill, typed: string) =>
  drill.answers.some((answer) => normalizeAnswer(answer) === normalizeAnswer(typed))
