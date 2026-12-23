import { useSyncExternalStore } from 'react'
import { STEP_KINDS, type StepKind } from './steps'
import { allWords, getWord, type Word } from './words'

/**
 * Весь прогресс живёт в localStorage этого браузера.
 * Каждое слово проходит ступени: чем выше ступень, тем реже повторение.
 */
const STORAGE_KEY = 'english-lang:progress'
const INTERVALS = [0, 1, 2, 4, 8, 16, 32]
const MAX_STEP = INTERVALS.length - 1
/** С этой ступени (повтор раз в 8 дней и реже) слово считается выученным. */
const KNOWN_STEP = 4

export interface WordProgress {
  step: number
  /** Номер дня, с которого слово пора повторить. */
  due: number
  misses: number
}

export type Theme = 'system' | 'light' | 'dark'

export interface Settings {
  goal: number
  accent: 'en-GB' | 'en-US'
  /** Имя голоса браузера; пустая строка — лучший из доступных. */
  voice: string
  slow: boolean
  autoplay: boolean
  theme: Theme
}

const DAY_FIELDS = ['learned', 'reviewed', 'grammar', 'reading', 'games'] as const

/** Что сделано за день: слова считаются поштучно, остальное — законченными заданиями. */
export type DayLog = Record<(typeof DAY_FIELDS)[number], number>

/** Незаконченное занятие: позволяет закрыть вкладку и продолжить с того же места. */
export interface SavedSession {
  day: number
  topic: string | null
  queue: [wordId: string, kind: StepKind][]
  missed: string[]
  finished: number
  total: number
}

export interface TestResult {
  day: number
  percent: number
}

export interface Progress {
  version: 1
  words: Record<string, WordProgress>
  days: Record<string, DayLog>
  records: Record<string, number>
  /** Лучшие результаты уроков и текстов в процентах. */
  grammar: Record<string, number>
  reading: Record<string, number>
  tests: TestResult[]
  session: SavedSession | null
  settings: Settings
}

export type Level = 'new' | 'learning' | 'known'

export const GOALS = [5, 10, 15, 20, 30]

const emptyDay = (): DayLog => ({ learned: 0, reviewed: 0, grammar: 0, reading: 0, games: 0 })

const emptyProgress = (): Progress => ({
  version: 1,
  words: {},
  days: {},
  records: {},
  grammar: {},
  reading: {},
  tests: [],
  session: null,
  settings: {
    goal: 10,
    accent: 'en-GB',
    voice: '',
    slow: false,
    autoplay: true,
    theme: 'system',
  },
})

export const dayNumber = (date = new Date()) =>
  Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / 86_400_000)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const count = (value: unknown, max = Number.MAX_SAFE_INTEGER) =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(Math.floor(value), 0), max)
    : 0

const parseScores = (value: unknown) => {
  const scores: Record<string, number> = {}
  if (!isRecord(value)) return scores
  for (const [id, raw] of Object.entries(value)) {
    if (typeof raw === 'number') scores[id] = count(raw, 100)
  }
  return scores
}

const parseSession = (value: unknown): SavedSession | null => {
  if (!isRecord(value) || !Array.isArray(value.queue)) return null
  const queue = value.queue.filter(
    (item): item is [string, StepKind] =>
      Array.isArray(item) && Boolean(getWord(item[0])) && STEP_KINDS.includes(item[1]),
  )
  if (queue.length === 0) return null
  return {
    day: count(value.day),
    topic: typeof value.topic === 'string' ? value.topic : null,
    queue,
    missed: Array.isArray(value.missed) ? value.missed.filter((id) => getWord(id)) : [],
    finished: count(value.finished),
    total: Math.max(count(value.total), queue.length),
  }
}

/** Приводит сохранённые или импортированные данные к верной форме. null — это не наш файл. */
export const parseProgress = (value: unknown): Progress | null => {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.words)) return null

  const result = emptyProgress()

  for (const [id, raw] of Object.entries(value.words)) {
    if (!getWord(id) || !isRecord(raw)) continue
    const step = count(raw.step, MAX_STEP)
    if (step > 0) result.words[id] = { step, due: count(raw.due), misses: count(raw.misses) }
  }
  if (isRecord(value.days)) {
    for (const [day, raw] of Object.entries(value.days)) {
      if (/^\d+$/.test(day) && isRecord(raw)) {
        const log = emptyDay()
        for (const field of DAY_FIELDS) log[field] = count(raw[field])
        result.days[day] = log
      }
    }
  }
  if (isRecord(value.records)) {
    for (const [game, raw] of Object.entries(value.records)) {
      if (typeof raw === 'number' && raw > 0) result.records[game] = count(raw)
    }
  }
  result.grammar = parseScores(value.grammar)
  result.reading = parseScores(value.reading)
  if (Array.isArray(value.tests)) {
    result.tests = value.tests
      .filter(isRecord)
      .map((test) => ({ day: count(test.day), percent: count(test.percent, 100) }))
  }
  result.session = parseSession(value.session)
  if (isRecord(value.settings)) {
    const { goal, accent, voice, slow, autoplay, theme } = value.settings
    if (GOALS.includes(goal as number)) result.settings.goal = goal as number
    if (accent === 'en-US') result.settings.accent = accent
    if (typeof voice === 'string') result.settings.voice = voice
    if (theme === 'light' || theme === 'dark') result.settings.theme = theme
    if (typeof slow === 'boolean') result.settings.slow = slow
    if (typeof autoplay === 'boolean') result.settings.autoplay = autoplay
  }
  return result
}

const load = (): Progress => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return (raw && parseProgress(JSON.parse(raw))) || emptyProgress()
  } catch {
    return emptyProgress()
  }
}

let state = load()
let canSave = true
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

const commit = (next: Progress) => {
  state = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    canSave = true
  } catch {
    canSave = false
  }
  notify()
}

// Вторая открытая вкладка не должна затирать прогресс первой.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    state = load()
    notify()
  }
})

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const getProgress = () => state
export const useProgress = () => useSyncExternalStore(subscribe, getProgress)
export const useCanSave = () => useSyncExternalStore(subscribe, () => canSave)

const logToday = (patch: Partial<DayLog>): Record<string, DayLog> => {
  const log = { ...todayLog(state) }
  for (const field of DAY_FIELDS) log[field] += patch[field] ?? 0
  return { ...state.days, [String(dayNumber())]: log }
}

const withWord = (id: string, step: number, dueIn: number, missed: boolean) => ({
  ...state.words,
  [id]: {
    step,
    due: dayNumber() + dueIn,
    misses: (state.words[id]?.misses ?? 0) + (missed ? 1 : 0),
  },
})

/** Новое слово пройдено на занятии. */
export const learnWord = (id: string, missed: boolean) => {
  if (state.words[id]) return
  commit({ ...state, words: withWord(id, 1, INTERVALS[1], missed), days: logToday({ learned: 1 }) })
}

/** «Уже знаю»: слово сразу выучено, проверим его через 8 дней. */
export const markKnown = (id: string) =>
  commit({ ...state, words: withWord(id, KNOWN_STEP, INTERVALS[KNOWN_STEP], false) })

/** Повторение на занятии: верно — на ступень выше, с ошибкой — на две ниже. */
export const reviewWord = (id: string, correct: boolean) => {
  const current = state.words[id]
  if (!current) return
  const step = correct ? Math.min(current.step + 1, MAX_STEP) : Math.max(current.step - 2, 1)
  commit({
    ...state,
    words: withWord(id, step, correct ? INTERVALS[step] : 1, !correct),
    days: logToday({ reviewed: 1 }),
  })
}

/**
 * Ответ в игре. Новые слова игра не засчитывает: угадать — не значит выучить.
 * Верный ответ закрывает повторение, если оно уже подошло; ошибка назначает его на сегодня.
 */
export const answerInGame = (id: string, correct: boolean) => {
  const current = state.words[id]
  if (!current) return
  const isDue = current.due <= dayNumber()
  if (correct && isDue) reviewWord(id, true)
  if (!correct && !isDue) {
    commit({ ...state, words: withWord(id, Math.max(current.step - 1, 1), 0, true) })
  }
}

/** Сохраняет рекорд и сообщает, побит ли он. */
export const saveRecord = (game: string, value: number, better: 'higher' | 'lower') => {
  const previous = state.records[game]
  const isRecordBroken =
    value > 0 &&
    (previous === undefined || (better === 'higher' ? value > previous : value < previous))
  if (isRecordBroken) commit({ ...state, records: { ...state.records, [game]: value } })
  return isRecordBroken
}

/** Закончены упражнения урока или, без аргумента, смешанное повторение. */
export const finishGrammar = (lesson?: { id: string; percent: number }) =>
  commit({
    ...state,
    grammar: lesson
      ? { ...state.grammar, [lesson.id]: Math.max(state.grammar[lesson.id] ?? 0, lesson.percent) }
      : state.grammar,
    days: logToday({ grammar: 1 }),
  })

/** Ответили на вопросы к тексту. */
export const finishReading = (id: string, percent: number) =>
  commit({
    ...state,
    reading: { ...state.reading, [id]: Math.max(state.reading[id] ?? 0, percent) },
    days: logToday({ reading: 1 }),
  })

export const finishGame = () => commit({ ...state, days: logToday({ games: 1 }) })

export const finishTest = (percent: number) =>
  commit({ ...state, tests: [...state.tests, { day: dayNumber(), percent }] })

export const saveSession = (session: SavedSession | null) => {
  if (session || state.session) commit({ ...state, session })
}

/** Незаконченное занятие. Вчерашнее не продолжаем: за ночь подошли новые повторения. */
export const activeSession = (progress: Progress) =>
  progress.session?.day === dayNumber() ? progress.session : null

export const updateSettings = (patch: Partial<Settings>) =>
  commit({ ...state, settings: { ...state.settings, ...patch } })

export const replaceProgress = (next: Progress) => commit(next)
export const resetProgress = () => commit({ ...emptyProgress(), settings: state.settings })

export const levelOf = (progress: Progress, id: string): Level => {
  const step = progress.words[id]?.step ?? 0
  if (step === 0) return 'new'
  return step >= KNOWN_STEP ? 'known' : 'learning'
}

export const isHard = (progress: Progress, id: string) =>
  (progress.words[id]?.misses ?? 0) >= 2 && levelOf(progress, id) !== 'known'

export const countLevels = (progress: Progress, words: readonly Word[]) => {
  const result: Record<Level, number> = { new: 0, learning: 0, known: 0 }
  for (const word of words) result[levelOf(progress, word.id)] += 1
  return result
}

/** Слова, которые пора повторить; самые просроченные — первыми. */
export const dueWords = (progress: Progress, words: readonly Word[] = allWords, day = dayNumber()) =>
  words
    .filter((word) => (progress.words[word.id]?.due ?? Infinity) <= day)
    .sort((left, right) => progress.words[left.id].due - progress.words[right.id].due)

export const newWords = (progress: Progress, words: readonly Word[] = allWords) =>
  words.filter((word) => !progress.words[word.id])

export const todayLog = (progress: Progress): DayLog =>
  progress.days[String(dayNumber())] ?? emptyDay()

/** Семь дней текущей недели, с понедельника. */
export const thisWeek = (progress: Progress) => {
  const today = dayNumber()
  // День 0 (1 января 1970) — четверг.
  const monday = today - ((today + 3) % 7)
  return ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((name, index) => ({
    name,
    active: Boolean(progress.days[String(monday + index)]),
    isToday: monday + index === today,
  }))
}

/** Дни подряд. Сегодняшний ещё не пройденный день серию не рвёт. */
export const streak = (progress: Progress) => {
  const today = dayNumber()
  let day = progress.days[String(today)] ? today : today - 1
  let length = 0
  while (progress.days[String(day)]) {
    length += 1
    day -= 1
  }
  return length
}
