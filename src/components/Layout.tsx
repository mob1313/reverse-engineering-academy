import { AnimatePresence, motion } from 'framer-motion'
import {
  BookOpen,
  Compass,
  FlaskConical,
  GraduationCap,
  Menu,
  Search,
  Shield,
  Trophy,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { lessons } from '../content'
import { labs } from '../content/labs'
import { levelFromXp, useProgress } from '../lib/progress'
import { SearchDialog } from './SearchDialog'

const nav = [
  { to: '/', label: 'Home', icon: Compass },
  { to: '/roadmap', label: 'Roadmap', icon: GraduationCap },
  { to: '/labs', label: 'Labs', icon: FlaskConical },
  { to: '/cheatsheets', label: 'Cheats', icon: BookOpen },
  { to: '/resources', label: 'Resources', icon: Shield },
  { to: '/glossary', label: 'Glossary', icon: Shield },
  { to: '/progress', label: 'Progress', icon: Trophy },
]

export function Layout() {
  const location = useLocation()
  const { state, visit } = useProgress()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState(false)
  const level = levelFromXp(state.xp)
  const done = state.completedLessons.length
  const total = lessons.length || 1

  useEffect(() => {
    visit(location.pathname)
    setOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname, visit])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearch(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const pct = useMemo(() => Math.round((done / total) * 100), [done, total])

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#07090d]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#122018] text-sm font-bold text-[#3ee0b0] ring-1 ring-[#3ee0b0]/30">
              RF
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-wide">REFORGE</span>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-[#9aa8bb]">Academy</span>
            </span>
          </Link>
          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm ${isActive ? 'bg-white/8 text-white' : 'text-[#9aa8bb] hover:text-white'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearch(true)}
              className="hidden items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-sm text-[#9aa8bb] sm:flex"
            >
              <Search size={14} /> Search
              <kbd className="mono text-[10px] text-[#6d7c90]">⌘K</kbd>
            </button>
            <Link to="/progress" className="hidden rounded-full border border-white/10 px-3 py-1.5 text-xs text-[#9aa8bb] md:block">
              L{level} · {state.xp} XP · {pct}%
            </Link>
            <button type="button" className="lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Open menu">
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-white/5 px-4 py-3 lg:hidden">
            <div className="grid gap-2">
              {nav.map((item) => (
                <NavLink key={item.to} to={item.to} className="rounded-xl px-3 py-2 text-sm text-[#d5deea] hover:bg-white/5">
                  {item.label}
                </NavLink>
              ))}
              <button type="button" onClick={() => setSearch(true)} className="rounded-xl px-3 py-2 text-left text-sm">
                Search
              </button>
            </div>
          </div>
        )}
      </header>
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="mx-auto max-w-7xl px-4 py-8"
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <footer className="border-t border-white/5 px-4 py-8 text-sm text-[#9aa8bb]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>REFORGE Academy · educational reverse engineering · {lessons.length} lessons · {labs.length} labs</p>
          <p>Practice only on software you own or are authorized to analyze.</p>
        </div>
      </footer>
      <SearchDialog open={search} onClose={() => setSearch(false)} />
    </div>
  )
}
