import { Link } from 'react-router-dom'
import { todayPlan, type PlanStep } from '../lib/plan'
import { useProgress } from '../lib/progress'

/** Главная кнопка после любого задания: ведёт к следующему шагу плана. */
export default function NextStep({ after }: { after?: PlanStep['id'] }) {
  const next = todayPlan(useProgress()).find((step) => !step.done && step.id !== after)

  return next ? (
    <>
      <Link to={next.to} className="btn btn-primary">
        Дальше: {next.title}
      </Link>
      <Link to="/" className="btn">
        На главную
      </Link>
    </>
  ) : (
    <Link to="/" className="btn btn-primary">
      Готово, на главную
    </Link>
  )
}
