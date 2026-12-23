import { useSyncExternalStore } from 'react'
import { getProgress, type Settings } from './progress'

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

// Шуточные голоса macOS: учить по ним произношение нельзя.
const NOVELTY =
  /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i

const quality = (voice: SpeechSynthesisVoice) => {
  if (/natural|premium|enhanced|siri/i.test(voice.name)) return 3
  if (/google/i.test(voice.name)) return 2
  return /daniel|serena|kate|martha|arthur|samantha|ava|allison|susan|aaron|nicky/i.test(voice.name)
    ? 1
    : 0
}

// Chrome отдаёт список голосов не сразу, поэтому храним его и обновляем по событию.
let voices: SpeechSynthesisVoice[] = canSpeak ? window.speechSynthesis.getVoices() : []

const subscribe = (listener: () => void) => {
  if (!canSpeak) return () => undefined
  window.speechSynthesis.addEventListener?.('voiceschanged', listener)
  return () => window.speechSynthesis.removeEventListener?.('voiceschanged', listener)
}
subscribe(() => {
  voices = window.speechSynthesis.getVoices()
})

export const useVoices = () => useSyncExternalStore(subscribe, () => voices)

/** Подходящие голоса, лучшие первыми. */
export const voicesFor = (list: SpeechSynthesisVoice[], accent: Settings['accent']) =>
  list
    .filter((voice) => voice.lang.replace('_', '-') === accent && !NOVELTY.test(voice.name))
    .sort((left, right) => quality(right) - quality(left))

const makeUtterance = (text: string) => {
  const { accent, voice: chosen, slow } = getProgress().settings
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = accent
  utterance.rate = slow ? 0.65 : 0.95
  const suitable = voicesFor(voices, accent)
  const voice = suitable.find((item) => item.name === chosen) ?? suitable[0]
  if (voice) utterance.voice = voice
  return utterance
}

// Номер запуска: после новой озвучки или остановки старая очередь не должна продолжаться.
let run = 0

export const stopSpeaking = () => {
  run += 1
  if (canSpeak) window.speechSynthesis.cancel()
}

export const speak = (text: string) => {
  if (!canSpeak) return
  stopSpeaking()
  window.speechSynthesis.speak(makeUtterance(text))
}

/** Читает предложения подряд и сообщает, какое звучит сейчас; null — чтение закончилось. */
export const speakAll = (sentences: string[], onChange: (index: number | null) => void) => {
  if (!canSpeak) return
  stopSpeaking()
  const current = run

  const play = (index: number) => {
    if (current !== run) return
    if (index >= sentences.length) return onChange(null)
    const utterance = makeUtterance(sentences[index])
    onChange(index)
    utterance.onend = () => play(index + 1)
    utterance.onerror = () => {
      if (current === run) onChange(null)
    }
    window.speechSynthesis.speak(utterance)
  }
  play(0)
}
