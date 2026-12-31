import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Award,
  BookOpen,
  Calendar,
  Compass,
  FlaskConical,
  GraduationCap,
  Menu,
  Search,
  Shield,
  Trophy,
  X,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { labs } from '../content/labs'
import { allLessonSlugs } from '../content/progressMeta'
import { levelFromXp, useProgress } from '../lib/progress'

const LESSON_COUNT = allLessonSlugs.length

const SearchDialog = lazy(() => import('./SearchDialog').then((m) => ({ default: m.SearchDialog })))

const nav = [
  { to: '/', label: 'Home', icon: Compass, end: true },
  { to: '/roadmap', label: 'Roadmap', icon: GraduationCap },
  { to: '/labs', label: 'Labs', icon: FlaskConical },
  { to: '/capstones', label: 'Capstones', icon: Award },
  { to: '/plan', label: '52-Week Plan', icon: Calendar },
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
  const reduceMotion = useReducedMotion()
  const level = levelFromXp(state.xp)
  const done = state.completedLessons.length
  const total = LESSON_COUNT

  useEffect(() => {
    visit(location.pathname)
    setOpen(false)
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1))
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
    } else {
      window.scrollTo(0, 0)
    }
  }, [location.pathname, location.hash, visit])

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
      <a href="#main" className="skip-link">Skip to content</a>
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
          <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Primary">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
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
            <button
              type="button"
              className="lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-white/5 px-4 py-3 lg:hidden">
            <nav className="grid gap-2" aria-label="Mobile">
              {nav.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className="rounded-xl px-3 py-2 text-sm text-[#d5deea] hover:bg-white/5">
                  {item.label}
                </NavLink>
              ))}
              <button type="button" onClick={() => setSearch(true)} className="rounded-xl px-3 py-2 text-left text-sm">
                Search
              </button>
            </nav>
          </div>
        )}
      </header>
      <AnimatePresence mode="wait">
        <motion.main
          id="main"
          key={location.pathname}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
          className="mx-auto max-w-7xl px-4 py-8"
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <footer className="border-t border-white/5 px-4 py-8 text-sm text-[#9aa8bb]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>REFORGE Academy · educational reverse engineering · {LESSON_COUNT} lessons · {labs.length} labs · 4 capstones · 52-week plan</p>
          <p>Practice only on software you own or are authorized to analyze.</p>
        </div>
      </footer>
      {search && (
        <Suspense fallback={null}>
          <SearchDialog open={search} onClose={() => setSearch(false)} />
        </Suspense>
      )}
    </div>
  )
}
