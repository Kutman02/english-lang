import { Link, useSearchParams } from 'react-router-dom'
import { MINE, MINE_MIN, games, isAvailable, myWords, resolveSet } from '../lib/games'
import { pluralWords } from '../lib/plural'
import { useProgress } from '../lib/progress'
import { topics } from '../lib/words'

export default function GamesPage() {
  const progress = useProgress()
  const [params, setParams] = useSearchParams()
  const set = resolveSet(progress, params.get('set'))
  const mine = myWords(progress).length

  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Игры</h1>

      <label className="mt-6 block max-w-sm">
        <span className="mb-2 block font-medium">С какими словами играть</span>
        <select
          className="field"
          value={set.id}
          onChange={(event) => setParams({ set: event.target.value }, { replace: true })}
        >
          <option value={MINE} disabled={mine < MINE_MIN}>
            {mine < MINE_MIN
              ? `Мои слова (нужно ${MINE_MIN}, сейчас ${mine})`
              : `Мои слова: ${pluralWords(mine)}`}
          </option>
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.title}
            </option>
          ))}
        </select>
      </label>

      <ul className="mt-8 grid gap-x-10 md:grid-cols-2">
        {games.map((game) => {
          const record = progress.records[game.id]
          return (
            <li key={game.id} className="border-t border-grid">
              {isAvailable(game) ? (
                <Link
                  to={`/games/${game.id}?set=${set.id}`}
                  className="flex h-full items-center justify-between gap-4 py-5 hover:text-pen"
                >
                  <span>
                    <span className="block font-display text-2xl font-semibold">{game.title}</span>
                    <span className="mt-1 block text-soft">{game.about}</span>
                    {game.record && record && (
                      <span className="mt-1 block text-ok">{game.record.label(record)}</span>
                    )}
                  </span>
                  <span className="btn shrink-0" aria-hidden="true">
                    Играть
                  </span>
                </Link>
              ) : (
                <div className="py-5 text-soft">
                  <p className="font-display text-2xl font-semibold">{game.title}</p>
                  <p className="mt-1">
                    {game.id === 'speak'
                      ? 'Этот браузер не умеет распознавать речь. Откройте приложение в Chrome, Edge или Safari.'
                      : 'Этот браузер не умеет озвучивать текст. Откройте приложение в Chrome, Edge или Safari.'}
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
