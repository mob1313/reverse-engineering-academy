export type Crackme = {
  id: string
  title: string
  prompt: string
  disassembly: string
  hint: string
  check: (input: string) => boolean
  flag: string
}

function xorDecode(bytes: number[], key: number) {
  return bytes.map((b) => String.fromCharCode(b ^ key)).join('')
}

export const CRACKMES: Crackme[] = [
  {
    id: 'crackme-xor',
    title: 'Gatekeeper XOR',
    prompt:
      'This teaching crackme stores an encoded password. Recover the password from the listing. Submit either the password or the flag printed on success: REFORGE{xor_is_reversible}.',
    disassembly: `; gatekeeper: compare input with XOR-decoded secret
; secret bytes at 0x402000, key = 0x37
mov rsi, input
mov rdi, secret
mov rcx, 11
decode_loop:
    mov al, [rdi]
    xor al, 0x37
    cmp al, [rsi]
    jne fail
    inc rsi
    inc rdi
    dec rcx
    jne decode_loop
    ; success prints REFORGE{xor_is_reversible}
secret:  45 52 51 58 59 04 06 45 52 51 58`,
    hint: 'XOR is its own inverse. Decode each secret byte with 0x37 to recover the password, then the success path prints the flag.',
    check: (input) => input === xorDecode([0x45, 0x52, 0x51, 0x58, 0x59, 0x04, 0x06, 0x45, 0x52, 0x51, 0x58], 0x37),
    flag: 'REFORGE{xor_is_reversible}',
  },
  {
    id: 'crackme-serial',
    title: 'Serial Checksum',
    prompt:
      'A serial must be 8 characters. Each character code is added, then the sum must equal 0x2A8. The first four characters are REFO. Find a serial that works and submit the flag.',
    disassembly: `; serial_ok(char *s):
;   if strlen(s) != 8: fail
;   sum = 0
;   for i in 0..7: sum += s[i]
;   return sum == 0x2A8
; success: REFORGE{checksum_is_not_crypto}`,
    hint: '0x2A8 is 680. "REFO" sums to 82+69+70+79 = 300. The remaining four characters must sum to 380. One solution is "REFOORGE".',
    check: (input) => input.length === 8 && [...input].reduce((a, c) => a + c.charCodeAt(0), 0) === 0x2a8,
    flag: 'REFORGE{checksum_is_not_crypto}',
  },
  {
    id: 'crackme-maze',
    title: 'State Machine Maze',
    prompt:
      'The checker walks a tiny state machine. Input characters drive transitions. Recover an accepting string and submit the flag.',
    disassembly: `; state starts at 0
; for each char c:
;   if state==0 and c=='R': state=1
;   else if state==1 and c=='E': state=2
;   else if state==2 and c=='7': state=3
;   else if state==3 and c=='!': accept
;   else reject
; accept prints REFORGE{finite_state_unlock}`,
    hint: 'Follow the only accepting path: R -> E -> 7 -> !',
    check: (input) => input === 'RE7!',
    flag: 'REFORGE{finite_state_unlock}',
  },
  {
    id: 'crackme-patch',
    title: 'Patch the Jump',
    prompt:
      'The binary always takes the failure branch. In a real debugger you would patch the conditional jump. Here, submit the patched mnemonic that forces success, then the flag.',
    disassembly: `cmp eax, 0x1337
jne fail          ; patch this
call print_flag   ; REFORGE{nop_sled_optional}
fail:
    call print_no`,
    hint: 'Change jne fail into an unconditional path that falls through, or invert the condition. The lab accepts "je fail" or "nop" as the patched instruction, then the flag.',
    check: (input) => {
      const t = input.trim().toLowerCase()
      return t === 'je fail' || t === 'nop' || t === 'jmp success' || t === 'reforge{nop_sled_optional}'
    },
    flag: 'REFORGE{nop_sled_optional}',
  },
]

export function checkCrackme(id: string, input: string) {
  const crackme = CRACKMES.find((c) => c.id === id)
  if (!crackme) return { ok: false, flag: '' }
  const value = input.trim()
  if (value === crackme.flag || crackme.check(value)) return { ok: true, flag: crackme.flag }
  return { ok: false, flag: '' }
}
