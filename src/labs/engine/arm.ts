export type ArmFlags = { n: boolean; z: boolean; c: boolean; v: boolean }

export type ArmState = {
  regs: bigint[]
  sp: bigint
  pc: number
  flags: ArmFlags
  memory: Uint8Array
  halted: boolean
  error?: string
}

type Operand =
  | { kind: 'reg'; index: number; width: 32 | 64 }
  | { kind: 'imm'; value: bigint }
  | { kind: 'mem'; base: number; disp: number }
  | { kind: 'sp' }

type Instruction = {
  op: string
  args: Operand[]
  raw: string
  labelTarget?: string
  cond?: string
}

export type ArmProgram = {
  source: string
  instructions: Instruction[]
  labels: Record<string, number>
}

const MEM_SIZE = 0x2000
const STACK_BASE = 0x1f00

function mask(v: bigint, width: 32 | 64) {
  return width === 32 ? v & 0xffffffffn : v & 0xffffffffffffffffn
}

export function createArmState(): ArmState {
  return {
    regs: Array.from({ length: 31 }, (_, i) => (i === 30 ? 0x7fffn : 0n)),
    sp: BigInt(STACK_BASE),
    pc: 0,
    flags: { n: false, z: false, c: false, v: false },
    memory: new Uint8Array(MEM_SIZE),
    halted: false,
  }
}

function parseReg(text: string): Operand | null {
  const t = text.trim().toLowerCase()
  if (t === 'sp') return { kind: 'sp' }
  if (t === 'xzr' || t === 'wzr') return { kind: 'reg', index: -1, width: t[0] === 'w' ? 32 : 64 }
  const m = t.match(/^([xw])(\d+)$/)
  if (!m) return null
  const index = Number(m[2])
  if (index > 30) return null
  return { kind: 'reg', index, width: m[1] === 'w' ? 32 : 64 }
}

function parseImm(text: string): bigint | null {
  const t = text.trim().replace(/^#/, '').toLowerCase()
  if (/^-?0x[0-9a-f]+$/.test(t)) return BigInt(t)
  if (/^-?\d+$/.test(t)) return BigInt(t)
  return null
}

function parseMem(text: string): Operand | null {
  const m = text.trim().match(/^\[(sp|[xw]\d+)(?:,\s*#?(-?0x[0-9a-f]+|-?\d+))?\]$/i)
  if (!m) return null
  const base = m[1].toLowerCase() === 'sp' ? 31 : Number(m[1].slice(1))
  return { kind: 'mem', base, disp: m[2] ? Number(m[2]) : 0 }
}

export function assembleArm(source: string): ArmProgram {
  const labels: Record<string, number> = {}
  const instructions: Instruction[] = []
  for (const line of source.split('\n')) {
    const stripped = line.replace(/\/\/.*$/, '').replace(/;.*$/, '').trim()
    if (!stripped) continue
    const labelOnly = stripped.match(/^([A-Za-z_][\w]*):$/)
    if (labelOnly) {
      labels[labelOnly[1]] = instructions.length
      continue
    }
    const labeled = stripped.match(/^([A-Za-z_][\w]*):\s*(.+)$/)
    const body = labeled ? labeled[2] : stripped
    if (labeled) labels[labeled[1]] = instructions.length
    const [opRaw, ...restParts] = body.split(/\s+/)
    const op = opRaw.toLowerCase().replace('.', '')
    const rest = body.slice(opRaw.length).trim()
    const argTexts = rest ? rest.split(',').map((s) => s.trim()).filter(Boolean) : []
    const branch = ['b', 'bl', 'beq', 'bne', 'blt', 'bgt', 'ble', 'bge', 'cbz', 'cbnz']
    if (branch.includes(op)) {
      const target = argTexts[argTexts.length - 1]
      const args: Operand[] = []
      if ((op === 'cbz' || op === 'cbnz') && argTexts[0]) {
        const reg = parseReg(argTexts[0])
        if (!reg) throw new Error(`Bad register in ${body}`)
        args.push(reg)
      }
      instructions.push({ op, args, raw: body, labelTarget: target, cond: op.startsWith('b') ? op : undefined })
      continue
    }
    const args = argTexts.map((text) => {
      if (restParts && parseMem(text)) return parseMem(text)!
      const reg = parseReg(text)
      if (reg) return reg
      const imm = parseImm(text)
      if (imm !== null) return { kind: 'imm', value: imm } as Operand
      throw new Error(`Cannot parse operand '${text}' in ${body}`)
    })
    instructions.push({ op, args, raw: body })
  }
  return { source, instructions, labels }
}

function readReg(state: ArmState, op: Operand) {
  if (op.kind === 'sp') return state.sp
  if (op.kind === 'imm') return op.value
  if (op.kind === 'reg') {
    if (op.index < 0) return 0n
    return mask(state.regs[op.index], op.width)
  }
  throw new Error('Expected register or immediate')
}

function writeReg(state: ArmState, op: Operand, value: bigint) {
  if (op.kind === 'sp') {
    state.sp = mask(value, 64)
    return
  }
  if (op.kind !== 'reg' || op.index < 0) return
  state.regs[op.index] = mask(value, op.width)
}

function memAddr(state: ArmState, op: Extract<Operand, { kind: 'mem' }>) {
  const base = op.base === 31 ? state.sp : state.regs[op.base]
  return Number(base + BigInt(op.disp))
}

function readMem(state: ArmState, addr: number) {
  if (addr < 0 || addr + 8 > state.memory.length) throw new Error(`Memory read out of range: 0x${addr.toString(16)}`)
  let v = 0n
  for (let i = 0; i < 8; i++) v |= BigInt(state.memory[addr + i]) << BigInt(8 * i)
  return v
}

function writeMem(state: ArmState, addr: number, value: bigint) {
  if (addr < 0 || addr + 8 > state.memory.length) throw new Error(`Memory write out of range: 0x${addr.toString(16)}`)
  const v = mask(value, 64)
  for (let i = 0; i < 8; i++) state.memory[addr + i] = Number((v >> BigInt(8 * i)) & 0xffn)
}

function setFlags(state: ArmState, result: bigint, width: 32 | 64) {
  const bits = width === 32 ? 32n : 64n
  const sign = 1n << (bits - 1n)
  const r = mask(result, width)
  state.flags.z = r === 0n
  state.flags.n = (r & sign) !== 0n
}

function condHolds(state: ArmState, op: string) {
  const { n, z, v } = state.flags
  switch (op) {
    case 'beq':
      return z
    case 'bne':
      return !z
    case 'blt':
      return n !== v
    case 'bgt':
      return !z && n === v
    case 'ble':
      return z || n !== v
    case 'bge':
      return n === v
    default:
      return true
  }
}

export function stepArm(state: ArmState, program: ArmProgram): ArmState {
  const next: ArmState = {
    ...state,
    regs: [...state.regs],
    flags: { ...state.flags },
    memory: new Uint8Array(state.memory),
    error: undefined,
  }
  if (next.halted) return next
  if (next.pc < 0 || next.pc >= program.instructions.length) {
    next.halted = true
    return next
  }
  const inst = program.instructions[next.pc]
  try {
    const target = () => {
      if (!inst.labelTarget) throw new Error('Missing branch target')
      const idx = program.labels[inst.labelTarget]
      if (idx === undefined) throw new Error(`Unknown label ${inst.labelTarget}`)
      return idx
    }
    switch (inst.op) {
      case 'nop':
        next.pc += 1
        break
      case 'mov':
      case 'movz':
        writeReg(next, inst.args[0], readReg(next, inst.args[1]))
        next.pc += 1
        break
      case 'add':
        writeReg(next, inst.args[0], readReg(next, inst.args[1]) + readReg(next, inst.args[2]))
        next.pc += 1
        break
      case 'sub':
        writeReg(next, inst.args[0], readReg(next, inst.args[1]) - readReg(next, inst.args[2]))
        next.pc += 1
        break
      case 'cmp': {
        const width = inst.args[0].kind === 'reg' ? inst.args[0].width : 64
        const result = readReg(next, inst.args[0]) - readReg(next, inst.args[1])
        setFlags(next, result, width)
        next.flags.c = mask(readReg(next, inst.args[0]), width) >= mask(readReg(next, inst.args[1]), width)
        next.pc += 1
        break
      }
      case 'ldr': {
        const mem = inst.args[1]
        if (mem.kind !== 'mem') throw new Error('ldr needs a memory operand')
        writeReg(next, inst.args[0], readMem(next, memAddr(next, mem)))
        next.pc += 1
        break
      }
      case 'str': {
        const mem = inst.args[1]
        if (mem.kind !== 'mem') throw new Error('str needs a memory operand')
        writeMem(next, memAddr(next, mem), readReg(next, inst.args[0]))
        next.pc += 1
        break
      }
      case 'b':
        next.pc = target()
        break
      case 'bl':
        next.regs[30] = BigInt(next.pc + 1)
        next.pc = target()
        break
      case 'beq':
      case 'bne':
      case 'blt':
      case 'bgt':
      case 'ble':
      case 'bge':
        next.pc = condHolds(next, inst.op) ? target() : next.pc + 1
        break
      case 'cbz':
        next.pc = readReg(next, inst.args[0]) === 0n ? target() : next.pc + 1
        break
      case 'cbnz':
        next.pc = readReg(next, inst.args[0]) !== 0n ? target() : next.pc + 1
        break
      case 'ret':
        next.pc = Number(next.regs[30])
        if (next.pc >= program.instructions.length) next.halted = true
        break
      default:
        throw new Error(`Unsupported instruction: ${inst.op}`)
    }
  } catch (err) {
    next.error = (err as Error).message
    next.halted = true
  }
  if (next.pc >= program.instructions.length) next.halted = true
  return next
}

export function runArm(source: string, maxSteps = 500) {
  const program = assembleArm(source)
  let state = createArmState()
  for (let i = 0; i < maxSteps && !state.halted; i++) state = stepArm(state, program)
  return { program, state }
}

export const SAMPLE_ARM = `// Sum 1..5 into x0
    mov x0, #0
    mov x1, #5
loop:
    add x0, x0, x1
    sub x1, x1, #1
    cmp x1, #0
    b.ne loop
    ret
`
