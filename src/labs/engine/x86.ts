export type Flags = { zf: boolean; sf: boolean; cf: boolean; of: boolean }

export type X86State = {
  regs: Record<string, bigint>
  flags: Flags
  rip: number
  halted: boolean
  memory: Uint8Array
  stackTop: number
  error?: string
}

export type X86Program = {
  source: string
  instructions: Instruction[]
  labels: Record<string, number>
}

type Operand =
  | { kind: 'reg'; name: string }
  | { kind: 'imm'; value: bigint }
  | { kind: 'mem'; base: string; disp: number }

type Instruction = {
  op: string
  args: Operand[]
  raw: string
  labelTarget?: string
}

const REG_ALIASES: Record<string, string> = {
  rax: 'rax', eax: 'rax', ax: 'rax', al: 'rax',
  rbx: 'rbx', ebx: 'rbx', bx: 'rbx', bl: 'rbx',
  rcx: 'rcx', ecx: 'rcx', cx: 'rcx', cl: 'rcx',
  rdx: 'rdx', edx: 'rdx', dx: 'rdx', dl: 'rdx',
  rsi: 'rsi', esi: 'rsi',
  rdi: 'rdi', edi: 'rdi',
  rbp: 'rbp', ebp: 'rbp',
  rsp: 'rsp', esp: 'rsp',
  rip: 'rip',
  r8: 'r8', r9: 'r9', r10: 'r10', r11: 'r11',
  r12: 'r12', r13: 'r13', r14: 'r14', r15: 'r15',
}

const MEM_SIZE = 0x2000
const STACK_BASE = 0x1f00

function mask64(v: bigint) {
  return v & 0xffffffffffffffffn
}

function signed64(v: bigint) {
  const m = mask64(v)
  return m >= 0x8000000000000000n ? m - 0x10000000000000000n : m
}

export function createX86State(): X86State {
  const memory = new Uint8Array(MEM_SIZE)
  // Sentinel return address so a top-level `ret` halts cleanly.
  const halt = 0x7fff
  for (let i = 0; i < 8; i++) memory[STACK_BASE + i] = (halt >> (8 * i)) & 0xff
  return {
    regs: {
      rax: 0n, rbx: 0n, rcx: 0n, rdx: 0n,
      rsi: 0n, rdi: 0n, rbp: BigInt(STACK_BASE), rsp: BigInt(STACK_BASE),
      rip: 0n, r8: 0n, r9: 0n, r10: 0n, r11: 0n, r12: 0n, r13: 0n, r14: 0n, r15: 0n,
    },
    flags: { zf: false, sf: false, cf: false, of: false },
    rip: 0,
    halted: false,
    memory,
    stackTop: STACK_BASE,
  }
}

function parseImm(text: string): bigint | null {
  const t = text.trim().toLowerCase()
  if (/^-?0x[0-9a-f]+$/.test(t)) return mask64(BigInt(t))
  if (/^-?\d+$/.test(t)) return mask64(BigInt(t))
  return null
}

function parseOperand(text: string): Operand {
  const raw = text.trim()
  const mem = raw.match(/^\[([a-z0-9]+)(?:\s*([+-])\s*(0x[0-9a-f]+|\d+))?\]$/i)
  if (mem) {
    const base = REG_ALIASES[mem[1].toLowerCase()]
    if (!base) throw new Error(`Unknown register in memory operand: ${raw}`)
    const disp = mem[3] ? Number(mem[2] === '-' ? -Number(mem[3]) : Number(mem[3])) : 0
    return { kind: 'mem', base, disp }
  }
  const reg = REG_ALIASES[raw.toLowerCase()]
  if (reg) return { kind: 'reg', name: reg }
  const imm = parseImm(raw)
  if (imm !== null) return { kind: 'imm', value: imm }
  throw new Error(`Unknown operand: ${raw}`)
}

export function assembleX86(source: string): X86Program {
  const labels: Record<string, number> = {}
  const instructions: Instruction[] = []
  const lines = source.split('\n')
  for (const line of lines) {
    const stripped = line.replace(/;.*$/, '').trim()
    if (!stripped) continue
    const labelOnly = stripped.match(/^([A-Za-z_][\w]*):$/)
    if (labelOnly) {
      labels[labelOnly[1]] = instructions.length
      continue
    }
    const labeled = stripped.match(/^([A-Za-z_][\w]*):\s*(.+)$/)
    const body = labeled ? labeled[2] : stripped
    if (labeled) labels[labeled[1]] = instructions.length
    const parts = body.split(/\s+/, 2)
    const op = parts[0].toLowerCase()
    const rest = body.slice(parts[0].length).trim()
    const argTexts = rest ? rest.split(',').map((s) => s.trim()).filter(Boolean) : []
    const jumpLike = ['jmp', 'je', 'jne', 'jz', 'jnz', 'jg', 'jl', 'jge', 'jle', 'ja', 'jb', 'call']
    if (jumpLike.includes(op) && argTexts[0] && !parseImm(argTexts[0]) && !REG_ALIASES[argTexts[0].toLowerCase()]) {
      instructions.push({ op, args: [], raw: body, labelTarget: argTexts[0] })
      continue
    }
    const args = argTexts.map((a) => {
      try {
        return parseOperand(a)
      } catch (err) {
        throw new Error(`${(err as Error).message} in: ${body}`)
      }
    })
    instructions.push({ op, args, raw: body })
  }
  const known = new Set([
    'nop', 'mov', 'lea', 'push', 'pop', 'add', 'sub', 'xor', 'and', 'or', 'cmp', 'test',
    'inc', 'dec', 'imul', 'shl', 'shr', 'jmp', 'je', 'jne', 'jz', 'jnz', 'jg', 'jl',
    'jge', 'jle', 'ja', 'jb', 'call', 'ret',
  ])
  for (const inst of instructions) {
    if (!known.has(inst.op)) throw new Error(`Unsupported instruction: ${inst.op}`)
    if (inst.labelTarget && labels[inst.labelTarget] === undefined) {
      throw new Error(`Unknown label: ${inst.labelTarget}`)
    }
  }
  return { source, instructions, labels }
}

function readReg(state: X86State, name: string) {
  if (name === 'rip') return BigInt(state.rip)
  return state.regs[name] ?? 0n
}

function writeReg(state: X86State, name: string, value: bigint) {
  if (name === 'rip') {
    state.rip = Number(value)
    return
  }
  state.regs[name] = mask64(value)
}

function addrOf(state: X86State, op: Extract<Operand, { kind: 'mem' }>) {
  return Number(readReg(state, op.base) + BigInt(op.disp))
}

function readMem(state: X86State, addr: number) {
  if (addr < 0 || addr + 8 > state.memory.length) throw new Error(`Memory read out of range: 0x${addr.toString(16)}`)
  let v = 0n
  for (let i = 0; i < 8; i++) v |= BigInt(state.memory[addr + i]) << BigInt(8 * i)
  return v
}

function writeMem(state: X86State, addr: number, value: bigint) {
  if (addr < 0 || addr + 8 > state.memory.length) throw new Error(`Memory write out of range: 0x${addr.toString(16)}`)
  const v = mask64(value)
  for (let i = 0; i < 8; i++) state.memory[addr + i] = Number((v >> BigInt(8 * i)) & 0xffn)
}

function readOp(state: X86State, op: Operand) {
  if (op.kind === 'reg') return readReg(state, op.name)
  if (op.kind === 'imm') return op.value
  return readMem(state, addrOf(state, op))
}

function writeOp(state: X86State, op: Operand, value: bigint) {
  if (op.kind === 'reg') writeReg(state, op.name, value)
  else if (op.kind === 'mem') writeMem(state, addrOf(state, op), value)
  else throw new Error('Cannot write to an immediate')
}

function setLogicFlags(state: X86State, result: bigint) {
  const r = mask64(result)
  state.flags.zf = r === 0n
  state.flags.sf = signed64(r) < 0n
  state.flags.cf = false
  state.flags.of = false
}

function setArithFlags(state: X86State, left: bigint, right: bigint, result: bigint, sub: boolean) {
  const r = mask64(result)
  state.flags.zf = r === 0n
  state.flags.sf = signed64(r) < 0n
  if (sub) state.flags.cf = mask64(left) < mask64(right)
  else state.flags.cf = r < mask64(left)
  const sl = signed64(left)
  const sr = signed64(right)
  const rr = signed64(r)
  state.flags.of = sub ? (sl < 0n) !== (sr < 0n) && (rr < 0n) !== (sl < 0n) : (sl < 0n) === (sr < 0n) && (rr < 0n) !== (sl < 0n)
}

function resolveTarget(program: X86Program, inst: Instruction) {
  if (inst.labelTarget) {
    const idx = program.labels[inst.labelTarget]
    if (idx === undefined) throw new Error(`Unknown label: ${inst.labelTarget}`)
    return idx
  }
  if (inst.args[0]?.kind === 'imm') return Number(inst.args[0].value)
  throw new Error(`Invalid jump target in ${inst.raw}`)
}

export function stepX86(state: X86State, program: X86Program): X86State {
  const next: X86State = {
    ...state,
    regs: { ...state.regs },
    flags: { ...state.flags },
    memory: new Uint8Array(state.memory),
    error: undefined,
  }
  if (next.halted) return next
  if (next.rip < 0 || next.rip >= program.instructions.length) {
    next.halted = true
    return next
  }
  const inst = program.instructions[next.rip]
  try {
    const a = inst.args[0]
    const b = inst.args[1]
    switch (inst.op) {
      case 'nop':
        next.rip += 1
        break
      case 'mov':
        writeOp(next, a, readOp(next, b))
        next.rip += 1
        break
      case 'lea': {
        if (b.kind !== 'mem') throw new Error('lea requires a memory operand')
        writeOp(next, a, BigInt(addrOf(next, b)))
        next.rip += 1
        break
      }
      case 'push': {
        const rsp = readReg(next, 'rsp') - 8n
        writeReg(next, 'rsp', rsp)
        writeMem(next, Number(rsp), readOp(next, a))
        next.rip += 1
        break
      }
      case 'pop': {
        const rsp = readReg(next, 'rsp')
        writeOp(next, a, readMem(next, Number(rsp)))
        writeReg(next, 'rsp', rsp + 8n)
        next.rip += 1
        break
      }
      case 'add': {
        const left = readOp(next, a)
        const right = readOp(next, b)
        const result = left + right
        writeOp(next, a, result)
        setArithFlags(next, left, right, result, false)
        next.rip += 1
        break
      }
      case 'sub': {
        const left = readOp(next, a)
        const right = readOp(next, b)
        const result = left - right
        writeOp(next, a, result)
        setArithFlags(next, left, right, result, true)
        next.rip += 1
        break
      }
      case 'xor': {
        const result = readOp(next, a) ^ readOp(next, b)
        writeOp(next, a, result)
        setLogicFlags(next, result)
        next.rip += 1
        break
      }
      case 'and': {
        const result = readOp(next, a) & readOp(next, b)
        writeOp(next, a, result)
        setLogicFlags(next, result)
        next.rip += 1
        break
      }
      case 'or': {
        const result = readOp(next, a) | readOp(next, b)
        writeOp(next, a, result)
        setLogicFlags(next, result)
        next.rip += 1
        break
      }
      case 'cmp': {
        const left = readOp(next, a)
        const right = readOp(next, b)
        setArithFlags(next, left, right, left - right, true)
        next.rip += 1
        break
      }
      case 'test': {
        setLogicFlags(next, readOp(next, a) & readOp(next, b))
        next.rip += 1
        break
      }
      case 'inc': {
        const left = readOp(next, a)
        const result = left + 1n
        writeOp(next, a, result)
        const cf = next.flags.cf
        setArithFlags(next, left, 1n, result, false)
        next.flags.cf = cf
        next.rip += 1
        break
      }
      case 'dec': {
        const left = readOp(next, a)
        const result = left - 1n
        writeOp(next, a, result)
        const cf = next.flags.cf
        setArithFlags(next, left, 1n, result, true)
        next.flags.cf = cf
        next.rip += 1
        break
      }
      case 'imul': {
        const result = signed64(readOp(next, a)) * signed64(readOp(next, b))
        writeOp(next, a, result)
        next.rip += 1
        break
      }
      case 'shl': {
        const result = readOp(next, a) << readOp(next, b)
        writeOp(next, a, result)
        setLogicFlags(next, result)
        next.rip += 1
        break
      }
      case 'shr': {
        const result = mask64(readOp(next, a)) >> readOp(next, b)
        writeOp(next, a, result)
        setLogicFlags(next, result)
        next.rip += 1
        break
      }
      case 'jmp':
        next.rip = resolveTarget(program, inst)
        break
      case 'je':
      case 'jz':
        next.rip = next.flags.zf ? resolveTarget(program, inst) : next.rip + 1
        break
      case 'jne':
      case 'jnz':
        next.rip = !next.flags.zf ? resolveTarget(program, inst) : next.rip + 1
        break
      case 'jg':
        next.rip = !next.flags.zf && next.flags.sf === next.flags.of ? resolveTarget(program, inst) : next.rip + 1
        break
      case 'jl':
        next.rip = next.flags.sf !== next.flags.of ? resolveTarget(program, inst) : next.rip + 1
        break
      case 'jge':
        next.rip = next.flags.sf === next.flags.of ? resolveTarget(program, inst) : next.rip + 1
        break
      case 'jle':
        next.rip = next.flags.zf || next.flags.sf !== next.flags.of ? resolveTarget(program, inst) : next.rip + 1
        break
      case 'ja':
        next.rip = !next.flags.cf && !next.flags.zf ? resolveTarget(program, inst) : next.rip + 1
        break
      case 'jb':
        next.rip = next.flags.cf ? resolveTarget(program, inst) : next.rip + 1
        break
      case 'call': {
        const rsp = readReg(next, 'rsp') - 8n
        writeReg(next, 'rsp', rsp)
        writeMem(next, Number(rsp), BigInt(next.rip + 1))
        next.rip = resolveTarget(program, inst)
        break
      }
      case 'ret': {
        const rsp = readReg(next, 'rsp')
        next.rip = Number(readMem(next, Number(rsp)))
        writeReg(next, 'rsp', rsp + 8n)
        if (next.rip >= program.instructions.length) next.halted = true
        break
      }
      default:
        throw new Error(`Unsupported instruction: ${inst.op}`)
    }
  } catch (err) {
    next.error = (err as Error).message
    next.halted = true
  }
  next.regs.rip = BigInt(next.rip)
  if (next.rip >= program.instructions.length) next.halted = true
  return next
}

export function runX86(source: string, maxSteps = 500) {
  const program = assembleX86(source)
  let state = createX86State()
  const trace: X86State[] = [state]
  for (let i = 0; i < maxSteps && !state.halted; i++) {
    state = stepX86(state, program)
    trace.push(state)
  }
  return { program, state, trace }
}

export function hex64(v: bigint) {
  return `0x${mask64(v).toString(16).padStart(16, '0')}`
}

export const SAMPLE_X86 = `; Sum 1..5 into rax
    mov rcx, 5
    xor rax, rax
loop:
    add rax, rcx
    dec rcx
    cmp rcx, 0
    jne loop
    ret
`

export const SAMPLE_STACK = `; Call add_one(7) and watch the frame
    mov rdi, 7
    call add_one
    ret
add_one:
    push rbp
    mov rbp, rsp
    sub rsp, 16
    mov [rbp-8], rdi
    mov rax, [rbp-8]
    add rax, 1
    mov rsp, rbp
    pop rbp
    ret
`
