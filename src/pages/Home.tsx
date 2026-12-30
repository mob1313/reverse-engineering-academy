import { motion } from 'framer-motion'
import { ArrowRight, FlaskConical, Shield, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { lessons, levels } from '../content'
import { labs } from '../content/labs'
import { useProgress } from '../lib/progress'

export function HomePage() {
  const { state } = useProgress()
  const next = lessons.find((lesson) => !state.completedLessons.includes(lesson.slug)) ?? lessons[0]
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
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
            {[
              [String(lessons.length), 'lessons'],
              [String(labs.length), 'labs'],
              ['4', 'levels'],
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
          <pre className="mono text-sm leading-7 text-[#d5deea]">{`check:
  mov   eax, edi
  xor   eax, 0x37
  cmp   eax, 0x51
  jne   fail
  mov   eax, 1
  ret
fail:
  xor   eax, eax
  ret`}</pre>
        </motion.div>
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
        <h2 className="text-2xl font-semibold">Four levels, one path</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {levels.map((level) => (
            <Link key={level.id} to={`/roadmap#${level.id}`} className="glass rounded-2xl p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#7aa2ff]">{level.id}</p>
              <h3 className="mt-2 text-xl font-semibold">{level.title}</h3>
              <p className="mt-2 text-sm text-[#9aa8bb]">{level.blurb}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
