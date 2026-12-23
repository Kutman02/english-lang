import { Link } from 'react-router-dom'
import { useProgress } from '../lib/progress'
import { nextText, texts } from '../lib/texts'

export default function ReadingListPage() {
  const progress = useProgress()
  const next = nextText(progress)

  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Чтение и слушание</h1>
      <p className="mt-3 max-w-xl text-lg text-soft">
        Короткие истории и диалоги. Любой можно слушать, читать с переводом по нажатию и проверить
        себя четырьмя вопросами.
      </p>
      {next && (
        <Link to={`/read/${next.id}`} className="btn btn-primary mt-6">
          Читать: {next.title}
        </Link>
      )}

      <ul className="mt-8 grid gap-x-8 md:grid-cols-2">
        {texts.map((text) => {
          const score = progress.reading[text.id]
          return (
            <li key={text.id} className="min-w-0 border-b border-grid">
              <Link
                to={`/read/${text.id}`}
                className="flex h-full items-center justify-between gap-4 py-3 hover:text-pen"
              >
                <span className="min-w-0">
                  <span className="block font-display text-lg leading-snug font-semibold">
                    {text.title}
                  </span>
                  <span lang="en" className="block text-sm text-soft">
                    {text.titleEn}
                  </span>
                </span>
                {score !== undefined && (
                  <span
                    className={`shrink-0 text-sm font-medium tabular-nums ${
                      score >= 75 ? 'text-ok' : 'text-margin'
                    }`}
                  >
                    {score}%
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>

      <section className="mt-12">
        <h2 className="text-2xl">Для работы в ресторане и отеле</h2>
        <p className="mt-1 text-soft">Готовые фразы и диалоги с гостями.</p>
        <Link to="/phrases" className="btn mt-4">
          Открыть фразы
        </Link>
      </section>
    </>
  )
}
