import { useState } from 'react'
import { speak } from '../lib/speech'
import type { ReadingText } from '../lib/texts'

/** Текст по предложениям: нажатие озвучивает предложение и показывает его перевод. */
export default function TextBody({
  text,
  playing = null,
  showRu = false,
  onSelect,
}: {
  text: ReadingText
  /** Номер предложения, которое сейчас звучит. */
  playing?: number | null
  showRu?: boolean
  onSelect?: () => void
}) {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <ul className="border border-grid bg-sheet">
      {text.sentences.map((sentence, index) => {
        const isPlaying = playing === index
        const hasRu = showRu || open === index
        return (
          <li key={index} className="border-b border-grid last:border-b-0">
            <button
              type="button"
              aria-expanded={hasRu}
              onClick={() => {
                speak(sentence.en)
                onSelect?.()
                setOpen(open === index ? null : index)
              }}
              className={`w-full px-4 py-3 text-left hover:bg-pen-tint ${isPlaying ? 'bg-pen-tint' : ''}`}
            >
              <span lang="en" className="block text-lg sm:text-xl">
                {sentence.speaker && (
                  <span className="font-semibold text-pen">{sentence.speaker}: </span>
                )}
                {sentence.en}
              </span>
              {hasRu && <span className="mt-0.5 block text-soft">{sentence.ru}</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
