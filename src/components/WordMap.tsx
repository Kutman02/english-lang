import { Link } from 'react-router-dom'
import { countLevels, levelOf, type Level, type Progress } from '../lib/progress'
import { topics } from '../lib/words'

const cellClass: Record<Level, string> = {
  new: 'cell',
  learning: 'cell cell-learning',
  known: 'cell cell-known',
}

export function LevelCell({ level }: { level: Level }) {
  return (
    <span
      aria-hidden="true"
      className={`${cellClass[level]} inline-block size-4 shrink-0 border border-grid`}
    />
  )
}

/** Тетрадный лист: строка — тема, клетка — слово. Всего 25 × 40 = 1000. */
export default function WordMap({ progress }: { progress: Progress }) {
  return (
    <div>
      <ul className="border border-grid bg-sheet">
        {topics.map((topic) => {
          const levels = countLevels(progress, topic.words)
          return (
            <li key={topic.id}>
              <Link
                to={`/words/${topic.id}`}
                aria-label={`${topic.title}: выучено ${levels.known}, в работе ${levels.learning} из ${topic.words.length}`}
                className="block hover:bg-pen-tint md:grid md:grid-cols-[15rem_1fr]"
              >
                <span className="flex items-center justify-between gap-2 px-2 pt-2 pb-1 text-sm leading-none md:border-r-2 md:h-0 md:min-h-full md:border-margin md:px-3 md:py-0">
                  <span className="truncate leading-normal">{topic.title}</span>
                  <span className="text-soft tabular-nums">
                    {levels.known > 0 ? levels.known : ''}
                  </span>
                </span>
                <span className="grid grid-cols-[repeat(40,minmax(0,1fr))] border-t border-grid md:border-t-0">
                  {topic.words.map((word) => (
                    <span
                      key={word.id}
                      title={word.id}
                      className={cellClass[levelOf(progress, word.id)]}
                    />
                  ))}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-soft">
        <span className="inline-flex items-center gap-2">
          <LevelCell level="new" /> новое
        </span>
        <span className="inline-flex items-center gap-2">
          <LevelCell level="learning" /> учу
        </span>
        <span className="inline-flex items-center gap-2">
          <LevelCell level="known" /> выучено
        </span>
      </p>
    </div>
  )
}
