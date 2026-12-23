import { useState } from 'react'
import { Link } from 'react-router-dom'
import WordRow from '../components/WordRow'
import { pluralWords } from '../lib/plural'
import { countLevels, isHard, levelOf, useProgress } from '../lib/progress'
import { allWords, searchWords, topics } from '../lib/words'

const filters = [
  { id: 'topics', label: 'По темам' },
  { id: 'learning', label: 'Учу' },
  { id: 'hard', label: 'Трудные' },
  { id: 'known', label: 'Выученные' },
] as const

type Filter = (typeof filters)[number]['id']

const emptyText: Record<Exclude<Filter, 'topics'>, string> = {
  learning: 'Здесь появятся слова после первого занятия.',
  hard: 'Здесь соберутся слова, в которых вы ошиблись два раза и больше.',
  known: 'Слово попадёт сюда после трёх верных повторений в разные дни.',
}

export default function WordsPage() {
  const progress = useProgress()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('topics')

  const isSearch = query.trim() !== ''
  const words = isSearch
    ? searchWords(query)
    : filter === 'topics'
      ? []
      : allWords.filter((word) =>
          filter === 'hard' ? isHard(progress, word.id) : levelOf(progress, word.id) === filter,
        )

  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Слова</h1>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Найти по-английски или по-русски"
        aria-label="Поиск слова"
        className="field mt-5 max-w-xl"
      />

      {!isSearch && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Какие слова показать">
          {filters.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`min-h-11 rounded-lg px-4 font-medium ${
                filter === id ? 'bg-pen-tint text-pen' : 'text-soft hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {!isSearch && filter === 'topics' ? (
        <ul className="mt-6 grid gap-x-8 md:grid-cols-2">
          {topics.map((topic) => {
            const levels = countLevels(progress, topic.words)
            return (
              <li key={topic.id} className="min-w-0 border-b border-grid">
                <Link
                  to={`/words/${topic.id}`}
                  className="flex items-center justify-between gap-4 py-3 hover:text-pen"
                >
                  <span className="min-w-0">
                    <span className="block font-display text-lg font-semibold">{topic.title}</span>
                    <span lang="en" className="block truncate text-sm text-soft">
                      {topic.words
                        .slice(0, 6)
                        .map((word) => word.id)
                        .join(', ')}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm text-soft tabular-nums">
                    {levels.known + levels.learning} из {topic.words.length}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : words.length > 0 ? (
        <>
          <p className="mt-6 text-soft">{pluralWords(words.length)}</p>
          <ul className="mt-2 border border-grid bg-sheet">
            {words.map((word) => (
              <WordRow key={word.id} word={word} />
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-6 text-lg text-soft">
          {isSearch || filter === 'topics'
            ? `Слова «${query.trim()}» нет среди этой тысячи. Проверьте написание или поищите по переводу.`
            : emptyText[filter]}
        </p>
      )}
    </>
  )
}
