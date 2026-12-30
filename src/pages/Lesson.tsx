import { Link, useParams } from 'react-router-dom'
import { LessonBody } from '../components/LessonBody'
import { Quiz } from '../components/Quiz'
import { lessonBySlug, neighbors } from '../content'
import { labById } from '../content/labs'
import { useProgress } from '../lib/progress'

export function LessonPage() {
  const { slug } = useParams()
  const lesson = slug ? lessonBySlug(slug) : undefined
  const { completeLesson, hasLesson } = useProgress()
  if (!lesson) {
    return <p>Lesson not found. <Link to="/roadmap" className="text-[#3ee0b0]">Roadmap</Link></p>
  }
  const { prev, next } = neighbors(lesson.slug)
  return (
    <article className="mx-auto max-w-3xl">
      <p className="text-xs uppercase tracking-[0.16em] text-[#3ee0b0]">{lesson.level} · {lesson.track} · {lesson.minutes} min</p>
      <h1 className="mt-2 text-4xl font-semibold">{lesson.title}</h1>
      <p className="mt-3 text-lg text-[#9aa8bb]">{lesson.summary}</p>
      <ul className="mt-5 grid gap-2 text-sm text-[#d5deea]">
        {lesson.objectives.map((item) => (
          <li key={item} className="rounded-xl border border-white/8 px-3 py-2"> {item}</li>
        ))}
      </ul>
      <div className="mt-8">
        <LessonBody blocks={lesson.blocks} />
      </div>
      {lesson.labIds.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Practice</h2>
          <div className="mt-3 grid gap-2">
            {lesson.labIds.map((id) => {
              const lab = labById(id)
              if (!lab) return null
              return (
                <Link key={id} to={`/labs/${id}`} className="glass rounded-xl px-4 py-3 text-sm">
                  {lab.title} →
                </Link>
              )
            })}
          </div>
        </section>
      )}
      <Quiz slug={lesson.slug} questions={lesson.quiz} />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          className="rounded-full bg-[#3ee0b0] px-4 py-2 text-sm font-semibold text-[#062016]"
          onClick={() => completeLesson(lesson.slug)}
        >
          {hasLesson(lesson.slug) ? 'Lesson completed' : 'Mark lesson complete'}
        </button>
        <div className="flex gap-3 text-sm">
          {prev && <Link to={`/learn/${prev.slug}`} className="text-[#9aa8bb]">← {prev.title}</Link>}
          {next && <Link to={`/learn/${next.slug}`} className="text-[#3ee0b0]">{next.title} →</Link>}
        </div>
      </div>
    </article>
  )
}
