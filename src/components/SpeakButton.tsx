import { FiVolume2 } from 'react-icons/fi'
import { canSpeak, speak } from '../lib/speech'

export default function SpeakButton({ text, large = false }: { text: string; large?: boolean }) {
  if (!canSpeak) return null

  return (
    <button
      type="button"
      onClick={() => speak(text)}
      // В заданиях «на слух» подпись не должна выдавать ответ.
      aria-label={large ? 'Прослушать слово ещё раз' : `Прослушать: ${text}`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-pen ${
        large ? 'size-24 bg-pen text-on-pen' : 'size-11 hover:bg-pen-tint'
      }`}
    >
      <FiVolume2 className={large ? 'size-10' : 'size-5'} aria-hidden="true" />
    </button>
  )
}
