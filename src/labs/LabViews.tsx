import { useMemo, useState, type ReactNode } from 'react'
import { Highlight } from '../lib/highlight'
import { useProgress } from '../lib/progress'
import { SAMPLE_ARM, assembleArm, createArmState, stepArm, type ArmState } from './engine/arm'
import { CRACKMES, checkCrackme } from './engine/crackmes'
import {
  buildSampleElf,
  buildSamplePe,
  extractAsciiStrings,
  parseElf,
  parsePe,
  toHexDump,
} from './engine/formats'
import { SAMPLE_X86, assembleX86, createX86State, hex64, stepX86, type X86State } from './engine/x86'

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass rounded-2xl p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#9aa8bb]">{title}</h2>
      {children}
    </section>
  )
}

function CompleteButton({ id }: { id: string }) {
  const { completeLab, hasLab } = useProgress()
  return (
    <button
      type="button"
      className="rounded-full bg-[#3ee0b0] px-4 py-2 text-sm font-semibold text-[#062016]"
      onClick={() => completeLab(id)}
    >
      {hasLab(id) ? 'Lab completed' : 'Mark lab complete'}
    </button>
  )
}

export function NumbersLab() {
  const [value, setValue] = useState(42)
  const bits = (value >>> 0).toString(2).padStart(32, '0')
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Value">
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(Number(e.target.value) || 0)}
          className="w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2"
        />
        <dl className="mono mt-4 space-y-2 text-sm">
          <div>hex 0x{(value >>> 0).toString(16)}</div>
          <div>unsigned {value >>> 0}</div>
          <div>signed int32 {value | 0}</div>
          <div>bin {bits}</div>
        </dl>
      </Panel>
      <Panel title="Two’s complement drill">
        <p className="text-sm leading-6 text-[#9aa8bb]">
          For an 8-bit value, -{Math.abs(value % 128) || 1} is stored as {((256 - (Math.abs(value % 128) || 1)) & 0xff).toString(16).padStart(2, '0')}.
          Invert the bits of the positive magnitude and add one.
        </p>
        <div className="mt-4">
          <CompleteButton id="numbers" />
        </div>
      </Panel>
    </div>
  )
}

export function EndianLab() {
  const [value, setValue] = useState('0x12345678')
  const n = Number.parseInt(value, 16) >>> 0
  const le = [0, 8, 16, 24].map((s) => ((n >>> s) & 0xff).toString(16).padStart(2, '0')).join(' ')
  const be = [24, 16, 8, 0].map((s) => ((n >>> s) & 0xff).toString(16).padStart(2, '0')).join(' ')
  return (
    <Panel title="Same integer, two layouts">
      <input value={value} onChange={(e) => setValue(e.target.value)} className="mono w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl bg-[#090d13] p-4">
          <p className="text-xs uppercase tracking-wider text-[#3ee0b0]">Little endian</p>
          <p className="mono mt-2 text-lg">{le}</p>
        </div>
        <div className="rounded-xl bg-[#090d13] p-4">
          <p className="text-xs uppercase tracking-wider text-[#7aa2ff]">Big endian</p>
          <p className="mono mt-2 text-lg">{be}</p>
        </div>
      </div>
      <div className="mt-4"><CompleteButton id="endian" /></div>
    </Panel>
  )
}

export function HexLab() {
  const initial = useMemo(() => buildSamplePe(), [])
  const [bytes, setBytes] = useState(() => new Uint8Array(initial))
  const [offset, setOffset] = useState(0)
  const [patch, setPatch] = useState('90')
  return (
    <div className="grid gap-4">
      <Panel title="Hex dump">
        <pre className="code-block mono max-h-80 overflow-auto p-4 text-xs leading-6">{toHexDump(bytes)}</pre>
      </Panel>
      <Panel title="Patch a byte">
        <div className="flex flex-wrap gap-2">
          <input type="number" value={offset} onChange={(e) => setOffset(Number(e.target.value))} className="rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
          <input value={patch} onChange={(e) => setPatch(e.target.value)} className="mono rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
          <button
            type="button"
            className="rounded-full border border-white/10 px-4 py-2 text-sm"
            onClick={() => {
              const next = new Uint8Array(bytes)
              next[offset] = Number.parseInt(patch, 16) & 0xff
              setBytes(next)
            }}
          >
            Write byte
          </button>
        </div>
        <div className="mt-4"><CompleteButton id="hex" /></div>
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
  return (
    <Panel title="Triage">
      <p className="text-sm text-[#9aa8bb]">Shannon entropy of the teaching PE: {entropy.toFixed(2)} bits/byte. Packed code often sits above ~7.</p>
      <ul className="mono mt-4 space-y-1 text-sm">
        {strings.map((s) => (
          <li key={s.offset}>0x{s.offset.toString(16)}  {s.text}</li>
        ))}
      </ul>
      <div className="mt-4"><CompleteButton id="strings" /></div>
    </Panel>
  )
}

function StepperShell({
  source,
  setSource,
  listing,
  current,
  onStep,
  onReset,
  registers,
  flags,
  stack,
  error,
  labId,
}: {
  source: string
  setSource: (v: string) => void
  listing: string[]
  current: number
  onStep: () => void
  onReset: () => void
  registers: [string, string][]
  flags: [string, boolean][]
  stack: string
  error?: string
  labId: string
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <Panel title="Program">
        <textarea value={source} onChange={(e) => setSource(e.target.value)} className="mono h-56 w-full rounded-xl border border-white/10 bg-[#090d13] p-3 text-sm" />
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={onStep} className="rounded-full bg-[#3ee0b0] px-4 py-2 text-sm font-semibold text-[#062016]">Step</button>
          <button type="button" onClick={onReset} className="rounded-full border border-white/10 px-4 py-2 text-sm">Reset</button>
          <CompleteButton id={labId} />
        </div>
        {error && <p className="mt-3 text-sm text-[#ff7a90]">{error}</p>}
        <ol className="mono mt-4 space-y-1 text-sm">
          {listing.map((line, i) => (
            <li key={line + i} className={i === current ? 'rounded bg-[#3ee0b0]/15 px-2 text-[#3ee0b0]' : 'px-2 text-[#9aa8bb]'}>
              {i.toString().padStart(2, '0')}  {line}
            </li>
          ))}
        </ol>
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
          <pre className="mono text-xs leading-6 text-[#d5deea]">{stack}</pre>
        </Panel>
      </div>
    </div>
  )
}

export function X86StepperLab() {
  const [source, setSource] = useState(SAMPLE_X86)
  const [state, setState] = useState<X86State>(() => createX86State())
  const program = useMemo(() => {
    try { return assembleX86(source) } catch { return { source, instructions: [], labels: {} } }
  }, [source])
  const rsp = Number(state.regs.rsp)
  const stack = toHexDump(state.memory.slice(Math.max(0, rsp - 16), rsp + 32))
  return (
    <StepperShell
      source={source}
      setSource={setSource}
      listing={program.instructions.map((i) => i.raw)}
      current={state.rip}
      onStep={() => setState((s) => stepX86(s, program))}
      onReset={() => setState(createX86State())}
      registers={Object.entries(state.regs).slice(0, 12).map(([k, v]) => [k, hex64(v)])}
      flags={[['ZF', state.flags.zf], ['SF', state.flags.sf], ['CF', state.flags.cf], ['OF', state.flags.of]]}
      stack={stack}
      error={state.error}
      labId="x86-stepper"
    />
  )
}

export function ArmStepperLab() {
  const [source, setSource] = useState(SAMPLE_ARM)
  const [state, setState] = useState<ArmState>(() => createArmState())
  const program = useMemo(() => {
    try { return assembleArm(source) } catch { return { source, instructions: [], labels: {} } }
  }, [source])
  const sp = Number(state.sp)
  return (
    <StepperShell
      source={source}
      setSource={setSource}
      listing={program.instructions.map((i) => i.raw)}
      current={state.pc}
      onStep={() => setState((s) => stepArm(s, program))}
      onReset={() => setState(createArmState())}
      registers={[
        ...state.regs.slice(0, 8).map((v, i) => [`x${i}`, hex64(v)] as [string, string]),
        ['sp', hex64(state.sp)],
        ['pc', String(state.pc)],
      ]}
      flags={[['N', state.flags.n], ['Z', state.flags.z], ['C', state.flags.c], ['V', state.flags.v]]}
      stack={toHexDump(state.memory.slice(Math.max(0, sp - 16), sp + 32))}
      error={state.error}
      labId="arm-stepper"
    />
  )
}

export function StackLab() {
  return (
    <div className="grid gap-4">
      <p className="text-[#9aa8bb]">Step a function prologue and watch rsp/rbp move. The teaching ABI here is simplified: the caller would normally place arguments in registers first.</p>
      <X86StepperLab />
    </div>
  )
}

export function ParserLab({ kind }: { kind: 'pe' | 'elf' }) {
  const bytes = useMemo(() => (kind === 'pe' ? buildSamplePe() : buildSampleElf()), [kind])
  const fields = kind === 'pe' ? parsePe(bytes) : parseElf(bytes)
  const [selected, setSelected] = useState(0)
  const field = fields[selected]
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
        <div className="mt-4"><CompleteButton id={kind === 'pe' ? 'pe-parser' : 'elf-parser'} /></div>
      </Panel>
    </div>
  )
}

export function CrackmeLab({ id }: { id: string }) {
  const crackme = CRACKMES.find((c) => c.id === id)!
  const { submitFlag } = useProgress()
  const [input, setInput] = useState('')
  const [hint, setHint] = useState(false)
  const [result, setResult] = useState('')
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
              setResult(`Accepted. Flag: ${checked.flag}`)
            } else setResult('Not yet. Re-read the listing.')
          }}
        >
          Submit
        </button>
        <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm" onClick={() => setHint(true)}>Hint</button>
      </div>
      {hint && <p className="text-sm text-[#f0b45a]">{crackme.hint}</p>}
      {result && <p className="text-sm text-[#3ee0b0]">{result}</p>}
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
  },
]

export function DecompileLab() {
  const [i, setI] = useState(0)
  const [msg, setMsg] = useState('')
  const item = DECOMPILE[i]
  return (
    <Panel title={`Snippet ${i + 1}/${DECOMPILE.length}`}>
      <Highlight code={item.asm} lang="asm" />
      <div className="mt-4 grid gap-2">
        {item.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            className="rounded-xl border border-white/10 px-3 py-2 text-left text-sm"
            onClick={() => setMsg(choice === item.answer ? 'Correct.' : 'Look at the arithmetic and the branch.')}
          >
            {choice}
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-sm text-[#3ee0b0]">{msg}</p>}
      <div className="mt-4 flex gap-2">
        <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm" onClick={() => { setI((n) => (n + 1) % DECOMPILE.length); setMsg('') }}>Next</button>
        <CompleteButton id="decompile" />
      </div>
    </Panel>
  )
}

export function MatchLab() {
  const pairs = [
    { c: 'if (x == 0) return 1; return 0;', asm: 'test edi, edi / sete al' },
    { c: 'return x + 4;', asm: 'lea eax, [rdi+4]' },
    { c: 'return *p;', asm: 'mov eax, [rdi]' },
  ]
  const [picked, setPicked] = useState<string>('')
  return (
    <Panel title="Match the C">
      <p className="text-sm text-[#9aa8bb]">Select the assembly that matches: <span className="mono text-white">return x + 4;</span></p>
      <div className="mt-3 grid gap-2">
        {pairs.map((pair) => (
          <button key={pair.asm} type="button" className="rounded-xl border border-white/10 px-3 py-2 text-left mono text-sm" onClick={() => setPicked(pair.c === 'return x + 4;' ? 'Correct: lea can compute rdi+4 without flags.' : 'That listing matches a different C line.')}>
            {pair.asm}
          </button>
        ))}
      </div>
      {picked && <p className="mt-3 text-sm text-[#3ee0b0]">{picked}</p>}
      <div className="mt-4"><CompleteButton id="match-c" /></div>
    </Panel>
  )
}

export function PatchingLab() {
  const [bytes, setBytes] = useState('83 f8 05 75 02 b0 01 c3')
  const patched = bytes.toLowerCase().includes('90 90') || bytes.toLowerCase().includes('74 02')
  return (
    <Panel title="Patch the failure jump">
      <p className="text-sm text-[#9aa8bb]">Original: cmp eax,5; jne +2; mov al,1; ret. Patch the jne (75 02) so the success path is reachable. Accept nop nop (90 90) or je (74 02).</p>
      <input value={bytes} onChange={(e) => setBytes(e.target.value)} className="mono mt-3 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      <p className="mt-3 text-sm">{patched ? 'Patch recognized. Control flow no longer skips the success write on the original not-equal path in the intended way — explain it in your notes.' : 'Keep editing the hex.'}</p>
      <div className="mt-4"><CompleteButton id="patching" /></div>
    </Panel>
  )
}

export function ObfuscationLab() {
  const [answer, setAnswer] = useState('')
  const ok = answer.trim() === '1' || answer.trim().toLowerCase() === 'true'
  return (
    <Panel title="Opaque predicate">
      <Highlight lang="c" code={`int always = (x * x + x) & 1; // x*(x+1) is always even
if (always == 0) real_check();
else junk();`} />
      <p className="mt-3 text-sm text-[#9aa8bb]">What is the value of always for every integer x? Enter 0 or 1.</p>
      <input value={answer} onChange={(e) => setAnswer(e.target.value)} className="mt-2 rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      {answer && <p className="mt-2 text-sm">{answer.trim() === '0' ? 'Correct: the product of two consecutive integers is even, so the junk branch is dead.' : 'Recompute x*(x+1) modulo 2.'}</p>}
      {ok && <p className="text-sm text-[#ff7a90]">always is 0, not 1.</p>}
      <div className="mt-4"><CompleteButton id="obfuscation" /></div>
    </Panel>
  )
}

export function YaraLab() {
  const [rule, setRule] = useState(`rule reforge_teaching {
  strings:
    $a = "REFORGE{pe_headers_are_maps}"
  condition:
    $a
}`)
  const ok = rule.includes('REFORGE{pe_headers_are_maps}') && rule.includes('condition')
  return (
    <Panel title="YARA 4.6 rule">
      <p className="text-sm text-[#9aa8bb]">Write a rule that matches the teaching PE string and nothing broader than needed.</p>
      <textarea value={rule} onChange={(e) => setRule(e.target.value)} className="mono mt-3 h-48 w-full rounded-xl border border-white/10 bg-[#090d13] p-3 text-sm" />
      <p className="mt-2 text-sm">{ok ? 'Rule contains the unique teaching string and a condition.' : 'Anchor on the unique flag string.'}</p>
      <div className="mt-4"><CompleteButton id="yara" /></div>
    </Panel>
  )
}

export function CallingConvLab() {
  const [answer, setAnswer] = useState('')
  return (
    <Panel title="Where does the first integer argument live?">
      <p className="text-sm text-[#9aa8bb]">For System V AMD64, the first integer/pointer argument is passed in which register?</p>
      <input value={answer} onChange={(e) => setAnswer(e.target.value)} className="mono mt-3 rounded-xl border border-white/10 bg-[#090d13] px-3 py-2" />
      {answer && <p className="mt-2 text-sm">{answer.trim().toLowerCase() === 'rdi' ? 'Correct. Microsoft x64 would use rcx instead.' : 'Think System V: rdi, rsi, rdx, rcx, r8, r9.'}</p>}
      <div className="mt-4"><CompleteButton id="calling-conv" /></div>
    </Panel>
  )
}

export function SmaliLab() {
  const [answer, setAnswer] = useState('')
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
      {answer && <p className="mt-2 text-sm">{answer.trim() === 'nori' ? 'Correct. const-string loaded the expected value.' : 'Read the const-string operand.'}</p>}
      <div className="mt-4"><CompleteButton id="smali" /></div>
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
    default: return <p>Unknown lab.</p>
  }
}
