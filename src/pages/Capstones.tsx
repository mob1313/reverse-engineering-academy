import { Award, CheckCircle2, ChevronDown, ChevronUp, Clock, Lightbulb } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { capstones } from '../content/capstones'
import { useProgress } from '../lib/progress'

export function CapstonesPage() {
  const { completeCapstone, hasCapstone } = useProgress()
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({})
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({})

  const toggleSolution = (id: string) =>
    setOpenSolutions((prev) => ({ ...prev, [id]: !prev[id] }))
  const toggleHints = (id: string) =>
    setOpenHints((prev) => ({ ...prev, [id]: !prev[id] }))

  const completedCount = capstones.filter((c) => hasCapstone(c.id)).length

  return (
    <div>
      <p className="text-sm uppercase tracking-[0.18em] text-[#3ee0b0]">Mastery Projects</p>
      <h1 className="mt-2 text-4xl font-semibold">Level capstones</h1>
      <p className="mt-3 max-w-2xl text-[#9aa8bb]">
        Four end-to-end projects — one for each curriculum tier — with concrete deliverables, a 100-point grading rubric,
        and a revealable reference solution. Completed: {completedCount}/{capstones.length}.
      </p>

      <div className="mt-8 space-y-8">
        {capstones.map((cap) => {
          const done = hasCapstone(cap.id)
          const solOpen = !!openSolutions[cap.id]
          const hintsOpen = !!openHints[cap.id]
          return (
            <section key={cap.id} id={cap.id} className="glass scroll-mt-24 rounded-3xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#7aa2ff]">{cap.subtitle}</p>
                  <h2 className="mt-1 text-2xl font-semibold">{cap.title}</h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-xs text-[#9aa8bb]">
                    <Clock size={13} /> ~{cap.estimatedHours}h · {cap.xp} XP
                  </span>
                  <button
                    type="button"
                    onClick={() => completeCapstone(cap.id, cap.xp)}
                    disabled={done}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      done
                        ? 'border border-[#3ee0b0]/40 bg-[#3ee0b0]/12 text-[#3ee0b0]'
                        : 'bg-[#3ee0b0] text-[#062016] hover:opacity-90'
                    }`}
                  >
                    <CheckCircle2 size={14} /> {done ? 'Completed' : 'Mark complete'}
                  </button>
                </div>
              </div>

              <p className="mt-4 leading-7 text-[#d5deea]">{cap.brief}</p>
              <div className="mt-4 rounded-2xl border border-white/8 bg-[#090d13] p-4">
                <p className="text-xs uppercase tracking-[0.14em] text-[#3ee0b0]">Scenario</p>
                <p className="mt-1.5 text-sm leading-6 text-[#9aa8bb]">{cap.scenario}</p>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#9aa8bb]">Deliverables</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-[#d5deea]">
                    {cap.deliverables.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-1 text-[#3ee0b0]">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#9aa8bb]">Grading rubric (100 pts)</h3>
                  <div className="mt-3 overflow-hidden rounded-2xl border border-white/8">
                    <table className="w-full text-left text-sm">
                      <tbody>
                        {cap.rubric.map((row) => (
                          <tr key={row.criterion} className="border-b border-white/8 last:border-0">
                            <td className="px-3 py-2.5 text-[#d5deea]">{row.criterion}</td>
                            <td className="mono whitespace-nowrap px-3 py-2.5 text-right text-[#3ee0b0]">{row.points} pts</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => toggleHints(cap.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-[#d5deea] hover:bg-white/5"
                >
                  <Lightbulb size={15} className="text-[#f0b45a]" />
                  {hintsOpen ? 'Hide hints' : 'Show hints'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSolution(cap.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-[#d5deea] hover:bg-white/5"
                >
                  <Award size={15} className="text-[#3ee0b0]" />
                  {solOpen ? 'Hide reference solution' : 'Reveal reference solution'}
                  {solOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
                <Link
                  to={`/roadmap#${cap.level}`}
                  className="inline-flex items-center rounded-full border border-white/10 px-4 py-2 text-sm text-[#9aa8bb] hover:text-white"
                >
                  Review {cap.level} lessons →
                </Link>
              </div>

              {hintsOpen && (
                <div className="mt-4 rounded-2xl border border-[#f0b45a]/30 bg-[#f0b45a]/8 p-4">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#f0b45a]">Hints</p>
                  <ul className="mt-2 space-y-1.5 text-sm leading-6 text-[#d5deea]">
                    {cap.hints.map((h) => (
                      <li key={h}>• {h}</li>
                    ))}
                  </ul>
                </div>
              )}

              {solOpen && (
                <div className="mt-4 rounded-2xl border border-[#3ee0b0]/30 bg-[#090d13] p-5">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#3ee0b0]">Reference solution walkthrough</p>
                  <div className="mt-3 space-y-3 text-sm leading-6 text-[#d5deea]">
                    {cap.referenceSolution.map((step) => (
                      <p key={step}>{step}</p>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
