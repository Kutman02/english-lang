import type { ReactNode } from 'react'
import type { Word } from '../lib/words'
import WordRow from './WordRow'

interface ResultsProps {
  title: string
  note?: string
  missed: Word[]
  children: ReactNode
}

export default function Results({ title, note, missed, children }: ResultsProps) {
  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      {note && <p className="mt-3 text-lg text-soft">{note}</p>}
      <div className="mt-6 flex flex-wrap gap-3">{children}</div>
      {missed.length > 0 && (
        <>
          <h2 className="mt-10 text-xl">Посмотрите ещё раз</h2>
          <ul className="mt-3 border border-grid bg-sheet">
            {missed.map((word) => (
              <WordRow key={word.id} word={word} />
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
