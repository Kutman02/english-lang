import { games, isAvailable } from './games'
import { lessons, nextLesson } from './grammar'
import { plural } from './plural'
import { activeSession, dayNumber, todayLog, type Progress } from './progress'
import { planToday } from './session'
import { nextText } from './texts'

export interface PlanStep {
  id: 'words' | 'theory' | 'game'
  title: string
  detail: string
  to: string
  done: boolean
}

const wordsStep = (progress: Progress): PlanStep => {
  const { fresh, review } = planToday(progress)
  const log = todayLog(progress)
  const session = activeSession(progress)
  const parts = [
    fresh > 0 && plural(fresh, 'новое', 'новых', 'новых'),
    review > 0 && `${review} на повторение`,
  ].filter(Boolean)
  const done = fresh === 0 && review === 0
  return {
    id: 'words',
    title: 'Слова',
    detail: done ? `Выучено ${log.learned}, повторено ${log.reviewed}` : parts.join(' и '),
    // Занятие по отдельной теме продолжаем там же, где начали.
    to: session?.topic ? `/study?topic=${session.topic}` : '/study',
    done,
  }
}

/** Грамматика и чтение чередуются по дням; если одно закончилось, остаётся другое. */
const theoryStep = (progress: Progress): PlanStep => {
  const log = todayLog(progress)
  const lesson = nextLesson(progress)
  const text = nextText(progress)
  const wantsGrammar = dayNumber() % 2 === 0

  if (log.grammar + log.reading > 0) {
    const isGrammar = log.grammar > 0
    return {
      id: 'theory',
      title: isGrammar ? 'Грамматика' : 'Чтение',
      detail: isGrammar ? 'Упражнения сделаны' : 'Текст прочитан',
      to: isGrammar ? '/grammar' : '/read',
      done: true,
    }
  }
  if (lesson && (wantsGrammar || !text)) {
    return {
      id: 'theory',
      title: 'Грамматика',
      detail: `Урок ${lessons.indexOf(lesson) + 1}. ${lesson.title}`,
      to: `/grammar/${lesson.id}`,
      done: false,
    }
  }
  if (text) {
    return {
      id: 'theory',
      title: 'Чтение',
      detail: text.title,
      to: `/read/${text.id}`,
      done: false,
    }
  }
  return {
    id: 'theory',
    title: 'Грамматика',
    detail: 'Повторение пройденных уроков',
    to: '/grammar/review',
    done: false,
  }
}

/** Игра дня: каждый день другая, чтобы тренировать разное. */
const gameStep = (progress: Progress): PlanStep => {
  const available = games.filter(isAvailable)
  const game = available[dayNumber() % available.length]
  const done = todayLog(progress).games > 0
  return {
    id: 'game',
    title: 'Игра',
    detail: done ? 'Сыграно' : game.title,
    to: done ? '/games' : `/games/${game.id}`,
    done,
  }
}

export const todayPlan = (progress: Progress): PlanStep[] => [
  wordsStep(progress),
  theoryStep(progress),
  gameStep(progress),
]
