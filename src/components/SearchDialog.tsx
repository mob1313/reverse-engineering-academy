import Fuse from 'fuse.js'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { capstones, lessons, practicePlan } from '../content'
import { cheatSheets } from '../content/cheatsheets'
import { glossary } from '../content/glossary'
import { labs } from '../content/labs'

type Hit = { title: string; href: string; kind: string; blurb: string }

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const fuse = useMemo(() => {
    const docs: Hit[] = [
      ...lessons.map((lesson) => ({
        title: lesson.title,
        href: `/learn/${lesson.slug}`,
        kind: 'Lesson',
        blurb: lesson.summary,
      })),
      ...labs.map((lab) => ({
        title: lab.title,
        href: `/labs/${lab.id}`,
        kind: 'Lab',
        blurb: lab.summary,
      })),
      ...glossary.map((entry) => ({
        title: entry.term,
        href: `/glossary?q=${encodeURIComponent(entry.term)}`,
        kind: 'Glossary',
        blurb: entry.definition,
      })),
      ...capstones.map((cap) => ({
        title: cap.title,
        href: `/capstones#${cap.id}`,
        kind: 'Capstone',
        blurb: cap.brief,
      })),
      ...practicePlan.map((w) => ({
        title: `Week ${w.week}: ${w.title}`,
        href: '/plan',
        kind: '52-Week Plan',
        blurb: w.focus,
      })),
      ...cheatSheets.map((sheet) => ({
        title: sheet.title,
        href: '/cheatsheets',
        kind: 'Cheat sheet',
        blurb: sheet.summary,
      })),
    ]
    return new Fuse(docs, { keys: ['title', 'blurb', 'kind'], threshold: 0.34 })
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  const results = query.trim() ? fuse.search(query).slice(0, 12).map((r) => r.item) : []

  return (
    <div className="fixed inset-0 z-50 bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="glass mx-auto mt-20 max-w-2xl rounded-2xl p-4"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
      >
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search lessons, labs, glossary…"
          className="w-full rounded-xl border border-white/10 bg-[#090d13] px-4 py-3 text-white outline-none"
        />
        <div className="mt-3 max-h-80 overflow-auto">
          {results.map((hit) => (
            <Link
              key={hit.href + hit.title}
              to={hit.href}
              onClick={onClose}
              className="block rounded-xl px-3 py-2 hover:bg-white/5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{hit.title}</span>
                <span className="text-[11px] uppercase tracking-wider text-[#3ee0b0]">{hit.kind}</span>
              </div>
              <p className="line-clamp-2 text-sm text-[#9aa8bb]">{hit.blurb}</p>
            </Link>
          ))}
          {query && results.length === 0 && <p className="px-3 py-6 text-sm text-[#9aa8bb]">No matches.</p>}
          {!query && <p className="px-3 py-6 text-sm text-[#9aa8bb]">Type to search the curriculum. Esc closes this dialog.</p>}
        </div>
      </div>
    </div>
  )
}
