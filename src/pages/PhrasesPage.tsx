import { useState } from 'react'
import SpeakButton from '../components/SpeakButton'
import { dialogues, type Dialogue } from '../data/dialogues'
import situations from '../data/situations.json'
import { shuffle } from '../lib/words'

export default function PhrasesPage() {
  const [situationId, setSituationId] = useState(situations[0].id)
  const [dialogueIndex, setDialogueIndex] = useState(0)
  const [round, setRound] = useState(0)
  const situation = situations.find((item) => item.id === situationId) ?? situations[0]

  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Фразы для ресторана и отеля</h1>

      <section className="mt-8">
        <h2 className="text-2xl">Диалоги</h2>
        <p className="mt-1 text-soft">Гость говорит, вы выбираете ответ официанта.</p>
        <label className="mt-4 block max-w-sm">
          <span className="sr-only">Диалог</span>
          <select
            className="field"
            value={dialogueIndex}
            onChange={(event) => setDialogueIndex(Number(event.target.value))}
          >
            {dialogues.map((dialogue, index) => (
              <option key={dialogue.title} value={index}>
                {dialogue.title}
              </option>
            ))}
          </select>
        </label>
        <DialogueView
          key={`${dialogueIndex}-${round}`}
          dialogue={dialogues[dialogueIndex]}
          onRestart={() => setRound(round + 1)}
          onNext={() => setDialogueIndex((dialogueIndex + 1) % dialogues.length)}
        />
      </section>

      <section className="mt-14">
        <h2 className="text-2xl">Фразы по ситуациям</h2>
        <label className="mt-4 block max-w-sm">
          <span className="sr-only">Ситуация</span>
          <select
            className="field"
            value={situationId}
            onChange={(event) => setSituationId(event.target.value)}
          >
            {situations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <ul className="mt-5 border border-grid bg-sheet">
          {situation.phrases.map((phrase) => (
            <li key={phrase.en} className="border-b border-grid p-4 last:border-b-0">
              <Phrase en={phrase.en} ru={phrase.ru} strong />
              <ul className="mt-2 border-l-2 border-margin pl-4">
                {phrase.answers.map((answer) => (
                  <li key={answer.en}>
                    <Phrase en={answer.en} ru={answer.ru} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

function Phrase({ en, ru, strong = false }: { en: string; ru: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p lang="en" className={strong ? 'font-display text-lg font-semibold' : 'text-lg'}>
          {en}
        </p>
        <p className="text-sm text-soft">{ru}</p>
      </div>
      <SpeakButton text={en} />
    </div>
  )
}

function DialogueView({
  dialogue,
  onRestart,
  onNext,
}: {
  dialogue: Dialogue
  onRestart: () => void
  onNext: () => void
}) {
  // Диалог всегда начинает гость, поэтому первая реплика уже открыта.
  const [shown, setShown] = useState(1)
  const [wrong, setWrong] = useState<string[]>([])
  const [replies] = useState(() => {
    const own = dialogue.lines.filter((line) => line.speaker === 'waiter')
    const others = shuffle(
      dialogues
        .filter((item) => item !== dialogue)
        .flatMap((item) => item.lines.filter((line) => line.speaker === 'waiter')),
    )
    return new Map(
      own.map((line, index) => [line, shuffle([line, ...others.slice(index * 2, index * 2 + 2)])]),
    )
  })

  const current = dialogue.lines.at(shown)
  const options = current ? replies.get(current) : undefined

  const pick = (en: string) => {
    if (en !== current?.en) return setWrong([...wrong, en])
    setWrong([])
    // Вместе с верным ответом открываем следующую реплику гостя.
    setShown(Math.min(shown + 2, dialogue.lines.length))
  }

  return (
    <div className="mt-5 border border-grid bg-sheet p-4 sm:p-6">
      <ol className="grid gap-3" aria-live="polite">
        {dialogue.lines.slice(0, shown).map((line, index) => (
          <li
            key={index}
            className={`w-fit max-w-[90%] rounded-xl px-4 py-2 ${
              line.speaker === 'guest' ? 'bg-paper' : 'justify-self-end bg-pen-tint'
            }`}
          >
            <span className="sr-only">{line.speaker === 'guest' ? 'Гость:' : 'Официант:'}</span>
            <Phrase en={line.en} ru={line.ru} />
          </li>
        ))}
      </ol>

      {options ? (
        <div className="mt-6">
          <p className="mb-2 font-medium">Что ответите?</p>
          <div className="grid gap-2">
            {options.map((option) => (
              <button
                key={option.en}
                type="button"
                lang="en"
                disabled={wrong.includes(option.en)}
                onClick={() => pick(option.en)}
                className="btn justify-start text-left disabled:border-margin disabled:text-margin"
              >
                {option.en}
              </button>
            ))}
          </div>
          {wrong.length > 0 && (
            <p role="status" className="mt-3 text-margin">
              Этот ответ здесь не подходит. Попробуйте другой.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary" onClick={onNext}>
            Следующий диалог
          </button>
          <button type="button" className="btn" onClick={onRestart}>
            Пройти ещё раз
          </button>
        </div>
      )}
    </div>
  )
}
