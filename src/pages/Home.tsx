import { motion } from 'framer-motion'
import { ArrowRight, FlaskConical, Shield, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { lessons, levels, lessonsByLevel } from '../content'
import { labs } from '../content/labs'
import { Highlight } from '../lib/highlight'
import { useProgress } from '../lib/progress'

const featuredLabs = ['x86-stepper', 'pe-parser', 'crackme-xor', 'yara']

export function HomePage() {
  const { state, hasLesson, hasLab } = useProgress()
  const next = lessons.find((lesson) => !state.completedLessons.includes(lesson.slug)) ?? lessons[0]
  const nextLab = labs.find((lab) => !state.completedLabs.includes(lab.id)) ?? labs[0]
  const lessonPct = Math.round((state.completedLessons.length / lessons.length) * 100)
  return (
    <div>
      <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-sm uppercase tracking-[0.22em] text-[#3ee0b0]">
            Reverse engineering · beginner to expert
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mt-4 text-5xl font-semibold leading-[1.05] md:text-6xl">
            Learn to read the machine.
          </motion.h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-[#9aa8bb]">
            REFORGE Academy is a complete path through bits, assembly, executable formats, tools, protections, and research workflows — with in-browser labs, crackmes, and progress that stays on your device.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={next ? `/learn/${next.slug}` : '/roadmap'} className="inline-flex items-center gap-2 rounded-full bg-[#3ee0b0] px-5 py-2.5 text-sm font-semibold text-[#062016]">
              {state.completedLessons.length ? 'Continue learning' : 'Start the path'} <ArrowRight size={16} />
            </Link>
            <Link to="/labs" className="rounded-full border border-white/10 px-5 py-2.5 text-sm">Open labs</Link>
            <Link to="/plan" className="rounded-full border border-white/10 px-5 py-2.5 text-sm">52-week plan</Link>
            <Link to="/capstones" className="rounded-full border border-white/10 px-5 py-2.5 text-sm">Capstones</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {[
              [String(lessons.length), 'lessons'],
              [String(labs.length), 'labs'],
              ['4', 'capstones'],
              ['52', 'week plan'],
            ].map(([n, label]) => (
              <div key={label} className="glass rounded-2xl p-4">
                <div className="text-2xl font-semibold">{n}</div>
                <div className="text-[#9aa8bb]">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass scan rounded-3xl p-5">
          <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#9aa8bb]">
            <span>live listing</span>
            <span className="text-[#3ee0b0]">x86-64</span>
          </div>
          <Highlight
            lang="asm"
            code={`check:
  mov   eax, edi
  xor   eax, 0x37
  cmp   eax, 0x51
  jne   fail
  mov   eax, 1
  ret
fail:
  xor   eax, eax
  ret`}
          />
        </motion.div>
      </section>

      <section className="mt-10 glass rounded-3xl p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#7aa2ff]">Your path</p>
            <h2 className="mt-1 text-2xl font-semibold">{state.completedLessons.length ? 'Pick up where you left off' : 'Start with the first listing'}</h2>
          </div>
          <p className="text-sm text-[#9aa8bb]">{state.completedLessons.length}/{lessons.length} lessons · {state.xp} XP</p>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/8">
          <div className="h-full rounded-full bg-[#3ee0b0]" style={{ width: `${lessonPct}%` }} />
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <Link to={`/learn/${next.slug}`} className="rounded-2xl border border-white/8 p-4 hover:bg-white/5">
            <p className="text-xs uppercase tracking-[0.14em] text-[#3ee0b0]">Next lesson</p>
            <p className="mt-2 font-medium">{next.title}</p>
            <p className="mt-1 text-sm text-[#9aa8bb]">{next.summary}</p>
          </Link>
          <Link to={`/labs/${nextLab.id}`} className="rounded-2xl border border-white/8 p-4 hover:bg-white/5">
            <p className="text-xs uppercase tracking-[0.14em] text-[#7aa2ff]">Next lab</p>
            <p className="mt-2 font-medium">{nextLab.title}</p>
            <p className="mt-1 text-sm text-[#9aa8bb]">{nextLab.summary}</p>
          </Link>
        </div>
      </section>

      <section className="mt-16 grid gap-4 md:grid-cols-3">
        {[
          { icon: Sparkles, title: 'A real curriculum', text: 'Foundations through expert topics: formats, mobile, firmware, fuzzing, and AI-assisted analysis.' },
          { icon: FlaskConical, title: 'Labs that run here', text: 'Steppers, parsers, hex editing, crackmes, and quizzes — no install required to start.' },
          { icon: Shield, title: 'Legal and defensive', text: 'Practice on teaching binaries and authorized targets. Malware content is triage and lab safety.' },
        ].map((card) => (
          <div key={card.title} className="glass rounded-2xl p-5">
            <card.icon className="text-[#3ee0b0]" />
            <h2 className="mt-3 text-lg font-semibold">{card.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#9aa8bb]">{card.text}</p>
          </div>
        ))}
      </section>

      <section className="mt-16">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-2xl font-semibold">Labs worth opening first</h2>
          <Link to="/labs" className="text-sm text-[#3ee0b0]">All labs</Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {featuredLabs.map((id) => {
            const lab = labs.find((item) => item.id === id)!
            return (
              <Link key={lab.id} to={`/labs/${lab.id}`} className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#7aa2ff]">{lab.level}</span>
                  {hasLab(lab.id) && <span className="text-xs text-[#3ee0b0]">Completed</span>}
                </div>
                <h3 className="mt-2 text-xl font-semibold">{lab.title}</h3>
                <p className="mt-2 text-sm text-[#9aa8bb]">{lab.summary}</p>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold">Four levels, one path</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {levels.map((level) => {
            const group = lessonsByLevel(level.id)
            const done = group.filter((lesson) => hasLesson(lesson.slug)).length
            return (
              <Link key={level.id} to={`/roadmap#${level.id}`} className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#7aa2ff]">{level.id}</p>
                  <p className="text-xs text-[#9aa8bb]">{done}/{group.length}</p>
                </div>
                <h3 className="mt-2 text-xl font-semibold">{level.title}</h3>
                <p className="mt-2 text-sm text-[#9aa8bb]">{level.blurb}</p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/8">
                  <div className="h-full rounded-full bg-[#7aa2ff]" style={{ width: `${Math.round((done / group.length) * 100)}%` }} />
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
