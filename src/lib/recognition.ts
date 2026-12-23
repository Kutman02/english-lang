/** Распознавание речи браузером. В Chrome и Edge звук обрабатывает сервер их разработчика. */

interface RecognitionEvent extends Event {
  results: { length: number; [index: number]: { length: number; [index: number]: { transcript: string } } }
}

interface Recognition {
  lang: string
  maxAlternatives: number
  onresult: ((event: RecognitionEvent) => void) | null
  onerror: ((event: Event & { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}

type RecognitionConstructor = new () => Recognition

const browser = window as unknown as {
  SpeechRecognition?: RecognitionConstructor
  webkitSpeechRecognition?: RecognitionConstructor
}
const Recognizer = browser.SpeechRecognition ?? browser.webkitSpeechRecognition

export const canRecognize = Recognizer !== undefined

export type HeardResult = { variants: string[] } | { error: string }

const errorText: Record<string, string> = {
  'not-allowed': 'Нет доступа к микрофону. Разрешите его в настройках браузера для этого сайта.',
  'service-not-allowed': 'Браузер не разрешает распознавание речи на этом сайте.',
  'audio-capture': 'Микрофон не найден. Проверьте, подключён ли он.',
  network: 'Для распознавания речи нужен интернет.',
}

/** Слушает одну фразу. Возвращает функцию отмены. */
export const listen = (lang: string, onDone: (result: HeardResult) => void) => {
  if (!Recognizer) return () => undefined
  const recognizer = new Recognizer()
  let result: HeardResult = { error: 'Ничего не слышно. Скажите чуть громче.' }
  let cancelled = false

  recognizer.lang = lang
  recognizer.maxAlternatives = 3
  recognizer.onresult = (event) => {
    const phrase = event.results[0]
    result = {
      variants: Array.from({ length: phrase.length }, (_, index) => phrase[index].transcript),
    }
  }
  recognizer.onerror = (event) => {
    if (errorText[event.error]) result = { error: errorText[event.error] }
  }
  recognizer.onend = () => {
    if (!cancelled) onDone(result)
  }
  recognizer.start()

  return () => {
    cancelled = true
    recognizer.abort()
  }
}

const NUMBERS =
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(
    ' ',
  )
const TENS: Record<string, string> = {
  30: 'thirty',
  40: 'forty',
  50: 'fifty',
  60: 'sixty',
  70: 'seventy',
  80: 'eighty',
  90: 'ninety',
}

/** Распознаватель пишет «7» и «TV», а в примере «seven» и «TV»: приводим к одному виду. */
const spokenWords = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\bcan't\b/g, 'can not')
    .replace(/\bcannot\b/g, 'can not')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/n't\b/g, ' not')
    .replace(/'m\b/g, ' am')
    .replace(/'re\b/g, ' are')
    .replace(/'ll\b/g, ' will')
    .replace(/'s\b/g, ' is')
    .replace(/\d+/g, (digits) => NUMBERS[Number(digits)] ?? TENS[digits] ?? digits)
    .replace(/[^\p{L}\d\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)

const PASS_SHARE = 0.8

/** Сравнивает сказанное с образцом: какие слова образца прозвучали. */
export const compareSpeech = (expected: string, variants: string[]) => {
  const tokens = expected.split(' ')
  const attempts = variants.map((variant) => {
    const heard = spokenWords(variant)
    const words = tokens.map((text) => {
      const ok = spokenWords(text).every((part) => {
        const position = heard.indexOf(part)
        if (position >= 0) heard.splice(position, 1)
        return position >= 0
      })
      return { text, ok }
    })
    return { words, share: words.filter((word) => word.ok).length / words.length }
  })
  const best = attempts.reduce((left, right) => (right.share > left.share ? right : left))
  return { words: best.words, passed: best.share >= PASS_SHARE }
}
