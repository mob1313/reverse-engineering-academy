import { Link } from 'react-router-dom'
import { lessons, lessonsByLevel, levels } from '../content'
import { useProgress } from '../lib/progress'

export function RoadmapPage() {
  const { hasLesson, state } = useProgress()
  const next = lessons.find((lesson) => !hasLesson(lesson.slug))
  return (
    <div>
      <p className="text-sm uppercase tracking-[0.18em] text-[#3ee0b0]">Curriculum</p>
      <h1 className="mt-2 text-4xl font-semibold">Learning roadmap</h1>
      <p className="mt-3 max-w-2xl text-[#9aa8bb]">Follow the path in order, or jump to a track. Quizzes and labs award XP stored in localStorage.</p>
      {next && (
        <Link to={`/learn/${next.slug}`} className="mt-5 inline-flex rounded-full bg-[#3ee0b0] px-4 py-2 text-sm font-semibold text-[#062016]">
          Continue: {next.title}
        </Link>
      )}
      <div className="mt-8 space-y-10">
        {levels.map((level) => {
          const group = lessonsByLevel(level.id)
          const done = group.filter((lesson) => hasLesson(lesson.slug)).length
          const pct = Math.round((done / group.length) * 100)
          return (
            <section key={level.id} id={level.id} className="scroll-mt-24">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#3ee0b0]">{level.id}</p>
                  <h2 className="text-2xl font-semibold">{level.title}</h2>
                  <p className="text-sm text-[#9aa8bb]">{level.blurb}</p>
                </div>
                <p className="text-sm text-[#9aa8bb]">{done}/{group.length}</p>
              </div>
              <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-white/8">
                <div className="h-full rounded-full bg-[#3ee0b0]" style={{ width: `${pct}%` }} />
              </div>
              <div className="grid gap-3">
                {group.map((lesson, index) => (
                  <Link key={lesson.slug} to={`/learn/${lesson.slug}`} className="glass flex items-start gap-4 rounded-2xl p-4 sm:items-center">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/5 text-sm">{index + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{lesson.title}</span>
                      <span className="mt-1 block text-sm leading-6 text-[#9aa8bb] sm:line-clamp-2">{lesson.summary}</span>
                    </span>
                    <span className="hidden shrink-0 text-xs text-[#6d7c90] sm:block">{lesson.minutes} min</span>
                    {hasLesson(lesson.slug) && <span className="shrink-0 text-xs text-[#3ee0b0]">Done</span>}
                    {state.quizScores[lesson.slug] !== undefined && (
                      <span className="shrink-0 text-xs text-[#7aa2ff]">{state.quizScores[lesson.slug]}%</span>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
