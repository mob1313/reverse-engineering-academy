import type { ReactNode } from 'react'

const KEYWORDS = new Set([
  'mov', 'lea', 'push', 'pop', 'call', 'ret', 'jmp', 'je', 'jne', 'jz', 'jnz',
  'jg', 'jl', 'jge', 'jle', 'ja', 'jb', 'cmp', 'test', 'add', 'sub', 'xor',
  'and', 'or', 'not', 'inc', 'dec', 'imul', 'mul', 'shl', 'shr', 'sar', 'nop',
  'syscall', 'int', 'leave', 'enter', 'ldr', 'str', 'ldp', 'stp', 'b', 'bl',
  'blr', 'cbz', 'cbnz', 'adr', 'adrp', 'svc', 'movz', 'movk', 'csel',
  'function', 'return', 'if', 'else', 'while', 'for', 'int', 'char', 'void',
  'const', 'unsigned', 'struct', 'class', 'public', 'static', 'import',
  'from', 'def', 'export', 'let', 'var', 'new', 'true', 'false', 'null',
  'rule', 'strings', 'condition', 'meta', 'section', 'global', 'bits',
])

const REGS = new Set([
  'rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rbp', 'rsp', 'rip', 'eax', 'ebx',
  'ecx', 'edx', 'esi', 'edi', 'ebp', 'esp', 'eip', 'ax', 'al', 'ah',
  'r8', 'r9', 'r10', 'r11', 'r12', 'r13', 'r14', 'r15',
  'x0', 'x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x29', 'x30',
  'w0', 'w1', 'sp', 'fp', 'lr', 'pc', 'xzr', 'wzr',
])

function tokenize(code: string) {
  const tokens: { t: string; v: string }[] = []
  const re =
    /(\/\/[^\n]*|#[^\n]*|;[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|([A-Za-z_.$][\w.$]*)|(\s+)|(.)/g
  let match: RegExpExecArray | null
  while ((match = re.exec(code))) {
    if (match[1]) tokens.push({ t: 'cmt', v: match[1] })
    else if (match[2]) tokens.push({ t: 'str', v: match[2] })
    else if (match[3]) tokens.push({ t: 'num', v: match[3] })
    else if (match[4]) {
      const word = match[4]
      const lower = word.toLowerCase()
      if (KEYWORDS.has(lower)) tokens.push({ t: 'kw', v: word })
      else if (REGS.has(lower)) tokens.push({ t: 'reg', v: word })
      else if (code[re.lastIndex] === '(') tokens.push({ t: 'fn', v: word })
      else tokens.push({ t: 'op', v: word })
    } else if (match[5]) tokens.push({ t: 'ws', v: match[5] })
    else tokens.push({ t: 'op', v: match[6] ?? '' })
  }
  return tokens
}

export function Highlight({ code, lang }: { code: string; lang: string }) {
  const nodes: ReactNode[] = tokenize(code).map((tok, i) => {
    if (tok.t === 'ws') return tok.v
    const cls =
      tok.t === 'kw'
        ? 'tok-kw'
        : tok.t === 'reg'
          ? 'tok-reg'
          : tok.t === 'num'
            ? 'tok-num'
            : tok.t === 'str'
              ? 'tok-str'
              : tok.t === 'cmt'
                ? 'tok-cmt'
                : tok.t === 'fn'
                  ? 'tok-fn'
                  : 'tok-op'
    return (
      <span key={i} className={cls}>
        {tok.v}
      </span>
    )
  })

  return (
    <pre className="code-block mono m-0 p-4 text-[13px] leading-6 text-[#d5deea]">
      <div className="mb-2 text-[11px] uppercase tracking-[0.16em] text-[#6d7c90]">{lang}</div>
      <code>{nodes}</code>
    </pre>
  )
}
