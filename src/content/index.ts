import type { Lesson, Level } from '../types'
import { beginnerLessons } from './lessons/beginner'
import { intermediateLessons } from './lessons/intermediate'
import { advancedLessons } from './lessons/advanced'
import { expertLessons } from './lessons/expert'
import { labs } from './labs'

export const lessons: Lesson[] = [
  ...beginnerLessons,
  ...intermediateLessons,
  ...advancedLessons,
  ...expertLessons,
]

export const levels: { id: Level; title: string; blurb: string }[] = [
  { id: 'beginner', title: 'Beginner', blurb: 'Foundations: bits, memory, CPUs, and your first listing.' },
  { id: 'intermediate', title: 'Intermediate', blurb: 'Assembly, formats, tools, and a repeatable analysis loop.' },
  { id: 'advanced', title: 'Advanced', blurb: 'Protections, platforms, firmware, and defensive research.' },
  { id: 'expert', title: 'Expert', blurb: 'Automation, symbolic reasoning, fuzzing, and original tooling.' },
]

export function lessonBySlug(slug: string) {
  return lessons.find((lesson) => lesson.slug === slug)
}

export function neighbors(slug: string) {
  const index = lessons.findIndex((lesson) => lesson.slug === slug)
  return {
    prev: index > 0 ? lessons[index - 1] : undefined,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : undefined,
  }
}

export function lessonsByLevel(level: Level) {
  return lessons.filter((lesson) => lesson.level === level)
}

export { labs }
