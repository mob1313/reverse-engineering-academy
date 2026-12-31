import { Calendar, CheckCircle2, Circle, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { lessonBySlug } from '../content'
import { labById } from '../content/labs'
import { practicePlan } from '../content/practicePlan'
import { useProgress } from '../lib/progress'

const QUARTERS = [
  { id: 0, label: 'All 52 weeks' },
  { id: 1, label: 'Q1 · Wks 1–13 (Beginner → Int)' },
  { id: 2, label: 'Q2 · Wks 14–26 (Int → Adv)' },
  { id: 3, label: 'Q3 · Wks 27–39 (Advanced)' },
  { id: 4, label: 'Q4 · Wks 40–52 (Expert)' },
] as const

export function PracticePlanPage() {
  const { hasWeek, toggleWeek } = useProgress()
  const [quarter, setQuarter] = useState<number>(0)
  const [query, setQuery] = useState('')

  const completedCount = practicePlan.filter((w) => hasWeek(w.week)).length
  const pct = Math.round((completedCount / practicePlan.length) * 100)

  const filtered = practicePlan.filter((w) => {
    if (quarter !== 0 && w.quarter !== quarter) return false
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return (
      w.title.toLowerCase().includes(q) ||
      w.focus.toLowerCase().includes(q) ||
      w.milestone.toLowerCase().includes(q) ||
      w.level.toLowerCase().includes(q)
    )
  })

  return (
    <div>
      <p className="text-sm uppercase tracking-[0.18em] text-[#3ee0b0]">Mastery Schedule</p>
      <h1 className="mt-2 text-4xl font-semibold">52-week practice plan</h1>
      <p className="mt-3 max-w-2xl text-[#9aa8bb]">
        A full-year cadence pairing REFORGE Academy lessons and labs with free outside platforms
        (pwn.college, crackmes.one, OpenSecurityTraining2, Flare-On, Microcorruption, Project Zero, and building your own tools).
        Tick off weeks as you go — progress saves locally in this browser.
      </p>

      <div className="mt-6 glass rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Calendar size={16} className="text-[#3ee0b0]" />
            <span>{completedCount} of 52 weeks completed ({pct}%)</span>
          </div>
          <Link to="/capstones" className="text-sm text-[#7aa2ff] hover:underline">
            View 4 level capstones →
          </Link>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/8">
          <div className="h-full rounded-full bg-[#3ee0b0] transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {QUARTERS.map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setQuarter(q.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                quarter === q.id
                  ? 'bg-[#3ee0b0] text-[#062016]'
                  : 'border border-white/10 text-[#9aa8bb] hover:text-white'
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter weeks (e.g. kernel, wasm, angr)…"
          className="w-full rounded-xl border border-white/10 bg-[#090d13] px-3.5 py-2 text-sm text-white outline-none sm:w-72"
        />
      </div>

      <div className="mt-6 space-y-3">
        {filtered.map((item) => {
          const done = hasWeek(item.week)
          return (
            <article
              key={item.week}
              className={`glass rounded-2xl p-5 transition ${done ? 'border-[#3ee0b0]/40 bg-[#3ee0b0]/6' : ''}`}
            >
              <div className="flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => toggleWeek(item.week)}
                  aria-label={`Toggle week ${item.week} complete`}
                  className="mt-0.5 shrink-0 text-[#3ee0b0] transition hover:scale-105"
                >
                  {done ? <CheckCircle2 size={22} /> : <Circle size={22} className="text-[#6d7c90]" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mono rounded-full bg-white/8 px-2.5 py-0.5 text-xs text-[#3ee0b0]">
                      Week {String(item.week).padStart(2, '0')}
                    </span>
                    <span className="text-xs uppercase tracking-[0.14em] text-[#7aa2ff]">{item.level}</span>
                    {done && <span className="text-xs text-[#3ee0b0]">Completed</span>}
                  </div>
                  <h2 className="mt-1.5 text-lg font-semibold">{item.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-[#9aa8bb]">{item.focus}</p>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    {item.siteLessons.map((slug) => {
                      const lesson = lessonBySlug(slug)
                      return (
                        <Link
                          key={slug}
                          to={`/learn/${slug}`}
                          className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[#d5deea] hover:border-[#3ee0b0]/50"
                        >
                          Lesson: {lesson ? lesson.title : slug}
                        </Link>
                      )
                    })}
                    {item.siteLabs.map((id) => {
                      const lab = labById(id)
                      return (
                        <Link
                          key={id}
                          to={`/labs/${id}`}
                          className="rounded-full border border-[#7aa2ff]/25 bg-[#7aa2ff]/10 px-2.5 py-1 text-[#b7ccff] hover:border-[#7aa2ff]/60"
                        >
                          Lab: {lab ? lab.title : id}
                        </Link>
                      )
                    })}
                    {item.outsideResources.map((res) => (
                      <a
                        key={res.url + res.label}
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[#3ee0b0]/25 bg-[#3ee0b0]/8 px-2.5 py-1 text-[#3ee0b0] hover:border-[#3ee0b0]/60"
                      >
                        {res.label} <ExternalLink size={11} />
                      </a>
                    ))}
                  </div>

                  <p className="mt-3 text-xs text-[#9aa8bb]">
                    <span className="font-semibold text-[#d5deea]">Milestone:</span> {item.milestone}
                  </p>
                </div>
              </div>
            </article>
          )
        })}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-[#9aa8bb]">No weeks match that filter.</p>
        )}
      </div>
    </div>
  )
}
