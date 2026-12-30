import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SAMPLE_STACK, runX86 } from './x86.ts'
import { runArm } from './arm.ts'
import { buildSampleElf, buildSamplePe, parseElf, parsePe } from './formats.ts'
import { checkCrackme } from './crackmes.ts'

test('x86 sums 1..5', () => {
  const { state } = runX86(`
    mov rcx, 5
    xor rax, rax
loop:
    add rax, rcx
    dec rcx
    cmp rcx, 0
    jne loop
    ret
`)
  assert.equal(state.error, undefined)
  assert.equal(state.regs.rax, 15n)
})

test('arm sums 1..5', () => {
  const { state } = runArm(`
    mov x0, #0
    mov x1, #5
loop:
    add x0, x0, x1
    sub x1, x1, #1
    cmp x1, #0
    bne loop
    ret
`)
  assert.equal(state.error, undefined)
  assert.equal(state.regs[0], 15n)
})

test('parses sample PE and ELF', () => {
  const pe = parsePe(buildSamplePe())
  const elf = parseElf(buildSampleElf())
  assert.equal(pe[0].value, 'MZ')
  assert.ok(elf.some((f) => f.name === 'e_machine' && f.note.includes('x86-64')))
})

test('crackme flags', () => {
  assert.equal(checkCrackme('crackme-maze', 'RE7!').ok, true)
  assert.equal(checkCrackme('crackme-xor', 'wrong').ok, false)
  assert.equal(checkCrackme('crackme-xor', 'refon31refo').ok, true)
})

test('stack frame sample returns 8', () => {
  const { state } = runX86(SAMPLE_STACK)
  assert.equal(state.error, undefined)
  assert.equal(state.regs.rax, 8n)
  assert.equal(state.halted, true)
})

test('unknown x86 operand is rejected', () => {
  assert.throws(() => runX86('mov rax, nope'), /Unknown operand/)
})
