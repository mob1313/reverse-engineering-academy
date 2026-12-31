import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { cheatSheets } from '../content/cheatsheets'
import { glossary } from '../content/glossary'
import { resources } from '../content/resources'
import { BADGES, useProgress } from '../lib/progress'
import { capstones, lessons, practicePlan } from '../content'
import { labs } from '../content/labs'

export function GlossaryPage() {
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  useEffect(() => {
    const next = params.get('q')
    if (next) setQuery(next)
  }, [params])
  const filtered = glossary.filter((entry) => `${entry.term} ${entry.definition}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <div>
      <h1 className="text-4xl font-semibold">Glossary</h1>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter terms" className="mt-5 w-full rounded-xl border border-white/10 bg-[#090d13] px-4 py-3" />
      <div className="mt-6 grid gap-3">
        {filtered.map((entry) => (
          <article key={entry.term} className="glass rounded-2xl p-4">
            <h2 className="font-semibold text-[#3ee0b0]">{entry.term}</h2>
            <p className="mt-1 text-sm leading-6 text-[#d5deea]">{entry.definition}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

export function CheatsheetsPage() {
  return (
    <div>
      <h1 className="text-4xl font-semibold">Cheat sheets</h1>
      <div className="mt-6 space-y-6">
        {cheatSheets.map((sheet) => (
          <section key={sheet.id} className="glass rounded-2xl p-5">
            <h2 className="text-xl font-semibold">{sheet.title}</h2>
            <p className="mt-1 text-sm text-[#9aa8bb]">{sheet.summary}</p>
            {sheet.sections.map((section) => (
              <div key={section.heading} className="mt-4 overflow-auto">
                <h3 className="mb-2 text-sm uppercase tracking-[0.14em] text-[#7aa2ff]">{section.heading}</h3>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>{section.headers.map((h) => <th key={h} className="px-2 py-1 text-[#9aa8bb]">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {section.rows.map((row) => (
                      <tr key={row.join('|')} className="border-t border-white/6">
                        {row.map((cell) => <td key={cell} className="mono px-2 py-1">{cell}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}

export function ResourcesPage() {
  const groups = useMemo(() => {
    const map = new Map<string, typeof resources>()
    resources.forEach((item) => {
      map.set(item.kind, [...(map.get(item.kind) ?? []), item])
    })
    return [...map.entries()]
  }, [])
  return (
    <div>
      <h1 className="text-4xl font-semibold">Resources</h1>
      <p className="mt-3 text-[#9aa8bb]">Tools, specs, and practice platforms. Versions noted where the 2026 landscape moved.</p>
      {groups.map(([kind, items]) => (
        <section key={kind} className="mt-8">
          <h2 className="text-xl font-semibold capitalize">{kind}</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {items.map((item) => (
              <a key={item.url} href={item.url} target="_blank" rel="noreferrer" className="glass rounded-2xl p-4">
                <h3 className="font-medium text-[#3ee0b0]">{item.title}</h3>
                <p className="mt-1 text-sm text-[#9aa8bb]">{item.blurb}</p>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function ProgressPage() {
  const { state, reset } = useProgress()
  return (
    <div>
      <h1 className="text-4xl font-semibold">Your progress</h1>
      <p className="mt-3 text-[#9aa8bb]">Stored locally in this browser. No account required.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {[
          [state.xp, 'XP'],
          [`${state.completedLessons.length}/${lessons.length}`, 'Lessons'],
          [`${state.completedLabs.length}/${labs.length}`, 'Labs'],
          [`${(state.completedCapstones ?? []).length}/${capstones.length}`, 'Capstones'],
          [`${(state.completedWeeks ?? []).length}/${practicePlan.length}`, 'Plan weeks'],
          [state.badges.length, 'Badges'],
        ].map(([n, label]) => (
          <div key={String(label)} className="glass rounded-2xl p-4">
            <div className="text-2xl font-semibold">{n}</div>
            <div className="text-sm text-[#9aa8bb]">{label}</div>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {BADGES.map((badge) => {
          const earned = state.badges.includes(badge.id)
          return (
            <div key={badge.id} className={`rounded-2xl border p-4 ${earned ? 'border-[#3ee0b0]/40 bg-[#3ee0b0]/8' : 'border-white/8 opacity-60'}`}>
              <h2 className="font-semibold">{badge.title}</h2>
              <p className="text-sm text-[#9aa8bb]">{badge.description}</p>
            </div>
          )
        })}
      </div>
      <button type="button" onClick={reset} className="mt-8 rounded-full border border-white/10 px-4 py-2 text-sm">Reset progress</button>
    </div>
  )
}
