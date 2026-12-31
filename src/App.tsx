import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProgressProvider } from './lib/progress'

const HomePage = lazy(() => import('./pages/Home').then((m) => ({ default: m.HomePage })))
const RoadmapPage = lazy(() => import('./pages/Roadmap').then((m) => ({ default: m.RoadmapPage })))
const LessonPage = lazy(() => import('./pages/Lesson').then((m) => ({ default: m.LessonPage })))
const LabsPage = lazy(() => import('./pages/Labs').then((m) => ({ default: m.LabsPage })))
const LabDetailPage = lazy(() => import('./pages/LabDetail').then((m) => ({ default: m.LabDetailPage })))
const CapstonesPage = lazy(() => import('./pages/Capstones').then((m) => ({ default: m.CapstonesPage })))
const PracticePlanPage = lazy(() => import('./pages/PracticePlan').then((m) => ({ default: m.PracticePlanPage })))
const GlossaryPage = lazy(() => import('./pages/Reference').then((m) => ({ default: m.GlossaryPage })))
const CheatsheetsPage = lazy(() => import('./pages/Reference').then((m) => ({ default: m.CheatsheetsPage })))
const ResourcesPage = lazy(() => import('./pages/Reference').then((m) => ({ default: m.ResourcesPage })))
const ProgressPage = lazy(() => import('./pages/Reference').then((m) => ({ default: m.ProgressPage })))
const NotFoundPage = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFoundPage })))

function PageFallback() {
  return <p className="text-sm text-[#9aa8bb]">Loading…</p>
}

export default function App() {
  return (
    <ProgressProvider>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/learn/:slug" element={<LessonPage />} />
            <Route path="/labs" element={<LabsPage />} />
            <Route path="/labs/:id" element={<LabDetailPage />} />
            <Route path="/capstones" element={<CapstonesPage />} />
            <Route path="/plan" element={<PracticePlanPage />} />
            <Route path="/glossary" element={<GlossaryPage />} />
            <Route path="/cheatsheets" element={<CheatsheetsPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </ProgressProvider>
  )
}
