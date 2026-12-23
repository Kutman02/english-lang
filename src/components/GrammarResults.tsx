import type { ReactNode } from 'react'
import { solvedSentence, type Drill } from '../lib/grammar'
import { RuleText } from './GrammarText'
import SpeakButton from './SpeakButton'

export default function GrammarResults({
  title,
  note,
  missed,
  children,
}: {
  title: string
  note: string
  missed: Drill[]
  children: ReactNode
}) {
  return (
    <section className="pt-8 sm:pt-14">
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      <p className="mt-3 text-lg text-soft">{note}</p>
      <div className="mt-6 flex flex-wrap gap-3">{children}</div>
      {missed.length > 0 && (
        <>
          <h2 className="mt-10 text-xl">Посмотрите ещё раз</h2>
          <ul className="mt-3 border border-grid bg-sheet">
            {missed.map((drill) => (
              <li
                key={drill.id}
                className="flex items-center justify-between gap-3 border-b border-grid p-4 last:border-b-0"
              >
                <div>
                  <p lang="en" className="font-display text-lg font-semibold">
                    {solvedSentence(drill)}
                  </p>
                  <p className="text-soft">{drill.ru}</p>
                  <p className="mt-1">
                    <RuleText text={drill.why} />
                  </p>
                </div>
                <SpeakButton text={solvedSentence(drill)} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
