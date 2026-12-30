import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProgressProvider } from './lib/progress'
import { HomePage } from './pages/Home'
import { LabDetailPage } from './pages/LabDetail'
import { LabsPage } from './pages/Labs'
import { LessonPage } from './pages/Lesson'
import { CheatsheetsPage, GlossaryPage, ProgressPage, ResourcesPage } from './pages/Reference'
import { RoadmapPage } from './pages/Roadmap'
import { NotFoundPage } from './pages/NotFound'

export default function App() {
  return (
    <ProgressProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/learn/:slug" element={<LessonPage />} />
          <Route path="/labs" element={<LabsPage />} />
          <Route path="/labs/:id" element={<LabDetailPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="/cheatsheets" element={<CheatsheetsPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ProgressProvider>
  )
}
