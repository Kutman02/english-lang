export interface Word {
  /** Английское слово. Уникально, поэтому служит и ключом прогресса. */
  id: string
  ipa: string
  ru: string
  example: string
  exampleRu: string
  topicId: string
}

export interface Topic {
  id: string
  title: string
  words: Word[]
}

const files = import.meta.glob<string>('../data/words/*.txt', {
  eager: true,
  import: 'default',
  query: '?raw',
})

const parseTopic = (path: string, source: string): Topic => {
  const id = path.replace(/^.*\/\d+-/, '').replace(/\.txt$/, '')
  const [heading, ...rows] = source.trim().split('\n')

  return {
    id,
    title: heading.replace(/^#\s*/, ''),
    words: rows.map((row) => {
      const [en, ipa, ru, example, exampleRu] = row.split('|')
      return { id: en, ipa, ru, example, exampleRu, topicId: id }
    }),
  }
}

export const topics: Topic[] = Object.entries(files)
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([path, source]) => parseTopic(path, source))

export const allWords: Word[] = topics.flatMap((topic) => topic.words)

const wordsById = new Map(allWords.map((word) => [word.id, word]))
const topicsById = new Map(topics.map((topic) => [topic.id, topic]))

export const getWord = (id: string) => wordsById.get(id)
export const getTopic = (id: string | null | undefined) =>
  id ? topicsById.get(id) : undefined

export const shuffle = <T,>(items: readonly T[]): T[] => {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

/** «часы (настенные); дом» → ['часы', 'дом'] */
const meanings = (word: Word) =>
  word.ru
    .replace(/\([^)]*\)/g, '')
    .toLowerCase()
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter(Boolean)

export const sharesMeaning = (left: Word, right: Word) => {
  const known = new Set(meanings(left))
  return meanings(right).some((meaning) => known.has(meaning))
}

/** Случайные слова, среди которых нет двух с одинаковым переводом. */
export const pickDistinct = (pool: readonly Word[], count: number, taken: Word[] = []) => {
  const picked: Word[] = []
  for (const candidate of shuffle(pool)) {
    if (picked.length === count) break
    const clashes = [...taken, ...picked].some(
      (word) => word.id === candidate.id || sharesMeaning(word, candidate),
    )
    if (!clashes) picked.push(candidate)
  }
  return picked
}

/** Правильное слово и три похожих по теме, в случайном порядке. */
export const makeOptions = (word: Word) =>
  shuffle([word, ...pickDistinct(getTopic(word.topicId)?.words ?? allWords, 3, [word])])

/** Делит пример на части до слова, само слово и после него. */
export const splitExample = (word: Word): [string, string, string] => {
  const escaped = word.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`(?<!\\p{L})${escaped}(?!\\p{L})`, 'iu').exec(word.example)
  if (!match) return [word.example, '', '']
  const end = match.index + match[0].length
  return [word.example.slice(0, match.index), match[0], word.example.slice(end)]
}

export const sentenceTokens = (sentence: string) => sentence.replace(/[.!?]+$/, '').split(' ')

export const normalizeAnswer = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[’‘`´]/g, "'")
    .toLowerCase()
    .replace(/[-\s]+/g, ' ')
    .replace(/[.!?]+$/, '')
    .trim()

export const searchWords = (query: string) => {
  const needle = query.trim().toLowerCase().replace(/ё/g, 'е')
  if (!needle) return []
  const rank = (word: Word) => {
    const en = word.id.toLowerCase()
    const ru = word.ru.toLowerCase().replace(/ё/g, 'е')
    if (en === needle) return 0
    if (en.startsWith(needle) || ru.startsWith(needle)) return 1
    return en.includes(needle) || ru.includes(needle) ? 2 : 3
  }
  return allWords
    .map((word) => ({ word, score: rank(word) }))
    .filter(({ score }) => score < 3)
    .sort((left, right) => left.score - right.score)
    .map(({ word }) => word)
}
