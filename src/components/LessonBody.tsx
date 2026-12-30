import type { Block } from '../types'
import { Diagram } from './Diagrams'
import { Highlight } from '../lib/highlight'

export function LessonBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5 text-[17px] leading-8 text-[#d5deea]">
      {blocks.map((block, index) => {
        if (block.type === 'p') return <p key={index}>{block.text}</p>
        if (block.type === 'h') return <h2 key={index} className="pt-4 text-2xl font-semibold text-white">{block.text}</h2>
        if (block.type === 'ul') {
          return (
            <ul key={index} className="list-disc space-y-1 pl-6">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )
        }
        if (block.type === 'ol') {
          return (
            <ol key={index} className="list-decimal space-y-1 pl-6">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          )
        }
        if (block.type === 'code') {
          return (
            <figure key={index}>
              <Highlight code={block.code} lang={block.lang} />
              {block.caption && <figcaption className="mt-2 text-sm text-[#9aa8bb]">{block.caption}</figcaption>}
            </figure>
          )
        }
        if (block.type === 'callout') {
          const tone =
            block.kind === 'warn' || block.kind === 'legal'
              ? 'border-[#f0b45a]/40 bg-[#f0b45a]/8'
              : block.kind === 'tip'
                ? 'border-[#3ee0b0]/40 bg-[#3ee0b0]/8'
                : 'border-[#7aa2ff]/40 bg-[#7aa2ff]/8'
          return (
            <aside key={index} className={`rounded-2xl border p-4 ${tone}`}>
              <p className="text-sm font-semibold uppercase tracking-[0.14em]">{block.title}</p>
              <p className="mt-2 text-[15px] leading-7">{block.text}</p>
            </aside>
          )
        }
        if (block.type === 'table') {
          return (
            <div key={index} className="overflow-auto rounded-2xl border border-white/8">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/5 text-[#9aa8bb]">
                  <tr>
                    {block.headers.map((header) => (
                      <th key={header} className="px-3 py-2 font-medium">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row) => (
                    <tr key={row.join('|')} className="border-t border-white/6">
                      {row.map((cell) => (
                        <td key={cell} className="px-3 py-2 align-top">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        return (
          <div key={index} className="glass rounded-2xl p-4">
            <Diagram id={block.id} />
          </div>
        )
      })}
    </div>
  )
}
