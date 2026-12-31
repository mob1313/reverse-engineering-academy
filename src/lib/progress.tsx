import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { allCapstoneIds, allLabIds, allLessonSlugs, lessonSlugsByLevel } from '../content/progressMeta'
import type { Badge, Level, ProgressState } from '../types'

const STORAGE_KEY = 'reforge-progress-v1'

export const BADGES: Badge[] = [
  { id: 'first-lesson', title: 'First Decode', description: 'Complete your first lesson.' },
  { id: 'quiz-ace', title: 'Quiz Ace', description: 'Score 100% on any lesson quiz.' },
  { id: 'hex-adept', title: 'Hex Adept', description: 'Finish the hex viewer lab.' },
  { id: 'stepper', title: 'Single Step', description: 'Complete an assembly stepper lab.' },
  { id: 'format-reader', title: 'Format Reader', description: 'Parse a PE or ELF header.' },
  { id: 'crackme', title: 'Flag Hunter', description: 'Submit a correct crackme flag.' },
  { id: 'beginner-track', title: 'Foundations', description: 'Finish every beginner lesson.' },
  { id: 'intermediate-track', title: 'Analyst', description: 'Finish every intermediate lesson.' },
  { id: 'advanced-track', title: 'Operator', description: 'Finish every advanced lesson.' },
  { id: 'expert-track', title: 'Researcher', description: 'Finish every expert lesson.' },
  { id: 'lab-rat', title: 'Lab Rat', description: 'Complete eight labs.' },
  { id: 'capstone-builder', title: 'Capstone Builder', description: 'Complete your first level capstone project.' },
  { id: 'capstone-master', title: 'Capstone Master', description: 'Complete all four level capstone projects.' },
  { id: 'plan-quarter', title: 'Quarter Streak', description: 'Check off 13 weeks in the 52-week practice plan.' },
  { id: 'completionist', title: 'Full Stack Analyst', description: 'Finish every lesson and lab.' },
]

const empty: ProgressState = {
  completedLessons: [],
  quizScores: {},
  completedLabs: [],
  flags: [],
  xp: 0,
  badges: [],
  completedCapstones: [],
  completedWeeks: [],
}

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as ProgressState
    return {
      ...empty,
      ...parsed,
      completedCapstones: parsed.completedCapstones ?? [],
      completedWeeks: parsed.completedWeeks ?? [],
    }
  } catch {
    return empty
  }
}

function save(state: ProgressState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

type ProgressContextValue = {
  state: ProgressState
  completeLesson: (slug: string, xp?: number) => void
  recordQuiz: (slug: string, score: number, total: number) => void
  completeLab: (id: string, xp?: number) => void
  completeCapstone: (id: string, xp?: number) => void
  toggleWeek: (week: number) => void
  submitFlag: (flag: string, labId: string, xp?: number) => boolean
  visit: (path: string) => void
  reset: () => void
  hasLesson: (slug: string) => boolean
  hasLab: (id: string) => boolean
  hasCapstone: (id: string) => boolean
  hasWeek: (week: number) => boolean
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

function unique(list: string[], value: string) {
  return list.includes(value) ? list : [...list, value]
}

function withBadges(state: ProgressState, extra: string[]): ProgressState {
  return { ...state, badges: extra.reduce((acc, id) => unique(acc, id), state.badges) }
}

function trackBadges(completedLessons: string[], completedLabs: string[]) {
  const extras: string[] = []
  const levels: Level[] = ['beginner', 'intermediate', 'advanced', 'expert']
  for (const level of levels) {
    const group = lessonSlugsByLevel[level]
    if (group.length && group.every((slug) => completedLessons.includes(slug))) {
      extras.push(`${level}-track`)
    }
  }
  if (completedLabs.length >= 8) extras.push('lab-rat')
  if (
    allLessonSlugs.every((slug) => completedLessons.includes(slug)) &&
    allLabIds.every((id) => completedLabs.includes(id))
  ) {
    extras.push('completionist')
  }
  return extras
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() =>
    typeof window === 'undefined' ? empty : load(),
  )

  const commit = useCallback((next: ProgressState) => {
    setState(next)
    save(next)
  }, [])

  const completeLesson = useCallback(
    (slug: string, xp = 40) => {
      setState((prev) => {
        if (prev.completedLessons.includes(slug)) return prev
        const completedLessons = [...prev.completedLessons, slug]
        const next = withBadges(
          {
            ...prev,
            completedLessons,
            xp: prev.xp + xp,
          },
          ['first-lesson', ...trackBadges(completedLessons, prev.completedLabs)],
        )
        save(next)
        return next
      })
    },
    [],
  )

  const recordQuiz = useCallback((slug: string, score: number, total: number) => {
    setState((prev) => {
      const pct = total === 0 ? 0 : Math.round((score / total) * 100)
      const already = prev.quizScores[slug] ?? -1
      const gained = pct > already ? Math.max(0, pct - Math.max(already, 0)) : 0
      const next = withBadges(
        {
          ...prev,
          quizScores: { ...prev.quizScores, [slug]: Math.max(already, pct) },
          xp: prev.xp + Math.round(gained / 5),
        },
        pct === 100 ? ['quiz-ace'] : [],
      )
      save(next)
      return next
    })
  }, [])

  const completeLab = useCallback((id: string, xp = 80) => {
    setState((prev) => {
      if (prev.completedLabs.includes(id)) return prev
      const extras: string[] = []
      if (id === 'hex') extras.push('hex-adept')
      if (id.includes('stepper') || id === 'stack') extras.push('stepper')
      if (id === 'pe-parser' || id === 'elf-parser') extras.push('format-reader')
      const completedLabs = [...prev.completedLabs, id]
      const next = withBadges(
        {
          ...prev,
          completedLabs,
          xp: prev.xp + xp,
        },
        [...extras, ...trackBadges(prev.completedLessons, completedLabs)],
      )
      save(next)
      return next
    })
  }, [])

  const completeCapstone = useCallback((id: string, xp = 250) => {
    setState((prev) => {
      const existing = prev.completedCapstones ?? []
      if (existing.includes(id)) return prev
      const completedCapstones = [...existing, id]
      const extras = ['capstone-builder']
      if (allCapstoneIds.every((cid) => completedCapstones.includes(cid))) {
        extras.push('capstone-master')
      }
      const next = withBadges(
        {
          ...prev,
          completedCapstones,
          xp: prev.xp + xp,
        },
        extras,
      )
      save(next)
      return next
    })
  }, [])

  const toggleWeek = useCallback((week: number) => {
    setState((prev) => {
      const existing = prev.completedWeeks ?? []
      const removing = existing.includes(week)
      const completedWeeks = removing ? existing.filter((w) => w !== week) : [...existing, week]
      const extras = completedWeeks.length >= 13 ? ['plan-quarter'] : []
      const next = withBadges(
        {
          ...prev,
          completedWeeks,
        },
        extras,
      )
      save(next)
      return next
    })
  }, [])

  const submitFlag = useCallback((flag: string, labId: string, xp = 120) => {
    const normalized = flag.trim()
    let accepted = false
    setState((prev) => {
      if (prev.flags.includes(`${labId}:${normalized}`)) {
        accepted = true
        return prev
      }
      accepted = true
      const completedLabs = unique(prev.completedLabs, labId)
      const next = withBadges(
        {
          ...prev,
          flags: [...prev.flags, `${labId}:${normalized}`],
          completedLabs,
          xp: prev.xp + (prev.completedLabs.includes(labId) ? 0 : xp),
        },
        ['crackme', ...trackBadges(prev.completedLessons, completedLabs)],
      )
      save(next)
      return next
    })
    return accepted
  }, [])

  const visit = useCallback((path: string) => {
    setState((prev) => {
      if (prev.lastVisited === path) return prev
      const next = { ...prev, lastVisited: path }
      save(next)
      return next
    })
  }, [])

  const reset = useCallback(() => {
    commit(empty)
  }, [commit])

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      completeLesson,
      recordQuiz,
      completeLab,
      completeCapstone,
      toggleWeek,
      submitFlag,
      visit,
      reset,
      hasLesson: (slug) => state.completedLessons.includes(slug),
      hasLab: (id) => state.completedLabs.includes(id),
      hasCapstone: (id) => (state.completedCapstones ?? []).includes(id),
      hasWeek: (week) => (state.completedWeeks ?? []).includes(week),
    }),
    [state, completeLesson, recordQuiz, completeLab, completeCapstone, toggleWeek, submitFlag, visit, reset],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}

export function levelFromXp(xp: number) {
  return Math.floor(Math.sqrt(xp / 40)) + 1
}
