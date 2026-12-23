import { getProgress } from './progress'

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

// Chrome отдаёт список голосов не сразу: первый вызов запускает загрузку.
if (canSpeak) window.speechSynthesis.getVoices()

export const speak = (text: string) => {
  if (!canSpeak) return
  const { accent, slow } = getProgress().settings
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = accent
  utterance.rate = slow ? 0.65 : 0.95
  const voices = window.speechSynthesis.getVoices()
  const sameLang = voices.filter((voice) => voice.lang.replace('_', '-') === accent)
  const voice = sameLang.find((item) => item.default) ?? sameLang[0]
  if (voice) utterance.voice = voice
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

export const stopSpeaking = () => {
  if (canSpeak) window.speechSynthesis.cancel()
}
