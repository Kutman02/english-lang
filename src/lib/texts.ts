import type { Drill } from './grammar'
import type { Progress } from './progress'

export interface Sentence {
  /** Имя говорящего, если это диалог. */
  speaker: string
  en: string
  ru: string
}

export interface ReadingText {
  id: string
  title: string
  titleEn: string
  sentences: Sentence[]
  questions: Drill[]
}

const files = import.meta.glob<string>('../data/texts/*.txt', {
  eager: true,
  import: 'default',
  query: '?raw',
})

const parseSentence = (line: string): Sentence => {
  const [source, ru] = line.split(' | ')
  const match = /^([A-Z][a-z]+): (.+)$/.exec(source)
  return match ? { speaker: match[1], en: match[2], ru } : { speaker: '', en: source, ru }
}

const parseText = (path: string, source: string): ReadingText => {
  const id = path.replace(/^.*\/\d+-/, '').replace(/\.txt$/, '')
  const [body, questions] = source.trim().split('\n---\n')
  const [title, titleEn, ...lines] = body.split('\n')
  return {
    id,
    title: title.slice(2),
    titleEn: titleEn.slice(2),
    sentences: lines.map(parseSentence),
    questions: questions.split('\n').map((line, index): Drill => {
      const [sentence, answers, why] = line.slice(2).split(' | ')
      return {
        id: `${id}-${index}`,
        kind: 'question',
        sentence,
        answers: answers.split(' / '),
        ru: '',
        why,
      }
    }),
  }
}

export const texts: ReadingText[] = Object.entries(files)
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([path, source]) => parseText(path, source))

export const getText = (id: string | undefined) => texts.find((text) => text.id === id)

/** Прочитанным считается текст, на вопросы которого уже ответили. */
export const isRead = (progress: Progress, text: ReadingText) =>
  progress.reading[text.id] !== undefined

export const nextText = (progress: Progress) => texts.find((text) => !isRead(progress, text))
