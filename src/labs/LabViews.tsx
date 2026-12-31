import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Highlight } from '../lib/highlight'
import { useProgress } from '../lib/progress'
import { SAMPLE_ARM, assembleArm, createArmState, stepArm, type ArmState } from './engine/arm'
import { IoctlDispatchLab, UartBootLab, WasmReaderLab } from './ExtraLabViews'
import { CRACKMES, checkCrackme } from './engine/crackmes'
import {
  buildSampleElf,
  buildSamplePe,
  extractAsciiStrings,
  parseElf,
  parsePe,
  toHexDump,
} from './engine/formats'
import {
  SAMPLE_STACK,
  SAMPLE_X86,
  assembleX86,
  createX86State,
  hex64,
  stepX86,
  type X86Program,
  type X86State,
} from './engine/x86'

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass rounded-2xl p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#9aa8bb]">{title}</h2>
      {children}
    </section>
  )
}

function Feedback({ tone, children }: { tone: 'ok' | 'bad' | 'hint' | 'idle'; children: ReactNode }) {
  const color =
    tone === 'ok' ? 'text-[#3ee0b0]' : tone === 'bad' ? 'text-[#ff7a90]' : tone === 'hint' ? 'text-[#f0b45a]' : 'text-[#9aa8bb]'
  return <p className={`mt-3 text-sm leading-6 ${color}`}>{children}</p>
}

function LabGate({ id, ready, hint }: { id: string; ready: boolean; hint: string }) {
  const { completeLab, hasLab } = useProgress()
  const done = hasLab(id)
  useEffect(() => {
    if (ready) completeLab(id)
  }, [ready, id, completeLab])
  return (
      <div className="mt-4 rounded-xl border border-white/8 bg-white/5 px-3 py-3">
      <p className="text-sm text-[#d5deea]">{done || ready ? 'Lab complete. XP is stored on this device.' : hint}</p>
    </div>
  )
}

function HintButton({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-3">
      <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm" onClick={() => setOpen(true)}>
        Hint
      </button>
      {open && <Feedback tone="hint">{text}</Feedback>}
    </div>
  )
}

export function NumbersLab() {
  const [raw, setRaw] = useState('42')
  const parsed = Number(raw)
  const valid = raw.trim() !== '' && Number.isFinite(parsed)
  const value = valid ? parsed | 0 : 0
  const bits = (value >>> 0).toString(2).padStart(32, '0')
  const challenge = -42
  const expected = ((256 + challenge) & 0xff).toString(16)
  const [answer, setAnswer] = useState('')
  const normalized = answer.trim().toLowerCase().replace(/^0x/, '')
  const solved = normalized === expected
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Value">
        <label className="text-sm text-[#9aa8bb]" htmlFor="numbers-value">Signed or unsigned decimal</label>
        <input
          id="numbers-value"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          className="mt-2 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2"
        />
        {!valid && <Feedback tone="bad">Enter a decimal integer.</Feedback>}
        <dl className="mono mt-4 space-y-2 text-sm">
          <div>hex 0x{(value >>> 0).toString(16)}</div>
          <div>unsigned {value >>> 0}</div>
          <div>signed int32 {value | 0}</div>
          <div>bin {bits}</div>
        </dl>
      </Panel>
      <Panel title="Two’s complement drill">
        <p className="text-sm leading-6 text-[#9aa8bb]">
          An 8-bit store of {challenge} is the low byte of the two’s complement encoding. Invert the bits of 42
          (<span className="mono">0x2a</span>) and add one, then enter the hex byte.
        </p>
        <input
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="hex byte, e.g. d6"
          className="mono mt-3 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2"
        />
        {answer && <Feedback tone={solved ? 'ok' : 'bad'}>{solved ? 'Correct: -42 is 0xd6 as an unsigned 8-bit pattern.' : 'Not yet. 0x2a inverted is 0xd5; add one.'}</Feedback>}
        <HintButton text="Start from +42 = 0x2a = 00101010. Invert to 11010101, then add 1 to get 11010110 = 0xd6." />
        <LabGate id="numbers" ready={solved} hint="Solve the two’s complement drill to complete this lab." />
      </Panel>
    </div>
  )
}

export function EndianLab() {
  const [value, setValue] = useState('0x12345678')
  const cleaned = value.trim().toLowerCase().replace(/^0x/, '')
  const valid = /^[0-9a-f]{1,8}$/.test(cleaned)
  const n = valid ? Number.parseInt(cleaned, 16) >>> 0 : 0
  const le = [0, 8, 16, 24].map((s) => ((n >>> s) & 0xff).toString(16).padStart(2, '0')).join(' ')
  const be = [24, 16, 8, 0].map((s) => ((n >>> s) & 0xff).toString(16).padStart(2, '0')).join(' ')
  const [guess, setGuess] = useState('')
  const solved = guess.trim().toLowerCase().replace(/^0x/, '').replace(/\s+/g, '') === '78563412'
  return (
    <Panel title="Same integer, two layouts">
      <label className="text-sm text-[#9aa8bb]" htmlFor="endian-value">32-bit hex integer</label>
      <input id="endian-value" value={value} onChange={(e) => setValue(e.target.value)} className="mono mt-2 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      {!valid && <Feedback tone="bad">Enter 1 to 8 hex digits. Invalid input is not treated as zero silently.</Feedback>}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-[#090d13] p-4">
          <p className="text-xs uppercase tracking-wider text-[#3ee0b0]">Little endian</p>
          <p className="mono mt-2 text-lg">{valid ? le : '—'}</p>
        </div>
        <div className="rounded-xl bg-[#090d13] p-4">
          <p className="text-xs uppercase tracking-wider text-[#7aa2ff]">Big endian</p>
          <p className="mono mt-2 text-lg">{valid ? be : '—'}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-[#9aa8bb]">A dump shows <span className="mono text-white">78 56 34 12</span>. What 32-bit value is that in little-endian hex?</p>
      <input value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="0x........" className="mono mt-2 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      {guess && <Feedback tone={solved ? 'ok' : 'bad'}>{solved ? 'Correct: little-endian 78 56 34 12 is 0x12345678.' : 'Read the bytes from lowest address as the least significant byte.'}</Feedback>}
      <HintButton text="Little endian stores the least significant byte first, so 78 is bits 0-7 of the integer." />
      <LabGate id="endian" ready={solved} hint="Recover the little-endian integer from the dump to complete this lab." />
    </Panel>
  )
}

export function HexLab() {
  const initial = useMemo(() => buildSamplePe(), [])
  const [bytes, setBytes] = useState(() => new Uint8Array(initial))
  const [offsetRaw, setOffsetRaw] = useState('0')
  const [patch, setPatch] = useState('90')
  const [message, setMessage] = useState('')
  const [tone, setTone] = useState<'ok' | 'bad' | 'idle'>('idle')
  const [guess, setGuess] = useState('')
  const flagOffset = 0x200
  const solved = Number.parseInt(guess.trim().toLowerCase().replace(/^0x/, ''), 16) === flagOffset
  return (
    <div className="grid gap-4">
      <Panel title="Hex dump">
        <pre className="code-block mono max-h-80 overflow-auto p-4 text-xs leading-6">{toHexDump(bytes)}</pre>
      </Panel>
      <Panel title="Patch a byte">
        <div className="flex flex-wrap gap-2">
          <input aria-label="Byte offset" value={offsetRaw} onChange={(e) => setOffsetRaw(e.target.value)} className="mono rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
          <input aria-label="Hex byte" value={patch} onChange={(e) => setPatch(e.target.value)} className="mono rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
          <button
            type="button"
            className="rounded-full border border-white/10 px-4 py-2 text-sm"
            onClick={() => {
              const offset = Number.parseInt(offsetRaw.trim().toLowerCase().replace(/^0x/, ''), offsetRaw.trim().toLowerCase().startsWith('0x') || /[a-f]/i.test(offsetRaw) ? 16 : 10)
              const byte = Number.parseInt(patch.trim().replace(/^0x/i, ''), 16)
              if (!Number.isInteger(offset) || offset < 0 || offset >= bytes.length) {
                setTone('bad')
                setMessage(`Offset must be between 0 and 0x${(bytes.length - 1).toString(16)}.`)
                return
              }
              if (!Number.isInteger(byte) || byte < 0 || byte > 255 || !/^(0x)?[0-9a-fA-F]{1,2}$/.test(patch.trim())) {
                setTone('bad')
                setMessage('Enter one hex byte from 00 to ff.')
                return
              }
              const next = new Uint8Array(bytes)
              next[offset] = byte
              setBytes(next)
              setTone('ok')
              setMessage(`Wrote 0x${byte.toString(16).padStart(2, '0')} at offset 0x${offset.toString(16)}.`)
            }}
          >
            Write byte
          </button>
          <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm" onClick={() => { setBytes(new Uint8Array(initial)); setMessage('Buffer restored.'); setTone('idle') }}>
            Restore
          </button>
        </div>
        {message && <Feedback tone={tone === 'idle' ? 'idle' : tone}>{message}</Feedback>}
        <p className="mt-4 text-sm text-[#9aa8bb]">Find the teaching flag string in the dump and enter its file offset.</p>
        <input value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="offset" className="mono mt-2 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
        {guess && <Feedback tone={solved ? 'ok' : 'bad'}>{solved ? 'Correct: the flag starts at file offset 0x200.' : 'Scan the ASCII column for REFORGE{...}.'}</Feedback>}
        <HintButton text="The ASCII column on the right of the dump shows printable text. The flag begins at 0x200." />
        <LabGate id="hex" ready={solved} hint="Locate the flag string offset to complete this lab." />
      </Panel>
    </div>
  )
}

export function StringsLab() {
  const bytes = useMemo(() => buildSamplePe(), [])
  const strings = extractAsciiStrings(bytes)
  const entropy = useMemo(() => {
    const freq = new Array(256).fill(0)
    bytes.forEach((b) => { freq[b] += 1 })
    return freq.reduce((acc, c) => {
      if (!c) return acc
      const p = c / bytes.length
      return acc - p * Math.log2(p)
    }, 0)
  }, [bytes])
  const [answer, setAnswer] = useState('')
  const solved = answer.trim() === 'REFORGE{pe_headers_are_maps}'
  return (
    <Panel title="Triage">
      <p className="text-sm text-[#9aa8bb]">Shannon entropy of the teaching PE: {entropy.toFixed(2)} bits/byte. Packed code often sits above ~7. This teaching file is sparse, so entropy stays low.</p>
      <ul className="mono mt-4 space-y-1 text-sm">
        {strings.map((s) => (
          <li key={s.offset}>0x{s.offset.toString(16)}  {s.text}</li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-[#9aa8bb]">Which extracted string is the academy flag?</p>
      <input value={answer} onChange={(e) => setAnswer(e.target.value)} className="mono mt-2 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      {answer && <Feedback tone={solved ? 'ok' : 'bad'}>{solved ? 'Correct. Flags and DLL names are often the first static leads.' : 'Look for the REFORGE{...} string, not the import names.'}</Feedback>}
      <LabGate id="strings" ready={solved} hint="Identify the flag string to complete this lab." />
    </Panel>
  )
}

function StepperShell({
  source,
  setSource,
  listing,
  current,
  onStep,
  onRun,
  onReset,
  registers,
  flags,
  stack,
  error,
  halted,
  labId,
  ready,
  goal,
}: {
  source: string
  setSource: (v: string) => void
  listing: string[]
  current: number
  onStep: () => void
  onRun: () => void
  onReset: () => void
  registers: [string, string][]
  flags: [string, boolean][]
  stack: string
  error?: string
  halted: boolean
  labId: string
  ready: boolean
  goal: string
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <Panel title="Program">
        <textarea value={source} onChange={(e) => setSource(e.target.value)} spellCheck={false} className="mono h-56 w-full rounded-xl border border-white/10 bg-[#090d13] p-3 text-sm" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={onStep} disabled={halted || Boolean(error)} className="rounded-full bg-[#3ee0b0] px-4 py-2 text-sm font-semibold text-[#062016] disabled:opacity-40">Step</button>
          <button type="button" onClick={onRun} disabled={halted || Boolean(error)} className="rounded-full border border-white/10 px-4 py-2 text-sm disabled:opacity-40">Run</button>
          <button type="button" onClick={onReset} className="rounded-full border border-white/10 px-4 py-2 text-sm">Reset</button>
        </div>
        {error && <Feedback tone="bad">{error}</Feedback>}
        {halted && !error && <Feedback tone="ok">Halted.</Feedback>}
        <ol className="mono mt-4 space-y-1 text-sm">
          {listing.map((line, i) => (
            <li key={line + i} className={i === current ? 'rounded bg-[#3ee0b0]/15 px-2 text-[#3ee0b0]' : 'px-2 text-[#9aa8bb]'}>
              {i.toString().padStart(2, '0')}  {line}
            </li>
          ))}
        </ol>
        <LabGate id={labId} ready={ready} hint={goal} />
      </Panel>
      <div className="grid gap-4">
        <Panel title="Registers">
          <div className="mono grid grid-cols-2 gap-2 text-xs">
            {registers.map(([name, value]) => (
              <div key={name} className="rounded-lg bg-[#090d13] px-2 py-1"><span className="text-[#3ee0b0]">{name}</span> {value}</div>
            ))}
          </div>
        </Panel>
        <Panel title="Flags">
          <div className="flex flex-wrap gap-2">
            {flags.map(([name, on]) => (
              <span key={name} className={`rounded-full px-3 py-1 text-xs ${on ? 'bg-[#3ee0b0] text-[#062016]' : 'bg-white/5 text-[#9aa8bb]'}`}>{name}</span>
            ))}
          </div>
        </Panel>
        <Panel title="Stack / memory">
          <pre className="mono overflow-auto text-xs leading-6 text-[#d5deea]">{stack}</pre>
        </Panel>
      </div>
    </div>
  )
}

function assembleSafe(source: string): { program: X86Program; error?: string } {
  try {
    return { program: assembleX86(source) }
  } catch (err) {
    return { program: { source, instructions: [], labels: {} }, error: (err as Error).message }
  }
}

export function X86StepperLab({
  sample = SAMPLE_X86,
  labId = 'x86-stepper',
  goal = 'Run the sample until it halts with rax = 15.',
  readyWhen,
}: {
  sample?: string
  labId?: string
  goal?: string
  readyWhen?: (state: X86State) => boolean
}) {
  const [source, setSource] = useState(sample)
  const [state, setState] = useState<X86State>(() => createX86State())
  const assembled = useMemo(() => assembleSafe(source), [source])
  useEffect(() => {
    setState(createX86State())
  }, [source])
  const rsp = Number(state.regs.rsp)
  const stack = toHexDump(state.memory.slice(Math.max(0, rsp - 16), Math.min(state.memory.length, rsp + 48)))
  const error = assembled.error ?? state.error
  const ready = readyWhen ? readyWhen(state) : state.halted && !state.error && state.regs.rax === 15n && !assembled.error
  return (
    <StepperShell
      source={source}
      setSource={setSource}
      listing={assembled.program.instructions.map((i) => i.raw)}
      current={state.rip}
      onStep={() => setState((s) => stepX86(s, assembled.program))}
      onRun={() => setState((s) => {
        let cur = s
        for (let i = 0; i < 500 && !cur.halted && !assembled.error; i++) cur = stepX86(cur, assembled.program)
        return cur
      })}
      onReset={() => setState(createX86State())}
      registers={Object.entries(state.regs).slice(0, 12).map(([k, v]) => [k, hex64(v)])}
      flags={[['ZF', state.flags.zf], ['SF', state.flags.sf], ['CF', state.flags.cf], ['OF', state.flags.of]]}
      stack={stack}
      error={error}
      halted={state.halted}
      labId={labId}
      ready={ready}
      goal={goal}
    />
  )
}

export function ArmStepperLab() {
  const [source, setSource] = useState(SAMPLE_ARM)
  const [state, setState] = useState<ArmState>(() => createArmState())
  const assembled = useMemo(() => {
    try {
      return { program: assembleArm(source), error: undefined as string | undefined }
    } catch (err) {
      return { program: { source, instructions: [], labels: {} }, error: (err as Error).message }
    }
  }, [source])
  useEffect(() => {
    setState(createArmState())
  }, [source])
  const sp = Number(state.sp)
  const error = assembled.error ?? state.error
  return (
    <StepperShell
      source={source}
      setSource={setSource}
      listing={assembled.program.instructions.map((i) => i.raw)}
      current={state.pc}
      onStep={() => setState((s) => stepArm(s, assembled.program))}
      onRun={() => setState((s) => {
        let cur = s
        for (let i = 0; i < 500 && !cur.halted && !assembled.error; i++) cur = stepArm(cur, assembled.program)
        return cur
      })}
      onReset={() => setState(createArmState())}
      registers={[
        ...state.regs.slice(0, 8).map((v, i) => [`x${i}`, hex64(v)] as [string, string]),
        ['sp', hex64(state.sp)],
        ['pc', String(state.pc)],
      ]}
      flags={[['N', state.flags.n], ['Z', state.flags.z], ['C', state.flags.c], ['V', state.flags.v]]}
      stack={toHexDump(state.memory.slice(Math.max(0, sp - 16), Math.min(state.memory.length, sp + 48)))}
      error={error}
      halted={state.halted}
      labId="arm-stepper"
      ready={state.halted && !state.error && state.regs[0] === 15n && !assembled.error}
      goal="Run the sample until it halts with x0 = 15."
    />
  )
}

export function StackLab() {
  return (
    <div className="grid gap-4">
      <p className="text-[#9aa8bb]">
        Step into <span className="mono">add_one</span>. Watch <span className="mono">rsp</span> drop on <span className="mono">call</span> and <span className="mono">push rbp</span>, then recover on the epilogue. The teaching ABI is simplified: a real System V call would already have the argument in <span className="mono">rdi</span>, which this listing sets explicitly.
      </p>
      <X86StepperLab
        sample={SAMPLE_STACK}
        labId="stack"
        goal="Run the listing until it returns with rax = 8."
        readyWhen={(state) => state.halted && !state.error && state.regs.rax === 8n}
      />
    </div>
  )
}

export function ParserLab({ kind }: { kind: 'pe' | 'elf' }) {
  const bytes = useMemo(() => (kind === 'pe' ? buildSamplePe() : buildSampleElf()), [kind])
  const fields = kind === 'pe' ? parsePe(bytes) : parseElf(bytes)
  const [selected, setSelected] = useState(0)
  const field = fields[selected]
  const question = kind === 'pe' ? 'What architecture does the Machine field name?' : 'What does EI_CLASS = 2 mean?'
  const expected = kind === 'pe' ? 'amd64' : 'elf64'
  const [answer, setAnswer] = useState('')
  const solved = answer.trim().toLowerCase().replace(/[^a-z0-9+]/g, '') === expected || (kind === 'pe' && /x86-?64|x64/.test(answer.trim().toLowerCase()))
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={kind === 'pe' ? 'PE fields' : 'ELF fields'}>
        <div className="max-h-[28rem] overflow-auto">
          {fields.map((item, i) => (
            <button
              key={item.name}
              type="button"
              onClick={() => setSelected(i)}
              className={`mb-1 block w-full rounded-lg px-3 py-2 text-left text-sm ${i === selected ? 'bg-[#3ee0b0]/15' : 'hover:bg-white/5'}`}
            >
              <span className="font-medium">{item.name}</span>
              <span className="mono ml-2 text-[#9aa8bb]">{item.value}</span>
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Detail">
        <p className="mono text-sm">offset 0x{field.offset.toString(16)} · {field.size} bytes</p>
        <p className="mt-2 text-[#9aa8bb]">{field.note}</p>
        <pre className="code-block mono mt-4 max-h-64 overflow-auto p-3 text-xs">{toHexDump(bytes)}</pre>
        <p className="mt-4 text-sm text-[#9aa8bb]">{question}</p>
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
        {answer && <Feedback tone={solved ? 'ok' : 'bad'}>{solved ? 'Correct. Header fields are only useful after you name what they mean.' : 'Open the matching field in the list and read its note.'}</Feedback>}
        <LabGate id={kind === 'pe' ? 'pe-parser' : 'elf-parser'} ready={solved} hint="Answer the header question to complete this lab." />
      </Panel>
    </div>
  )
}

export function CrackmeLab({ id }: { id: string }) {
  const crackme = CRACKMES.find((c) => c.id === id)!
  const { submitFlag } = useProgress()
  const [input, setInput] = useState('')
  const [hint, setHint] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  return (
    <div className="grid gap-4">
      <p className="text-[#9aa8bb]">{crackme.prompt}</p>
      <Highlight code={crackme.disassembly} lang="asm" />
      <div className="flex flex-wrap gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Password, serial, patch, or flag" className="min-w-64 flex-1 rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
        <button
          type="button"
          className="rounded-full bg-[#3ee0b0] px-4 py-2 text-sm font-semibold text-[#062016]"
          onClick={() => {
            const checked = checkCrackme(id, input)
            if (checked.ok) {
              submitFlag(checked.flag, id)
              setResult({ ok: true, text: `Accepted. Flag: ${checked.flag}` })
            } else setResult({ ok: false, text: 'Not yet. Re-read the listing, or open the hint.' })
          }}
        >
          Submit
        </button>
        <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm" onClick={() => setHint(true)}>Hint</button>
      </div>
      {hint && <Feedback tone="hint">{crackme.hint}</Feedback>}
      {result && <Feedback tone={result.ok ? 'ok' : 'bad'}>{result.text}</Feedback>}
    </div>
  )
}

const DECOMPILE = [
  {
    asm: `mov eax, edi
add eax, esi
ret`,
    answer: 'return a + b;',
    choices: ['return a + b;', 'return a - b;', 'return a * b;', 'return a ^ b;'],
    explain: 'edi and esi are the first two System V integer arguments. The function adds them and returns eax.',
  },
  {
    asm: `xor eax, eax
test edi, edi
jle .done
.loop:
add eax, edi
sub edi, 1
jne .loop
.done:
ret`,
    answer: 'sum 1..n if n>0 else 0',
    choices: ['sum 1..n if n>0 else 0', 'n factorial', 'always returns n', 'counts bits in n'],
    explain: 'eax starts at 0. If n <= 0 the function returns immediately. Otherwise it adds n, n-1, ... 1.',
  },
  {
    asm: `mov eax, edi
imul eax, edi
ret`,
    answer: 'return x * x;',
    choices: ['return x * x;', 'return x + x;', 'return x << 1;', 'return -x;'],
    explain: 'imul eax, edi multiplies eax by edi. Both started as x, so the result is x squared.',
  },
  {
    asm: `test edi, edi
sete al
movzx eax, al
ret`,
    answer: 'return x == 0;',
    choices: ['return x == 0;', 'return x != 0;', 'return x < 0;', 'return !x + 1;'],
    explain: 'sete writes 1 when ZF is set, which test edi, edi sets only when x is 0.',
  },
  {
    asm: `lea eax, [rdi+rdi*2]
ret`,
    answer: 'return x * 3;',
    choices: ['return x * 3;', 'return x * 2;', 'return x + 3;', 'return x & 3;'],
    explain: 'lea can compute rdi + rdi*2, which is 3*x, without using mul.',
  },
]

export function DecompileLab() {
  const [i, setI] = useState(0)
  const [solved, setSolved] = useState<boolean[]>(() => DECOMPILE.map(() => false))
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const item = DECOMPILE[i]
  const allDone = solved.every(Boolean)
  return (
    <Panel title={`Snippet ${i + 1}/${DECOMPILE.length}`}>
      <p className="mb-3 text-sm text-[#9aa8bb]">Recover the C for every snippet. {solved.filter(Boolean).length} of {DECOMPILE.length} solved.</p>
      <Highlight code={item.asm} lang="asm" />
      <div className="mt-4 grid gap-2">
        {item.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            className="rounded-xl border border-white/10 px-3 py-2 text-left text-sm"
            onClick={() => {
              const ok = choice === item.answer
              setMsg({ ok, text: ok ? item.explain : 'Look at the arithmetic, the flags, and whether a branch skips the loop.' })
              if (ok) setSolved((prev) => prev.map((v, idx) => (idx === i ? true : v)))
            }}
          >
            {choice}
          </button>
        ))}
      </div>
      {msg && <Feedback tone={msg.ok ? 'ok' : 'bad'}>{msg.text}</Feedback>}
      <div className="mt-4 flex gap-2">
        <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm" onClick={() => { setI((n) => (n + 1) % DECOMPILE.length); setMsg(null) }}>Next snippet</button>
      </div>
      <LabGate id="decompile" ready={allDone} hint="Solve every snippet to complete this lab." />
    </Panel>
  )
}

const MATCHES = [
  { c: 'if (x == 0) return 1; return 0;', asm: 'test edi, edi / sete al', explain: 'test sets ZF when x is 0; sete writes 1 in that case.' },
  { c: 'return x + 4;', asm: 'lea eax, [rdi+4]', explain: 'lea can compute rdi+4 without touching flags.' },
  { c: 'return *p;', asm: 'mov eax, [rdi]', explain: 'The pointer arrives in rdi; the load reads the dword it points at.' },
  { c: 'return x & 1;', asm: 'mov eax, edi / and eax, 1', explain: 'Masking with 1 keeps only the least significant bit.' },
  { c: 'return x * 8;', asm: 'lea eax, [rdi*8]', explain: 'A scaled lea multiplies by 2, 4, or 8 without imul.' },
]

export function MatchLab() {
  const [round, setRound] = useState(0)
  const [solved, setSolved] = useState<boolean[]>(() => MATCHES.map(() => false))
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const item = MATCHES[round]
  const choices = MATCHES.map((pair) => pair.asm)
  return (
    <Panel title={`Match ${round + 1}/${MATCHES.length}`}>
      <p className="text-sm text-[#9aa8bb]">Select the assembly that matches: <span className="mono text-white">{item.c}</span></p>
      <div className="mt-3 grid gap-2">
        {choices.map((asm) => (
          <button
            key={asm}
            type="button"
            className="mono rounded-xl border border-white/10 px-3 py-2 text-left text-sm"
            onClick={() => {
              const ok = asm === item.asm
              setMsg({ ok, text: ok ? item.explain : 'That listing matches a different C line.' })
              if (ok) setSolved((prev) => prev.map((v, idx) => (idx === round ? true : v)))
            }}
          >
            {asm}
          </button>
        ))}
      </div>
      {msg && <Feedback tone={msg.ok ? 'ok' : 'bad'}>{msg.text}</Feedback>}
      <button type="button" className="mt-4 rounded-full border border-white/10 px-4 py-2 text-sm" onClick={() => { setRound((n) => (n + 1) % MATCHES.length); setMsg(null) }}>Next match</button>
      <LabGate id="match-c" ready={solved.every(Boolean)} hint="Match every C line to complete this lab." />
    </Panel>
  )
}

export function PatchingLab() {
  const [bytes, setBytes] = useState('83 f8 05 75 02 b0 01 c3')
  const normalized = bytes.toLowerCase().replace(/[^0-9a-f]/g, '')
  const nop = normalized === '83f8059090b001c3'
  const invert = normalized === '83f8057402b001c3'
  const solved = nop || invert
  return (
    <Panel title="Patch the failure jump">
      <p className="text-sm leading-6 text-[#9aa8bb]">
        Original bytes: <span className="mono text-white">83 f8 05 75 02 b0 01 c3</span> =
        <span className="mono"> cmp eax,5; jne +2; mov al,1; ret</span>.
        The <span className="mono">jne</span> skips the success write when eax is not 5. Patch those two jump bytes so success is reachable. Accept <span className="mono">90 90</span> (nop nop, fall through) or <span className="mono">74 02</span> (je, invert the condition).
      </p>
      <input value={bytes} onChange={(e) => setBytes(e.target.value)} className="mono mt-3 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      <Feedback tone={solved ? 'ok' : 'idle'}>
        {nop
          ? 'Nop sled recognized. Execution now falls through into mov al,1 regardless of the compare.'
          : invert
            ? 'Condition inverted. je +2 now skips the success write only when eax equals 5 — the opposite of the original check.'
            : 'Keep editing the two bytes that currently encode 75 02.'}
      </Feedback>
      <HintButton text="The jne opcode is 75. Replace 75 02 with 90 90, or change 75 to 74." />
      <LabGate id="patching" ready={solved} hint="Apply a recognized patch to complete this lab." />
    </Panel>
  )
}

export function ObfuscationLab() {
  const [answer, setAnswer] = useState('')
  const trimmed = answer.trim()
  const solved = trimmed === '0'
  return (
    <Panel title="Opaque predicate">
      <Highlight lang="c" code={`int always = (x * x + x) & 1; // x*(x+1) is always even
if (always == 0) real_check();
else junk();`} />
      <p className="mt-3 text-sm text-[#9aa8bb]">What is the value of always for every integer x? Enter 0 or 1.</p>
      <input value={answer} onChange={(e) => setAnswer(e.target.value)} className="mt-2 rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      {answer && <Feedback tone={solved ? 'ok' : 'bad'}>{solved ? 'Correct: x*(x+1) is always even, so always is 0 and the junk branch is dead.' : 'Recompute x*(x+1) modulo 2. The product of two consecutive integers is even.'}</Feedback>}
      <HintButton text="For any integer x, either x or x+1 is even, so the product is even and even & 1 is 0." />
      <LabGate id="obfuscation" ready={solved} hint="Enter the constant value of always to complete this lab." />
    </Panel>
  )
}

function yaraLooksValid(rule: string) {
  const text = rule.toLowerCase()
  const hasRule = /\brule\s+[a-z_][\w]*/i.test(rule)
  const hasString = rule.includes('REFORGE{pe_headers_are_maps}')
  const hasCondition = /\bcondition\s*:/.test(text)
  const tooBroad = /condition\s*:\s*true\b/.test(text) || /uint16\s*\(\s*0\s*\)\s*==\s*0x5a4d/.test(text)
  return hasRule && hasString && hasCondition && !tooBroad
}

export function YaraLab() {
  const [rule, setRule] = useState(`rule reforge_teaching {
  strings:
    $flag = ""
  condition:
    $flag
}`)
  const ok = yaraLooksValid(rule)
  return (
    <Panel title="YARA 4.6 rule">
      <p className="text-sm leading-6 text-[#9aa8bb]">
        Write a rule that matches the teaching PE flag <span className="mono text-white">REFORGE{'{pe_headers_are_maps}'}</span> and nothing broader than needed.
        A rule that matches every MZ file, or that uses <span className="mono">condition: true</span>, is too broad.
      </p>
      <textarea value={rule} onChange={(e) => setRule(e.target.value)} spellCheck={false} className="mono mt-3 h-48 w-full rounded-xl border border-white/10 bg-[#090d13] p-3 text-sm" />
      <Feedback tone={ok ? 'ok' : 'idle'}>{ok ? 'Rule names a unique teaching string and a condition that depends on it.' : 'Add the unique flag string, keep a real condition, and do not match every PE.'}</Feedback>
      <HintButton text='Put the exact flag in a string definition, then use that identifier in condition, for example condition: $flag.' />
      <LabGate id="yara" ready={ok} hint="Finish a specific YARA rule to complete this lab." />
    </Panel>
  )
}

const ABI = [
  { prompt: 'System V AMD64: first integer/pointer argument?', answer: 'rdi', hint: 'System V order is rdi, rsi, rdx, rcx, r8, r9.' },
  { prompt: 'Microsoft x64: first integer/pointer argument?', answer: 'rcx', hint: 'Microsoft x64 starts with rcx, then rdx, r8, r9.' },
  { prompt: 'AAPCS64: first integer/pointer argument?', answer: 'x0', hint: 'AArch64 integer arguments start at x0 and continue through x7.' },
]

export function CallingConvLab() {
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [solved, setSolved] = useState<boolean[]>(() => ABI.map(() => false))
  const item = ABI[index]
  const ok = answer.trim().toLowerCase() === item.answer
  useEffect(() => {
    if (ok) setSolved((prev) => prev.map((v, i) => (i === index ? true : v)))
  }, [ok, index])
  return (
    <Panel title={`Calling convention ${index + 1}/${ABI.length}`}>
      <p className="text-sm text-[#9aa8bb]">{item.prompt}</p>
      <input value={answer} onChange={(e) => setAnswer(e.target.value)} className="mono mt-3 rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      {answer && <Feedback tone={ok ? 'ok' : 'bad'}>{ok ? `Correct. ${item.hint}` : item.hint}</Feedback>}
      <button
        type="button"
        className="mt-3 rounded-full border border-white/10 px-4 py-2 text-sm"
        onClick={() => {
          setIndex((n) => (n + 1) % ABI.length)
          setAnswer('')
        }}
      >
        Next ABI
      </button>
      <LabGate id="calling-conv" ready={solved.every(Boolean)} hint="Answer all three ABI questions to complete this lab." />
    </Panel>
  )
}

export function SmaliLab() {
  const [answer, setAnswer] = useState('')
  const solved = answer.trim() === 'nori'
  return (
    <Panel title="Recover the Java check">
      <Highlight lang="smali" code={`.method public check(Ljava/lang/String;)Z
    const-string v0, "nori"
    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v0
    return v0
.end method`} />
      <p className="mt-3 text-sm text-[#9aa8bb]">What string does check() accept?</p>
      <input value={answer} onChange={(e) => setAnswer(e.target.value)} className="mt-2 rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      {answer && <Feedback tone={solved ? 'ok' : 'bad'}>{solved ? 'Correct. const-string loaded the expected value, and equals compared it with the argument in p1.' : 'Read the const-string operand.'}</Feedback>}
      <HintButton text="p1 is the first argument of an instance method. The constant compared with it is the accepted string." />
      <LabGate id="smali" ready={solved} hint="Recover the accepted string to complete this lab." />
    </Panel>
  )
}

export function LabRouter({ id }: { id: string }) {
  switch (id) {
    case 'numbers': return <NumbersLab />
    case 'endian': return <EndianLab />
    case 'hex': return <HexLab />
    case 'strings': return <StringsLab />
    case 'x86-stepper': return <X86StepperLab />
    case 'arm-stepper': return <ArmStepperLab />
    case 'stack': return <StackLab />
    case 'calling-conv': return <CallingConvLab />
    case 'pe-parser': return <ParserLab kind="pe" />
    case 'elf-parser': return <ParserLab kind="elf" />
    case 'crackme-xor':
    case 'crackme-serial':
    case 'crackme-maze':
    case 'crackme-patch':
      return <CrackmeLab id={id} />
    case 'decompile': return <DecompileLab />
    case 'match-c': return <MatchLab />
    case 'patching': return <PatchingLab />
    case 'obfuscation': return <ObfuscationLab />
    case 'yara': return <YaraLab />
    case 'smali': return <SmaliLab />
    case 'wasm-reader': return <WasmReaderLab />
    case 'ioctl-dispatch': return <IoctlDispatchLab />
    case 'uart-boot': return <UartBootLab />
    default: return <p>Unknown lab.</p>
  }
}
