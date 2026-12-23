import { useState } from 'react'
import { levelOf, useProgress } from '../lib/progress'
import type { Word } from '../lib/words'
import SpeakButton from './SpeakButton'
import { LevelCell } from './WordMap'

const levelName = { new: 'новое', learning: 'учу', known: 'выучено' }

export default function WordRow({ word, hideRu = false }: { word: Word; hideRu?: boolean }) {
  const level = levelOf(useProgress(), word.id)
  const [revealed, setRevealed] = useState(false)
  const hidden = hideRu && !revealed

  return (
    <li className="flex items-start gap-3 border-b border-grid px-3 py-3 last:border-b-0 sm:px-4">
      <span className="mt-1.5" title={levelName[level]}>
        <LevelCell level={level} />
        <span className="sr-only">{levelName[level]}</span>
      </span>
      <div className="min-w-0 flex-1 sm:grid sm:grid-cols-2 sm:gap-x-6">
        <p lang="en">
          <span className="font-display text-lg font-semibold">{word.id}</span>{' '}
          <span className="font-ipa text-sm text-soft">[{word.ipa}]</span>
        </p>
        {hidden ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="justify-self-start text-pen underline decoration-grid underline-offset-4"
          >
            Показать перевод
          </button>
        ) : (
          <p>{word.ru}</p>
        )}
        <p lang="en" className="text-sm text-soft">
          {word.example}
        </p>
        {!hidden && <p className="hidden text-sm text-soft sm:block">{word.exampleRu}</p>}
      </div>
      <SpeakButton text={word.id} />
    </li>
  )
}
