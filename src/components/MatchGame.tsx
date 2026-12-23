import { useEffect, useState } from 'react'
import { answerInGame, getProgress } from '../lib/progress'
import { plural } from '../lib/plural'
import { speak } from '../lib/speech'
import { pickDistinct, shuffle, type Word } from '../lib/words'
import type { Outcome } from '../pages/GamePage'

const PAIRS = 6
const BOARDS = 2

type Side = 'en' | 'ru'

export default function MatchGame({
  words,
  onFinish,
}: {
  words: Word[]
  onFinish: (outcome: Outcome) => void
}) {
  const [boards] = useState(() => {
    const picked = pickDistinct(words, PAIRS * BOARDS)
    return Array.from({ length: Math.ceil(picked.length / PAIRS) }, (_, index) => {
      const pairs = picked.slice(index * PAIRS, (index + 1) * PAIRS)
      return { en: shuffle(pairs), ru: shuffle(pairs) }
    })
  })
  const [boardIndex, setBoardIndex] = useState(0)
  const [selected, setSelected] = useState<{ side: Side; word: Word } | null>(null)
  const [solved, setSolved] = useState<string[]>([])
  const [wrong, setWrong] = useState<{ en: string; ru: string; key: number } | null>(null)
  const [missed, setMissed] = useState<Word[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [startedAt] = useState(() => Date.now())
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(
      () => setSeconds(Math.floor((Date.now() - startedAt) / 1000)),
      250,
    )
    return () => window.clearInterval(timer)
  }, [startedAt])

  const board = boards[boardIndex]

  const pick = (side: Side, word: Word) => {
    if (side === 'en' && getProgress().settings.autoplay) speak(word.id)
    if (!selected || selected.side === side) {
      setWrong(null)
      setSelected({ side, word })
      return
    }

    setSelected(null)
    const english = side === 'en' ? word : selected.word
    const russian = side === 'ru' ? word : selected.word

    if (english.id !== russian.id) {
      answerInGame(english.id, false)
      setWrong({ en: english.id, ru: russian.id, key: mistakes + 1 })
      setMistakes(mistakes + 1)
      if (!missed.includes(english)) setMissed([...missed, english])
      return
    }

    if (!missed.includes(english)) answerInGame(english.id, true)
    const nextSolved = [...solved, english.id]
    setWrong(null)
    if (nextSolved.length < board.en.length) {
      setSolved(nextSolved)
    } else if (boardIndex + 1 < boards.length) {
      setSolved([])
      setBoardIndex(boardIndex + 1)
    } else {
      const total = Math.max(1, seconds)
      onFinish({
        title: `Все пары за ${plural(total, 'секунду', 'секунды', 'секунд')}`,
        note:
          mistakes > 0
            ? `${plural(mistakes, 'ошибка', 'ошибки', 'ошибок')} по пути.`
            : 'Без ошибок.',
        missed,
        value: total,
      })
    }
  }

  const column = (side: Side) => (
    <ul className="grid gap-2" lang={side}>
      {board[side].map((word) => {
        const isSolved = solved.includes(word.id)
        const isSelected = selected?.side === side && selected.word.id === word.id
        const isWrong = wrong?.[side] === word.id
        return (
          <li key={isWrong ? `${word.id}-${wrong.key}` : word.id}>
            <button
              type="button"
              disabled={isSolved}
              aria-pressed={isSelected}
              onClick={() => pick(side, word)}
              className={`btn h-16 w-full px-2 text-base leading-tight sm:text-lg ${
                isSolved
                  ? 'invisible'
                  : isSelected
                    ? 'border-pen bg-pen-tint text-pen'
                    : isWrong
                      ? 'shake border-margin bg-margin-tint'
                      : ''
              }`}
            >
              <span className="line-clamp-2">{side === 'en' ? word.id : word.ru}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )

  return (
    <div>
      <div className="mb-4 flex justify-between text-soft">
        <p>
          Поле {boardIndex + 1} из {boards.length}
        </p>
        <p className="tabular-nums">{seconds} с</p>
      </div>
      <h1 className="sr-only">Соедините слово и перевод</h1>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {column('en')}
        {column('ru')}
      </div>
    </div>
  )
}
