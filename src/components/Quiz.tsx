import { useState } from 'react'
import type { QuizQuestion } from '../types'
import { useProgress } from '../lib/progress'

export function Quiz({ slug, questions }: { slug: string; questions: QuizQuestion[] }) {
  const { recordQuiz, state } = useProgress()
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const score = questions.filter((q) => answers[q.id] === q.answer).length

  return (
    <section className="glass mt-10 rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Check your understanding</h2>
        {state.quizScores[slug] !== undefined && (
          <span className="text-sm text-[#3ee0b0]">Best {state.quizScores[slug]}%</span>
        )}
      </div>
      <div className="space-y-5">
        {questions.map((question, index) => (
          <fieldset key={question.id} className="rounded-xl border border-white/8 p-4">
            <legend className="px-1 text-sm font-medium">
              {index + 1}. {question.prompt}
            </legend>
            <div className="mt-3 grid gap-2">
              {question.choices.map((choice, choiceIndex) => {
                const selected = answers[question.id] === choiceIndex
                const correct = submitted && choiceIndex === question.answer
                const wrong = submitted && selected && choiceIndex !== question.answer
                return (
                  <label
                    key={choice}
                    className={`cursor-pointer rounded-lg border px-3 py-2 text-sm ${
                      correct
                        ? 'border-[#3ee0b0]/50 bg-[#3ee0b0]/10'
                        : wrong
                          ? 'border-[#ff7a90]/50 bg-[#ff7a90]/10'
                          : selected
                            ? 'border-[#7aa2ff]/50 bg-[#7aa2ff]/10'
                            : 'border-white/8'
                    }`}
                  >
                    <input
                      type="radio"
                      className="mr-2"
                      name={question.id}
                      checked={selected}
                      onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: choiceIndex }))}
                    />
                    {choice}
                  </label>
                )
              })}
            </div>
            {submitted && <p className="mt-2 text-sm text-[#9aa8bb]">{question.explain}</p>}
          </fieldset>
        ))}
      </div>
      <button
        type="button"
        className="mt-5 rounded-full bg-[#3ee0b0] px-4 py-2 text-sm font-semibold text-[#062016] disabled:opacity-40"
        disabled={Object.keys(answers).length < questions.length}
        onClick={() => {
          setSubmitted(true)
          recordQuiz(slug, score, questions.length)
        }}
      >
        {submitted ? `Score ${score}/${questions.length}` : Object.keys(answers).length < questions.length ? 'Answer every question' : 'Submit quiz'}
      </button>
    </section>
  )
}
