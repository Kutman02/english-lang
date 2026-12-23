import { useEffect, useEffectEvent, useState } from 'react'
import { answerInGame } from '../lib/progress'
import { getTopic, pickDistinct, shuffle, type Word } from '../lib/words'
import type { Outcome } from '../pages/GamePage'
import { Sheet } from './answers'

const SECONDS = 60

interface Card {
  word: Word
  shown: Word
}

const makeCards = (words: Word[]): Card[] =>
  shuffle(words).map((word) => {
    const other = pickDistinct(getTopic(word.topicId)?.words ?? words, 1, [word]).at(0)
    return { word, shown: other && Math.random() < 0.5 ? other : word }
  })

export default function SprintGame({
  words,
  onFinish,
}: {
  words: Word[]
  onFinish: (outcome: Outcome) => void
}) {
  const [cards, setCards] = useState(() => makeCards(words))
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<Word[]>([])
  const [last, setLast] = useState<boolean | null>(null)
  const [endsAt] = useState(() => Date.now() + SECONDS * 1000)
  const [left, setLeft] = useState(SECONDS)

  const tick = useEffectEvent(() => {
    const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
    setLeft(remaining)
    if (remaining > 0) return
    onFinish({
      title: `Верных ответов: ${score}`,
      note: missed.length > 0 ? `Ошибок: ${missed.length}.` : undefined,
      missed: [...new Set(missed)],
      value: score,
    })
  })
  useEffect(() => {
    const timer = window.setInterval(() => tick(), 200)
    return () => window.clearInterval(timer)
  }, [])

  const card = cards[index]

  const answer = (saysTrue: boolean) => {
    const correct = saysTrue === (card.word.id === card.shown.id)
    answerInGame(card.word.id, correct)
    setLast(correct)
    if (correct) setScore(score + 1)
    else setMissed([...missed, card.word])

    if (index + 1 < cards.length) {
      setIndex(index + 1)
    } else {
      setCards(makeCards(words))
      setIndex(0)
    }
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.repeat) return
    if (event.key === 'ArrowLeft') answer(false)
    if (event.key === 'ArrowRight') answer(true)
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  return (
    <div>
      <div className="mb-4 flex justify-between">
        <p className={last === null ? 'text-soft' : last ? 'text-ok' : 'text-margin'}>
          Верно {score}
        </p>
        <p className="font-semibold tabular-nums">{left} с</p>
      </div>
      <h1 className="mb-3 text-lg font-medium">Это верный перевод?</h1>
      <Sheet>
        <p lang="en" className="font-display text-4xl font-semibold break-words sm:text-5xl">
          <span className="on-squared">{card.word.id}</span>
        </p>
        <p className="text-xl sm:text-2xl">
          <span className="on-squared">{card.shown.ru}</span>
        </p>
      </Sheet>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" className="btn min-h-16 text-lg" onClick={() => answer(false)}>
          Неверно
        </button>
        <button type="button" className="btn min-h-16 text-lg" onClick={() => answer(true)}>
          Верно
        </button>
      </div>
      <p className="mt-3 hidden text-center text-sm text-soft md:block">
        Можно стрелками: влево — неверно, вправо — верно
      </p>
    </div>
  )
}
