import { Link } from 'react-router-dom'
import { labs } from '../content/labs'
import { useProgress } from '../lib/progress'

export function LabsPage() {
  const { hasLab } = useProgress()
  return (
    <div>
      <p className="text-sm uppercase tracking-[0.18em] text-[#3ee0b0]">Practice</p>
      <h1 className="mt-2 text-4xl font-semibold">Interactive labs</h1>
      <p className="mt-3 max-w-2xl text-[#9aa8bb]">
        Every lab runs in the browser. Step assembly, parse headers, patch bytes, and solve self-authored crackmes.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {labs.map((lab) => (
          <Link key={lab.id} to={`/labs/${lab.id}`} className="glass rounded-2xl p-5 transition hover:-translate-y-0.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs uppercase tracking-[0.16em] text-[#7aa2ff]">{lab.level}</span>
              {hasLab(lab.id) && <span className="text-xs text-[#3ee0b0]">Completed</span>}
            </div>
            <h2 className="mt-2 text-xl font-semibold">{lab.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#9aa8bb]">{lab.summary}</p>
            <p className="mt-3 text-xs text-[#6d7c90]">{lab.minutes} min · {lab.xp} XP</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
