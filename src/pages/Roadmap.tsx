import { Link } from 'react-router-dom'
import { lessonsByLevel, levels } from '../content'
import { useProgress } from '../lib/progress'

export function RoadmapPage() {
  const { hasLesson, state } = useProgress()
  return (
    <div>
      <h1 className="text-4xl font-semibold">Learning roadmap</h1>
      <p className="mt-3 max-w-2xl text-[#9aa8bb]">Follow the path in order, or jump to a track. Quizzes and labs award XP stored in localStorage.</p>
      <div className="mt-8 space-y-10">
        {levels.map((level) => {
          const group = lessonsByLevel(level.id)
          const done = group.filter((lesson) => hasLesson(lesson.slug)).length
          return (
            <section key={level.id} id={level.id}>
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#3ee0b0]">{level.id}</p>
                  <h2 className="text-2xl font-semibold">{level.title}</h2>
                  <p className="text-sm text-[#9aa8bb]">{level.blurb}</p>
                </div>
                <p className="text-sm text-[#9aa8bb]">{done}/{group.length}</p>
              </div>
              <div className="grid gap-3">
                {group.map((lesson, index) => (
                  <Link key={lesson.slug} to={`/learn/${lesson.slug}`} className="glass flex items-center gap-4 rounded-2xl p-4">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-white/5 text-sm">{index + 1}</span>
                    <span className="flex-1">
                      <span className="block font-medium">{lesson.title}</span>
                      <span className="block text-sm text-[#9aa8bb]">{lesson.summary}</span>
                    </span>
                    <span className="text-xs text-[#6d7c90]">{lesson.minutes} min</span>
                    {hasLesson(lesson.slug) && <span className="text-xs text-[#3ee0b0]">Done</span>}
                    {state.quizScores[lesson.slug] !== undefined && (
                      <span className="text-xs text-[#7aa2ff]">{state.quizScores[lesson.slug]}%</span>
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
