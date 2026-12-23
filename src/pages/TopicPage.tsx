import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import WordRow from '../components/WordRow'
import { countLevels, dueWords, useProgress } from '../lib/progress'
import { getTopic, topics } from '../lib/words'

export default function TopicPage() {
  const { topicId } = useParams()
  const progress = useProgress()
  const [hideRu, setHideRu] = useState(false)
  const topic = getTopic(topicId)

  if (!topic) return <Navigate to="/words" replace />

  const levels = countLevels(progress, topic.words)
  const due = dueWords(progress, topic.words).length
  const next = topics[(topics.indexOf(topic) + 1) % topics.length]

  return (
    <>
      <Link to="/words" className="inline-flex min-h-11 items-center text-pen">
        Все темы
      </Link>
      <h1 className="text-3xl sm:text-4xl">{topic.title}</h1>
      <p className="mt-2 text-lg text-soft">
        Выучено {levels.known}, в работе {levels.learning}, новых {levels.new}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {(levels.new > 0 || due > 0) && (
          <Link to={`/study?topic=${topic.id}`} className="btn btn-primary">
            {levels.new > 0 ? 'Учить слова темы' : 'Повторить слова темы'}
          </Link>
        )}
        <Link to={`/games?set=${topic.id}`} className="btn">
          Играть с этой темой
        </Link>
      </div>

      <label className="mt-8 flex min-h-11 w-fit cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={hideRu}
          onChange={(event) => setHideRu(event.target.checked)}
          className="size-5 accent-pen"
        />
        Скрыть перевод и проверить себя
      </label>

      <ul key={`${topic.id}-${hideRu}`} className="mt-3 border border-grid bg-sheet">
        {topic.words.map((word) => (
          <WordRow key={word.id} word={word} hideRu={hideRu} />
        ))}
      </ul>

      <Link to={`/words/${next.id}`} className="btn mt-6">
        Следующая тема: {next.title}
      </Link>
    </>
  )
}
