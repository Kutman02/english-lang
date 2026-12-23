import { canSpeak } from './speech'
import type { ExerciseKind } from './session'
import type { Progress } from './progress'
import { allWords, getTopic, sentenceTokens, type Word } from './words'

export interface Game {
  id: string
  title: string
  about: string
  /** Упражнения для игр-викторин; у «Пар» и «Спринта» свои экраны. */
  kinds?: ExerciseKind[]
  rounds?: number
  record?: { better: 'higher' | 'lower'; label: (value: number) => string }
}

export const games: Game[] = [
  {
    id: 'match',
    title: 'Пары',
    about: 'Соедините английские слова с переводом как можно быстрее.',
    record: { better: 'lower', label: (value) => `лучшее время ${value} с` },
  },
  {
    id: 'sprint',
    title: 'Спринт',
    about: '60 секунд: верный перевод или нет?',
    record: { better: 'higher', label: (value) => `рекорд ${value}` },
  },
  {
    id: 'choose',
    title: 'Выбор перевода',
    about: 'Четыре варианта, один верный. То с английского, то с русского.',
    kinds: ['en-ru', 'ru-en'],
    rounds: 15,
  },
  {
    id: 'listen',
    title: 'На слух',
    about: 'Слово звучит, но не показано. Выберите, что услышали.',
    kinds: ['listen'],
    rounds: 12,
  },
  {
    id: 'gap',
    title: 'Пропуск',
    about: 'В предложении не хватает слова. Вставьте подходящее.',
    kinds: ['gap'],
    rounds: 12,
  },
  {
    id: 'build',
    title: 'Собери предложение',
    about: 'Поставьте английские слова в правильном порядке.',
    kinds: ['build'],
    rounds: 8,
  },
  {
    id: 'type',
    title: 'Напиши слово',
    about: 'Видите перевод и пишете слово по-английски сами.',
    kinds: ['type'],
    rounds: 10,
  },
]

export const isAvailable = (game: Game) => game.id !== 'listen' || canSpeak

export const MINE = 'mine'
/** Меньше слов — в играх пришлось бы повторять одни и те же. */
export const MINE_MIN = 12

export const myWords = (progress: Progress) => allWords.filter((word) => progress.words[word.id])

/** Набор слов из адреса страницы; неизвестный или слишком маленький заменяется обычным. */
export const resolveSet = (progress: Progress, requested: string | null) => {
  const mine = myWords(progress)
  const topic = getTopic(requested)
  if (topic) return { id: topic.id, words: topic.words }
  if (mine.length >= MINE_MIN) return { id: MINE, words: mine }
  const first = getTopic('basics')
  return { id: 'basics', words: first?.words ?? allWords }
}

export const fitsGame = (game: Game, word: Word) => {
  if (!game.kinds?.includes('build')) return true
  const length = sentenceTokens(word.example).length
  return length >= 4 && length <= 9
}
