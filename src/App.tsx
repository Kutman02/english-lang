import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import GamePage from './pages/GamePage'
import GamesPage from './pages/GamesPage'
import GrammarPage from './pages/GrammarPage'
import GrammarReviewPage from './pages/GrammarReviewPage'
import HomePage from './pages/HomePage'
import LessonPage from './pages/LessonPage'
import PhrasesPage from './pages/PhrasesPage'
import SettingsPage from './pages/SettingsPage'
import StudyPage from './pages/StudyPage'
import TopicPage from './pages/TopicPage'
import WordsPage from './pages/WordsPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="study" element={<StudyPage />} />
        <Route path="words" element={<WordsPage />} />
        <Route path="words/:topicId" element={<TopicPage />} />
        <Route path="grammar" element={<GrammarPage />} />
        <Route path="grammar/review" element={<GrammarReviewPage />} />
        <Route path="grammar/:lessonId" element={<LessonPage />} />
        <Route path="games" element={<GamesPage />} />
        <Route path="games/:gameId" element={<GamePage />} />
        <Route path="phrases" element={<PhrasesPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
