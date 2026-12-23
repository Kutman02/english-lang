import { useLayoutEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import FocusLayout from './components/FocusLayout'
import Layout from './components/Layout'
import { useProgress } from './lib/progress'
import GamePage from './pages/GamePage'
import GamesPage from './pages/GamesPage'
import GrammarPage from './pages/GrammarPage'
import GrammarReviewPage from './pages/GrammarReviewPage'
import HomePage from './pages/HomePage'
import LessonPage from './pages/LessonPage'
import LessonPracticePage from './pages/LessonPracticePage'
import LevelTestPage from './pages/LevelTestPage'
import PhrasesPage from './pages/PhrasesPage'
import ReadingListPage from './pages/ReadingListPage'
import ReadingPage from './pages/ReadingPage'
import ReadingQuizPage from './pages/ReadingQuizPage'
import SettingsPage from './pages/SettingsPage'
import StudyPage from './pages/StudyPage'
import TopicPage from './pages/TopicPage'
import WordsPage from './pages/WordsPage'

const useTheme = () => {
  const { theme } = useProgress().settings

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    // Строка состояния телефона должна совпадать с фоном страницы.
    const paper = getComputedStyle(document.body).backgroundColor
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      if (theme !== 'system') meta.content = paper
    }
  }, [theme])
}

export default function App() {
  useTheme()

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="words" element={<WordsPage />} />
        <Route path="words/:topicId" element={<TopicPage />} />
        <Route path="grammar" element={<GrammarPage />} />
        <Route path="grammar/:lessonId" element={<LessonPage />} />
        <Route path="read" element={<ReadingListPage />} />
        <Route path="read/:textId" element={<ReadingPage />} />
        <Route path="games" element={<GamesPage />} />
        <Route path="phrases" element={<PhrasesPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
      <Route element={<FocusLayout />}>
        <Route path="study" element={<StudyPage />} />
        <Route path="grammar/review" element={<GrammarReviewPage />} />
        <Route path="grammar/:lessonId/practice" element={<LessonPracticePage />} />
        <Route path="read/:textId/questions" element={<ReadingQuizPage />} />
        <Route path="games/:gameId" element={<GamePage />} />
        <Route path="level" element={<LevelTestPage />} />
      </Route>
    </Routes>
  )
}
