export type Level = 'beginner' | 'intermediate' | 'advanced' | 'expert'

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'code'; lang: string; code: string; caption?: string }
  | {
      type: 'callout'
      kind: 'note' | 'warn' | 'tip' | 'legal'
      title: string
      text: string
    }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'diagram'; id: DiagramId }

export type DiagramId =
  | 'compile-pipeline'
  | 'process-memory'
  | 'stack-frame'
  | 'pe-layout'
  | 'elf-layout'
  | 'analysis-loop'
  | 'android-apk'
  | 'cpu-cycle'

export type QuizQuestion = {
  id: string
  prompt: string
  choices: string[]
  answer: number
  explain: string
}

export type Lesson = {
  slug: string
  title: string
  level: Level
  track: string
  minutes: number
  summary: string
  objectives: string[]
  blocks: Block[]
  quiz: QuizQuestion[]
  labIds: string[]
}

export type LabMeta = {
  id: string
  title: string
  level: Level
  minutes: number
  summary: string
  skills: string[]
  xp: number
}

export type Badge = {
  id: string
  title: string
  description: string
}

export type ProgressState = {
  completedLessons: string[]
  quizScores: Record<string, number>
  completedLabs: string[]
  flags: string[]
  xp: number
  badges: string[]
  completedCapstones?: string[]
  completedWeeks?: number[]
  lastVisited?: string
}
