import type { Lesson } from '../../types'

export const intermediateLessons: Lesson[] = [
  {
    slug: 'x64-assembly',
    title: 'x86-64 Assembly for Reverse Engineers',
    level: 'intermediate',
    track: 'Architecture',
    minutes: 40,
    summary:
      'Read compiler-generated x86-64: the sixteen general-purpose registers, RIP-relative addressing, flag-setting idioms, and the short instruction sequences that GCC, Clang, and MSVC emit for everyday C.',
    objectives: [
      'Name the x86-64 general-purpose registers and the 32-bit write rule that zeros the upper half.',
      'Compute the target of a RIP-relative memory operand from a listing.',
      'Recognize compiler idioms such as xor-to-zero, lea arithmetic, and test/jcc pairs.',
      'Walk a short function in the x86 stepper and predict register values after each instruction.',
    ],
    labIds: ['x86-stepper', 'hex', 'endian'],
    blocks: [
      {
        type: 'p',
        text: 'Most desktop and server binaries you will open are x86-64. The ISA is CISC: one instruction can load, operate, and store, and encodings vary from one to fifteen bytes. Reverse engineers rarely write large x86-64 programs by hand. They read the compiler’s output, recover the original control flow, and name the values that matter. This lesson trains that reading skill on Intel syntax, which Ghidra, IDA, Binary Ninja, and x64dbg can all display.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Practice on software you may analyze',
        text: 'Use the REFORGE labs, your own compiled samples, CTF binaries, and programs whose license or the law allows reverse engineering. Analyzing a third-party commercial product to bypass a license check is outside this course.',
      },
      { type: 'h', text: 'Registers you will see on every page' },
      {
        type: 'p',
        text: 'x86-64 exposes sixteen 64-bit general-purpose registers. Each has a 32-bit view (eax), and the original four also have 16-bit and 8-bit views (ax, al, ah). RIP is the instruction pointer. RFLAGS holds status bits; the four you will use constantly are ZF (zero), SF (sign), CF (carry), and OF (overflow).',
      },
      {
        type: 'table',
        headers: ['64-bit', '32-bit', 'Typical role in compiled code'],
        rows: [
          ['rax', 'eax', 'Return value; also a scratch register'],
          ['rbx', 'ebx', 'Callee-saved scratch; often a loop base'],
          ['rcx', 'ecx', '4th integer arg on System V; 1st on Microsoft x64; shift count in cl'],
          ['rdx', 'edx', '3rd integer arg on System V; 2nd on Microsoft x64; high half of mul/div'],
          ['rsi', 'esi', '2nd integer arg on System V; callee-saved on Microsoft x64'],
          ['rdi', 'edi', '1st integer arg on System V; callee-saved on Microsoft x64'],
          ['rbp', 'ebp', 'Optional frame pointer'],
          ['rsp', 'esp', 'Stack pointer; grows toward lower addresses'],
          ['r8–r11', 'r8d–r11d', 'Extra integer args (r8, r9) and caller-saved scratch'],
          ['r12–r15', 'r12d–r15d', 'Callee-saved scratch'],
          ['rip', 'eip', 'Address of the next instruction'],
        ],
      },
      {
        type: 'callout',
        kind: 'note',
        title: '32-bit writes zero-extend',
        text: 'On x86-64, writing eax, r8d, or any other 32-bit name zeros bits 63..32 of the parent register. Writing ax or al leaves the upper bits unchanged. Compilers exploit the 32-bit rule: xor eax, eax is the canonical way to set rax to zero, and it is shorter than xor rax, rax.',
      },
      { type: 'h', text: 'RIP-relative addressing' },
      {
        type: 'p',
        text: 'Position-independent x86-64 code cannot embed absolute 64-bit addresses in most instructions. Instead it uses a displacement from RIP. In a listing the operand looks like [rip+0x2a4c] or [rip-0x10]. The displacement is relative to the address of the next instruction, which is the current instruction’s address plus its length. If you only have the mnemonic text, use the address shown on the following line as the RIP value.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'RIP-relative load of a global. Target = address of the next instruction + displacement.',
        code: `; at 0x140001000
mov eax, dword [rip+0x2ffc]    ; 7-byte instruction
; next RIP = 0x140001007
; target  = 0x140001007 + 0x2ffc = 0x140004003

lea rcx, [rip+0x1a20]          ; address of a string or function
call qword [rip+0x3010]        ; call through the IAT / GOT slot`,
      },
      {
        type: 'p',
        text: 'Ghidra, IDA, and Binary Ninja usually resolve these operands and show a label such as DAT_140004003 or a recovered string. When a tool leaves the raw [rip+…] form, compute the target yourself and create a data item there. RIP-relative lea is how compilers take the address of a nearby constant; RIP-relative call is how they reach an import.',
      },
      { type: 'diagram', id: 'cpu-cycle' },
      { type: 'h', text: 'Flags, compares, and branches' },
      {
        type: 'p',
        text: 'Arithmetic and logic instructions update RFLAGS. cmp a, b subtracts b from a and sets flags without writing a result. test a, b bitwise-ANDs and sets ZF/SF (CF and OF are cleared). Conditional jumps then read those flags. Signed compares use jl/jg/jle/jge; unsigned compares use jb/ja/jbe/jae. Mixing the two is a common reading error: a length check is unsigned, a temperature check is signed.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'A typical if (x == 0) / if (x < 10) sequence.',
        code: `test edi, edi          ; ZF = 1 if edi == 0
je   handle_zero

cmp  edi, 10
jge  too_big           ; signed: edi >= 10
; fall through: 0 < edi < 10`,
      },
      { type: 'h', text: 'Idioms compilers emit constantly' },
      {
        type: 'ul',
        items: [
          'xor eax, eax — set rax to 0. Also xor edi, edi before a call that takes a NULL first argument.',
          'lea rax, [rdi+rsi*4+0x10] — address arithmetic without touching memory. Compilers use lea for x+y, x*2, x*3, x*4, x*5, x*8, and x*9.',
          'movsxd rax, edi or cdqe — sign-extend a 32-bit int to 64-bit before using it as an index.',
          'movzx eax, byte [rdi] — load an unsigned char and zero-extend.',
          'test rax, rax / je — NULL pointer check after a call that returns a pointer in rax.',
          'sete al / movzx eax, al — materialize a 0/1 boolean from flags.',
          'cdq / idiv — signed 32-bit divide; the dividend is edx:eax, so cdq sign-extends eax into edx.',
        ],
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'int clamp(int x) { return x < 0 ? 0 : x; } as Clang might emit it.',
        code: `clamp:
    mov  eax, edi
    test edi, edi
    jns  .keep          ; SF == 0, so x >= 0
    xor  eax, eax       ; x < 0, return 0
.keep:
    ret`,
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'The same function in C. Match the test/jns pair to the ternary.',
        code: `int clamp(int x) {
    if (x < 0)
        return 0;
    return x;
}`,
      },
      { type: 'h', text: 'Stack traffic in a leaf versus a non-leaf' },
      {
        type: 'p',
        text: 'A leaf function that needs no extra stack space may be only a few arithmetic instructions and a ret. A function that calls another must keep RSP 16-byte aligned at the call site on both System V AMD64 and Microsoft x64. You will often see sub rsp, 0x28 even when the locals look smaller: 8 bytes of alignment plus the 32-byte Microsoft home space, or alignment after a push. The next lesson covers the calling conventions in full; for now, treat unexplained sub rsp as “make room and align.”',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Read the function as a story about values',
        text: 'For each instruction, write the destination and the value it receives. After a call, rax (and xmm0) may have changed, and caller-saved registers are dead. After a ret, the caller’s rax is the return value. The x86-stepper lab lets you single-step this loop until it is automatic.',
      },
      {
        type: 'ol',
        items: [
          'Find the function entry and the first instruction that writes each argument register.',
          'Mark every cmp/test and the jump that consumes its flags.',
          'Resolve every [rip+disp] operand to a data address.',
          'Note every call and what rax is used for immediately afterward.',
          'Rename registers in your notes to the C names you recover: count, buf, status.',
        ],
      },
    ],
    quiz: [
      {
        id: 'x64-q1',
        prompt: 'After `mov eax, 0xffffffff`, what is the value of rax?',
        choices: [
          '0x00000000ffffffff, because a 32-bit write zero-extends',
          '0xffffffffffffffff, because eax is sign-extended',
          'Unchanged in the upper 32 bits',
          '0xffffffff00000000',
        ],
        answer: 0,
        explain:
          'Any write to a 32-bit register name on x86-64 zeros the upper half. 0xffffffff in eax becomes 0x00000000ffffffff in rax.',
      },
      {
        id: 'x64-q2',
        prompt:
          'The instruction `mov eax, [rip+0x100]` sits at 0x401000 and is 6 bytes long. Which address does it load from?',
        choices: ['0x401000', '0x401006', '0x401106', '0x401100'],
        answer: 2,
        explain:
          'RIP-relative displacements are measured from the next instruction. Next RIP is 0x401000+6 = 0x401006, plus 0x100 = 0x401106.',
      },
      {
        id: 'x64-q3',
        prompt: 'Why do compilers emit `xor eax, eax` instead of `mov eax, 0`?',
        choices: [
          'xor also sets CF',
          'xor eax, eax is shorter and still zeros the full rax',
          'mov cannot write eax',
          'xor is required to clear the stack canary',
        ],
        answer: 1,
        explain:
          'xor eax, eax is a 2-byte encoding, zeros rax via the 32-bit write rule, and is the idiom every x86-64 compiler uses.',
      },
      {
        id: 'x64-q4',
        prompt: 'Which jump is the unsigned counterpart of `jl` after a `cmp`?',
        choices: ['jg', 'jb', 'jle', 'js'],
        answer: 1,
        explain:
          'jl is signed less-than. The unsigned form is jb (below). Lengths, sizes, and pointer comparisons use the unsigned family.',
      },
      {
        id: 'x64-q5',
        prompt: 'What does `lea rax, [rdi+rsi]` do?',
        choices: [
          'Loads the qword at address rdi+rsi into rax',
          'Computes rdi+rsi and stores the sum in rax, with no memory access',
          'Calls the function at rdi+rsi',
          'Pushes rdi and rsi',
        ],
        answer: 1,
        explain:
          'LEA computes an effective address and writes it to the destination. Compilers use it as a fast add/shift ALU instruction.',
      },
    ],
  },
  {
    slug: 'calling-conventions',
    title: 'Calling Conventions and Stack Frames',
    level: 'intermediate',
    track: 'Architecture',
    minutes: 45,
    summary:
      'Map arguments, return values, and saved registers across System V AMD64, Microsoft x64, and AAPCS64, then reconstruct a stack frame from a prologue and epilogue.',
    objectives: [
      'List the integer argument registers for System V AMD64, Microsoft x64, and AAPCS64.',
      'Explain the Microsoft x64 home space and the System V red zone.',
      'Identify callee-saved registers and why a function must restore them.',
      'Sketch a stack frame with saved RBP, locals, and the return address.',
    ],
    labIds: ['calling-conv', 'stack', 'x86-stepper'],
    blocks: [
      {
        type: 'p',
        text: 'A calling convention is the contract between caller and callee: which registers carry arguments, which registers survive a call, who aligns the stack, and where the return value lives. If you apply the Linux contract to a Windows binary, every argument looks shifted and the decompiler’s types will be wrong. Always identify the platform before you name parameters.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Conventions are public ABI documents',
        text: 'System V AMD64, Microsoft x64, and AAPCS64 are published ABI specifications. Studying them to understand software you are authorized to analyze is ordinary engineering. Using recovered argument layouts to attack a live service you do not own is not.',
      },
      { type: 'diagram', id: 'stack-frame' },
      { type: 'h', text: 'Three ABIs, three argument maps' },
      {
        type: 'table',
        headers: ['Role', 'System V AMD64 (Linux, macOS Intel, BSD)', 'Microsoft x64', 'AAPCS64'],
        rows: [
          ['Integer / pointer args', 'rdi, rsi, rdx, rcx, r8, r9', 'rcx, rdx, r8, r9', 'x0–x7'],
          ['Further args', 'Stack, right to left', 'Stack, after 32-byte home space', 'Stack, 8-byte slots'],
          ['Return value', 'rax (rdx for 128-bit)', 'rax', 'x0 (x1 for 128-bit)'],
          ['Indirect struct return', 'Caller passes pointer in rdi; args shift', 'Caller passes pointer in rcx; args shift', 'Caller passes pointer in x8'],
          ['Stack alignment at call', '16 bytes', '16 bytes', '16 bytes'],
          ['Red zone', '128 bytes below rsp', 'None', 'None in the standard ABI'],
          ['Shadow / home space', 'None', '32 bytes above the return address', 'None'],
        ],
      },
      {
        type: 'p',
        text: 'On System V, the first integer argument of foo(a, b, c) is in rdi. On Microsoft x64 it is in rcx, and the caller has already reserved [rsp+8] through [rsp+0x20] as home slots where the callee may spill rcx, rdx, r8, and r9. On AArch64 the same three arguments sit in x0, x1, and x2. Floating-point arguments use xmm0–xmm7 on both x86-64 ABIs and v0–v7 on AAPCS64; mixed integer/float calls consume both banks independently on System V and AAPCS64, while Microsoft x64 assigns xmm registers by argument position.',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'The same C call compiled under three ABIs. Watch the first argument register.',
        code: `// long add3(long a, long b, long c);
// call add3(1, 2, 3)

// System V AMD64
mov edi, 1
mov esi, 2
mov edx, 3
call add3          ; result in rax

// Microsoft x64
mov ecx, 1
mov edx, 2
mov r8d, 3
sub rsp, 0x20      ; home space (often folded into a larger frame)
call add3
add rsp, 0x20      ; result in rax

// AAPCS64
mov w0, #1
mov w1, #2
mov w2, #3
bl  add3           ; result in x0`,
      },
      { type: 'h', text: 'Caller-saved versus callee-saved' },
      {
        type: 'table',
        headers: ['ABI', 'Caller-saved (volatile)', 'Callee-saved (non-volatile)'],
        rows: [
          [
            'System V AMD64',
            'rax, rcx, rdx, rsi, rdi, r8–r11, xmm0–xmm15',
            'rbx, rbp, r12–r15',
          ],
          [
            'Microsoft x64',
            'rax, rcx, rdx, r8–r11, xmm0–xmm5',
            'rbx, rbp, rdi, rsi, r12–r15, xmm6–xmm15',
          ],
          [
            'AAPCS64',
            'x0–x18, v0–v7, v16–v31',
            'x19–x28, x29 (FP), v8–v15 (low 64 bits)',
          ],
        ],
      },
      {
        type: 'p',
        text: 'A callee-saved register that a function uses must be restored before ret. That is why a Microsoft x64 function that needs rdi will push rdi in the prologue: rdi is non-volatile on Windows and volatile on Linux. When you see push rsi / push rdi at the start of an x86-64 function, you are almost certainly looking at Microsoft x64 or at a System V function that needed extra scratch registers.',
      },
      { type: 'h', text: 'Prologues, frames, and the red zone' },
      {
        type: 'p',
        text: 'A classic frame-pointer prologue is push rbp; mov rbp, rsp; sub rsp, N. After that, [rbp+8] is the return address on x86-64, [rbp+0x10] is the first stack argument on System V, and [rbp-8] is the first local. Optimized code often omits rbp and addresses locals as [rsp+k]. Microsoft x64 frequently uses mov [rsp+8], rcx to spill the first argument into the home space instead of pushing it.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'System V frame for a function with two locals that also calls another function.',
        code: `example:
    push rbp
    mov  rbp, rsp
    sub  rsp, 0x20          ; locals + alignment; SysV needs no home space
    mov  dword [rbp-4], edi ; spill arg0
    mov  dword [rbp-8], esi ; spill arg1
    mov  edi, dword [rbp-4]
    call helper
    add  eax, dword [rbp-8]
    leave                   ; mov rsp, rbp; pop rbp
    ret`,
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'The System V red zone',
        text: 'Leaf functions on System V AMD64 may use the 128 bytes below rsp without adjusting rsp. Signal handlers and interrupt frames must not clobber that region. Windows x64 has no red zone: a leaf that needs scratch space must subtract from rsp. If you see a store to [rsp-8] with no sub rsp, you are on a System V leaf.',
      },
      { type: 'h', text: 'Variadic functions and stack arguments' },
      {
        type: 'p',
        text: 'printf is the usual variadic example. On System V the caller sets al to the number of vector registers used, because the callee’s va_start needs that count. On Microsoft x64 every variadic argument is also stored in its home slot or on the stack, and floating-point values are duplicated in the corresponding integer register. When arguments spill past the register budget, System V pushes them right to left; Microsoft x64 writes them into consecutive stack slots above the home space. Recovering a printf-style call is a matter of counting format specifiers and matching them to the remaining argument registers.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'System V call to printf("x=%d y=%d\\n", x, y). al is 0 because no xmm registers are used.',
        code: `lea  rdi, [rip+fmt]    ; format string
mov  esi, dword [rbp-4]
mov  edx, dword [rbp-8]
xor  eax, eax          ; al = 0 vector args
call printf`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Name parameters from the ABI, then confirm with use',
        text: 'Start with the ABI names: arg0 in rdi or rcx or x0. Then watch how the function uses that register. If it is treated as a pointer and dereferenced, the parameter is a pointer. If it is compared with a length, it may be a size. The calling-conv and stack labs drill this mapping until the three ABIs stay distinct.',
      },
      {
        type: 'ul',
        items: [
          'Identify OS and architecture from the file format before naming arguments.',
          'Mark every push of a callee-saved register; those values must reappear before ret.',
          'Treat Microsoft home-space stores as spills of rcx, rdx, r8, r9.',
          'At each call, record which argument registers the caller just wrote.',
          'After the call, rax or x0 is the return value until something overwrites it.',
        ],
      },
    ],
    quiz: [
      {
        id: 'cc-q1',
        prompt: 'On System V AMD64, which register holds the first integer argument?',
        choices: ['rcx', 'rdi', 'rsi', 'r8'],
        answer: 1,
        explain: 'System V AMD64 passes the first six integer/pointer arguments in rdi, rsi, rdx, rcx, r8, r9.',
      },
      {
        id: 'cc-q2',
        prompt: 'What is the Microsoft x64 home space?',
        choices: [
          '128 bytes below rsp that leaf functions may use',
          '32 bytes the caller reserves so the callee can spill rcx, rdx, r8, and r9',
          'The PE header of the stack',
          'A TLS slot for the stack canary',
        ],
        answer: 1,
        explain:
          'Microsoft x64 requires the caller to allocate 32 bytes of home space. The callee may spill the four register arguments there.',
      },
      {
        id: 'cc-q3',
        prompt: 'Which pair of registers is callee-saved on Microsoft x64 but caller-saved on System V AMD64?',
        choices: ['rbx and rbp', 'rdi and rsi', 'r12 and r13', 'rax and rcx'],
        answer: 1,
        explain:
          'Windows treats rdi and rsi as non-volatile. System V uses them for arguments and treats them as volatile.',
      },
      {
        id: 'cc-q4',
        prompt: 'On AAPCS64, where does the caller place the pointer for an indirect struct return?',
        choices: ['x0', 'x8', 'x29', 'sp'],
        answer: 1,
        explain:
          'AAPCS64 uses x8 for the indirect result location. Integer arguments still start at x0, so they do not shift the way they do on x86-64.',
      },
      {
        id: 'cc-q5',
        prompt: 'After `push rbp; mov rbp, rsp` on x86-64, where is the return address?',
        choices: ['[rbp]', '[rbp+8]', '[rbp-8]', '[rsp-8]'],
        answer: 1,
        explain:
          'push rbp stores the old rbp at [rsp]. The return address sits just above that, at [rbp+8].',
      },
    ],
  },
  {
    slug: 'arm-aarch64',
    title: 'AArch64 Assembly and Prologues',
    level: 'intermediate',
    track: 'Architecture',
    minutes: 40,
    summary:
      'Read AArch64 (ARM64) listings: X and W registers, the AAPCS64 argument map, load/store addressing, and the stp/ldp prologues that Clang and GCC emit on Linux, Android, and Apple platforms.',
    objectives: [
      'Distinguish X (64-bit) and W (32-bit) views of the same AArch64 register.',
      'Map AAPCS64 arguments, return values, FP, LR, and SP.',
      'Recognize the standard stp x29, x30 prologue and the matching ldp epilogue.',
      'Resolve ADRP+ADD pairs that materialize a nearby address.',
    ],
    labIds: ['arm-stepper', 'endian'],
    blocks: [
      {
        type: 'p',
        text: 'AArch64 is the 64-bit ARM execution state used by modern Android phones, Apple Silicon Macs, many Linux servers, and Windows on ARM. Instructions are fixed at 32 bits in AArch64 (A32/T32 are the older 32-bit states). The ISA is load/store: arithmetic operates on registers, and only ldr/str/ldp/stp touch memory. Once that rule is automatic, AArch64 listings are often easier to read than x86-64.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Mobile and firmware samples still have owners',
        text: 'Practice on the ARM stepper lab, your own cross-compiled binaries, and firmware or apps you are allowed to study. Dumping a production phone app to defeat licensing or DRM is outside this course.',
      },
      { type: 'h', text: 'Register file' },
      {
        type: 'table',
        headers: ['Name', 'Width', 'Role'],
        rows: [
          ['x0–x7 / w0–w7', '64 / 32', 'Arguments and return values (x0/w0)'],
          ['x8 / w8', '64 / 32', 'Indirect result location; also Linux syscall number'],
          ['x9–x15', '64', 'Caller-saved temporaries'],
          ['x16–x17', '64', 'Intra-procedure-call scratch (IP0/IP1); veneers and PLT stubs'],
          ['x18', '64', 'Platform register (reserved on some OS; TLS on others)'],
          ['x19–x28', '64', 'Callee-saved'],
          ['x29 / fp', '64', 'Frame pointer'],
          ['x30 / lr', '64', 'Link register: return address written by bl'],
          ['sp', '64', 'Stack pointer, 16-byte aligned'],
          ['xzr / wzr', '64 / 32', 'Zero register: reads as 0, writes discarded'],
          ['pc', '64', 'Program counter; not a general operand in AArch64'],
        ],
      },
      {
        type: 'p',
        text: 'Writing a W register zeros the upper 32 bits of the matching X register, the same rule as eax versus rax. XZR is how compilers encode a zero source or a discarded destination: cmp x0, xzr tests for NULL, and str xzr, [sp, #8] stores a zero. Condition flags live in PSTATE as NZCV: Negative, Zero, Carry, Overflow. Conditional branches such as b.eq and b.lt read those flags; cbz and cbnz test a register against zero without a separate cmp.',
      },
      { type: 'h', text: 'AAPCS64 in one screen' },
      {
        type: 'p',
        text: 'AAPCS64 is the Procedure Call Standard for AArch64. Integer and pointer arguments go in x0–x7, floating-point arguments in v0–v7, and the rest on the stack. The return value is in x0. A large struct return uses x8 as the address of the caller-allocated buffer; unlike x86-64, that does not consume x0. SP must be 16-byte aligned at all times on most OS ABIs. x19–x28, x29, and the low 64 bits of v8–v15 are callee-saved. x30 holds the return address, so a non-leaf function must save x30 before it issues another bl.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'long add3(long a, long b, long c) called as add3(1, 2, 3).',
        code: `mov  w0, #1
mov  w1, #2
mov  w2, #3
bl   add3          // return address written to x30; result in x0`,
      },
      { type: 'h', text: 'Common prologues and epilogues' },
      {
        type: 'p',
        text: 'The textbook AArch64 prologue saves the frame pointer and link register as a pair, then sets FP to the current SP. The matching epilogue restores the pair and returns with ret, which branches to x30. Leaf functions that do not need a frame may be only the body and ret. Functions that use callee-saved registers spill them with additional stp instructions, often in the same pre-decrement block.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'Canonical non-leaf prologue and epilogue.',
        code: `func:
    stp  x29, x30, [sp, #-16]!   // pre-decrement SP by 16, save FP and LR
    mov  x29, sp                 // FP = SP
    // ... body, may bl other functions ...
    ldp  x29, x30, [sp], #16     // restore FP and LR, post-increment SP
    ret                          // branch to x30`,
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'A larger frame that also saves x19 and x20 and allocates 32 bytes of locals.',
        code: `stp  x29, x30, [sp, #-48]!
mov  x29, sp
stp  x19, x20, [sp, #16]
// locals live at [sp, #32] and nearby
// ...
ldp  x19, x20, [sp, #16]
ldp  x29, x30, [sp], #48
ret`,
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Pre-index and post-index',
        text: '[sp, #-16]! writes SP first, then uses the new SP as the address. [sp], #16 uses the current SP, then adds 16. Compilers pair them so the prologue and epilogue undo each other exactly. If the immediates do not match, you have misread the frame size or missed a later adjustment.',
      },
      { type: 'h', text: 'ADRP, ADD, and PC-relative data' },
      {
        type: 'p',
        text: 'AArch64 cannot fit a full 64-bit address in one instruction. Compilers form nearby addresses with adrp, which writes the 4 KiB page of a PC-relative target into a register, followed by add or ldr with the page offset. In a listing you will see adrp x0, page; add x0, x0, #offset when taking the address of a string, or adrp / ldr when loading a GOT slot. Always read the pair together.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'Load a string address, then call puts. The comment shows the resolved target.',
        code: `adrp x0, 0x420000          // page of the string
add  x0, x0, #0x3a0        // x0 = 0x4203a0  "hello"
bl   puts`,
      },
      { type: 'h', text: 'Loads, stores, and compares' },
      {
        type: 'ul',
        items: [
          'ldr x0, [x1] loads 8 bytes; ldr w0, [x1] loads 4; ldrb / ldrh load 1 or 2 and zero-extend.',
          'ldrsb / ldrsh / ldrsw sign-extend. ldrsw is the AArch64 cousin of movsxd.',
          'ldp / stp move two registers. They are the usual way to save and restore FP/LR.',
          'cmp x0, x1 subtracts and sets NZCV; b.eq, b.ne, b.lt, b.hi consume the flags.',
          'csel x0, x1, x2, eq writes x1 if Z is set, otherwise x2. Compilers use it for short ternaries.',
          'svc #0 is the Linux syscall instruction; the number is in x8, arguments in x0–x5.',
        ],
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'int clamp(int x) { return x < 0 ? 0 : x; } on AArch64.',
        code: `clamp:
    cmp  w0, #0
    csel w0, wzr, w0, lt    // if w0 < 0 then 0 else w0
    ret`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Step the ARM lab with the ABI in mind',
        text: 'In the arm-stepper lab, treat x0 as both the first argument and the return value, watch x30 across bl/ret, and confirm that every stp has a matching ldp. Binary Ninja 6.0 Free includes AArch64, and Ghidra 12.2 plus IDA Home 9.5 both decompile ARM64, so the same listing skills transfer to those tools.',
      },
    ],
    quiz: [
      {
        id: 'arm-q1',
        prompt: 'What does writing w0 do to x0?',
        choices: [
          'Leaves bits 63..32 of x0 unchanged',
          'Zeros bits 63..32 of x0',
          'Sign-extends w0 into x0',
          'Traps, because W registers are write-only',
        ],
        answer: 1,
        explain: 'AArch64 W-register writes zero-extend into the matching X register, the same rule as x86-64 32-bit writes.',
      },
      {
        id: 'arm-q2',
        prompt: 'Which register holds the return address after `bl foo`?',
        choices: ['x29', 'x30', 'sp', 'x18'],
        answer: 1,
        explain: 'bl writes the address of the next instruction into x30, the link register. ret branches to x30.',
      },
      {
        id: 'arm-q3',
        prompt: 'What does `stp x29, x30, [sp, #-16]!` do?',
        choices: [
          'Loads x29 and x30 from the stack',
          'Subtracts 16 from SP, then stores x29 and x30 at the new SP',
          'Stores x29 and x30, then subtracts 16 from SP',
          'Calls the function at sp-16',
        ],
        answer: 1,
        explain:
          'The ! marks pre-index: SP is updated first, then the pair is stored at the new SP. That is the usual prologue.',
      },
      {
        id: 'arm-q4',
        prompt: 'Why do compilers emit `adrp` followed by `add`?',
        choices: [
          'To switch from AArch64 to A32',
          'To materialize a PC-relative address that does not fit in one immediate',
          'To save the link register',
          'To enable the red zone',
        ],
        answer: 1,
        explain:
          'adrp forms the 4 KiB page of a nearby target; add or ldr supplies the offset within that page.',
      },
      {
        id: 'arm-q5',
        prompt: 'On AAPCS64, which registers carry the first four integer arguments?',
        choices: ['x0–x3', 'x19–x22', 'x8–x11', 'x29, x30, sp, pc'],
        answer: 0,
        explain: 'AAPCS64 passes integer and pointer arguments in x0–x7. The first four are x0–x3.',
      },
    ],
  },
  {
    slug: 'pe-format',
    title: 'The PE File Format',
    level: 'intermediate',
    track: 'Formats',
    minutes: 40,
    summary:
      'Parse a Windows PE image from the DOS stub through the COFF header, optional header, section table, imports, exports, and base relocations, and convert between file offsets, RVAs, and virtual addresses.',
    objectives: [
      'Locate the PE signature from e_lfanew and distinguish PE32 from PE32+.',
      'Read section headers and translate an RVA to a file offset.',
      'Walk the import directory to recover DLL names and imported symbols.',
      'Explain why base relocations exist and what IMAGE_REL_BASED_DIR64 patches.',
    ],
    labIds: ['pe-parser', 'hex', 'strings'],
    blocks: [
      {
        type: 'p',
        text: 'Portable Executable (PE) is the container for Windows .exe, .dll, .sys, and EFI images. A reverse engineer who can parse PE by hand can still work when a packer has smashed the section names or a tool has mis-identified the architecture. The on-disk layout is a DOS header, a DOS stub, the PE signature, a COFF file header, an optional header, a section table, and the section bodies.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Headers are metadata, not a license to patch',
        text: 'Reading PE headers of software you own, of malware in an isolated lab, or of CTF samples is the point of this lesson. Rewriting a vendor binary to skip a license check is not.',
      },
      { type: 'diagram', id: 'pe-layout' },
      { type: 'h', text: 'DOS header and the PE signature' },
      {
        type: 'p',
        text: 'Every PE file starts with the two bytes MZ (0x4D 0x5A). At file offset 0x3C sits e_lfanew, a 32-bit little-endian offset to the PE signature. At that offset you should see PE\\0\\0 (0x50 0x45 0x00 0x00). Immediately after the signature is the 20-byte COFF header: Machine, NumberOfSections, TimeDateStamp, PointerToSymbolTable, NumberOfSymbols, SizeOfOptionalHeader, and Characteristics.',
      },
      {
        type: 'table',
        headers: ['Field', 'Typical value', 'Meaning'],
        rows: [
          ['e_magic', 'MZ', 'DOS signature; also used by some non-PE files, so check e_lfanew'],
          ['e_lfanew', '0x80 or similar', 'File offset of the PE signature'],
          ['Signature', 'PE\\0\\0', 'Confirms a PE image'],
          ['Machine', '0x8664 AMD64, 0x14C I386, 0xAA64 ARM64', 'Target ISA'],
          ['NumberOfSections', 'usually 3–10', 'Length of the section table'],
          ['SizeOfOptionalHeader', '0xE0 PE32, 0xF0 PE32+', 'Bytes of optional header including data directories'],
          ['Characteristics', '0x0002 executable, 0x2000 DLL', 'COFF flags'],
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Minimal walk from the start of a PE32+ file. All multi-byte fields are little-endian.',
        code: `offset 0x00:  4D 5A ...                 MZ
offset 0x3C:  80 00 00 00               e_lfanew = 0x80
offset 0x80:  50 45 00 00               PE signature
offset 0x84:  64 86                     Machine = AMD64
offset 0x86:  06 00                     NumberOfSections = 6
offset 0x94:  F0 00                     SizeOfOptionalHeader = 240
offset 0x98:  0B 02                     Optional Header Magic = PE32+`,
      },
      { type: 'h', text: 'Optional header: PE32 versus PE32+' },
      {
        type: 'p',
        text: 'The optional header is required for images. Magic 0x10B means PE32 (32-bit ImageBase and related fields). Magic 0x20B means PE32+ (64-bit ImageBase, no BaseOfData). AddressOfEntryPoint is an RVA in both. ImageBase is the preferred load address: 0x140000000 is a common PE32+ default. SectionAlignment and FileAlignment control how sections are padded in memory and on disk. NumberOfRvaAndSizes is almost always 16 and introduces the data directory array.',
      },
      {
        type: 'table',
        headers: ['Data directory index', 'Name', 'What you recover'],
        rows: [
          ['0', 'Export', 'DLL name, ordinals, exported function RVAs'],
          ['1', 'Import', 'Imported DLLs and the IAT / INT'],
          ['2', 'Resource', 'Icons, version info, manifests, dialogs'],
          ['3', 'Exception', 'x64 unwind info (.pdata)'],
          ['5', 'Base relocation', 'Fixups applied when the image is not loaded at ImageBase'],
          ['6', 'Debug', 'PDB path, CodeView records'],
          ['9', 'TLS', 'Thread-local callbacks that run before the entry point'],
          ['12', 'IAT', 'Import Address Table bounds'],
          ['13', 'Delay import', 'DLLs loaded on first call'],
          ['14', 'CLR runtime', '.NET COM descriptor'],
        ],
      },
      { type: 'h', text: 'Sections, RVAs, and file offsets' },
      {
        type: 'p',
        text: 'Each section header is 40 bytes: an 8-byte name, VirtualSize, VirtualAddress (RVA), SizeOfRawData, PointerToRawData (file offset), relocations, line numbers, and Characteristics. .text is usually executable code, .rdata holds constants and the import tables, .data holds writable globals, .pdata holds x64 unwind records, and .reloc holds base relocations. To convert an RVA to a file offset, find the section whose VirtualAddress range contains the RVA, then add (RVA - VirtualAddress) to PointerToRawData. If the RVA falls in the virtual tail of a section (VirtualSize > SizeOfRawData), those bytes are zeros at load time and have no file bytes.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'RVA to file offset. Section .text has VA 0x1000 and raw pointer 0x400.',
        code: `RVA 0x1234
section VA     = 0x1000
raw pointer    = 0x400
file offset    = 0x400 + (0x1234 - 0x1000) = 0x634

VA at load     = ImageBase + RVA
               = 0x140000000 + 0x1234 = 0x140001234   (if loaded at preferred base)`,
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'File layout and memory layout differ',
        text: 'FileAlignment is often 0x200 while SectionAlignment is 0x1000. Tools that treat a file offset as an RVA will land in the wrong function. Always convert through the section table. ASLR means the live VA equals ImageBase + RVA only when the image actually loaded at ImageBase.',
      },
      { type: 'h', text: 'Imports, exports, and the IAT' },
      {
        type: 'p',
        text: 'The import directory is an array of IMAGE_IMPORT_DESCRIPTOR records, terminated by a zeroed entry. Each descriptor names a DLL (Name RVA) and points at two parallel thunk arrays: OriginalFirstThunk (the Import Name Table, INT) and FirstThunk (the Import Address Table, IAT). On disk the IAT usually holds the same name/ordinal RVAs as the INT. At load time the Windows loader writes the resolved function addresses into the IAT. A call through an import therefore looks like call qword [rip+disp] targeting an IAT slot. When you see that pattern, you are looking at an API call, and the IAT slot’s name is the API.',
      },
      {
        type: 'p',
        text: 'The export directory names the DLL and holds three parallel arrays: AddressOfFunctions (RVAs), AddressOfNames (RVAs of ASCII names), and AddressOfNameOrdinals (indexes into AddressOfFunctions). An export can be name-only, ordinal-only, or both. A forwarder export has an RVA that points inside the export directory itself and contains a string such as NTDLL.RtlAllocateHeap. Malware and packed binaries often hide imports and resolve them at runtime with LoadLibrary/GetProcAddress; a sparse IAT plus those two APIs is a hint to switch to dynamic analysis.',
      },
      { type: 'h', text: 'Base relocations' },
      {
        type: 'p',
        text: 'If the loader cannot place the image at ImageBase, it must patch every absolute address that was linked against that base. The .reloc section is a list of IMAGE_BASE_RELOCATION blocks. Each block has a Page RVA and a Block Size, followed by 16-bit entries whose high 4 bits are the type and whose low 12 bits are the offset within the page. On PE32+ the common type is IMAGE_REL_BASED_DIR64 (10), which adds the load delta to a 64-bit pointer. IMAGE_REL_BASED_HIGHLOW (3) is the PE32 equivalent. DYNAMIC_BASE in DllCharacteristics means the image opts into ASLR and therefore carries relocations.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'One relocation block. Type 10 at offset 0x123 patches the qword at page+0x123.',
        code: `Page RVA   = 0x00002000
Block Size = 0x00000010
entries    = 0xA123   ; type 10 (DIR64), offset 0x123
             0xA140   ; type 10, offset 0x140
             0x0000   ; padding to 32-bit alignment`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Use the PE parser lab as a checklist',
        text: 'In the pe-parser lab, confirm MZ, read e_lfanew, confirm PE\\0\\0, record Machine and Magic, then walk the section table. After that, extract strings and look for DLL names such as kernel32.dll. The same checklist works in Ghidra’s Memory Map and in PE-bear or CFF Explorer when you want a second opinion.',
      },
      {
        type: 'ol',
        items: [
          'Confirm MZ and follow e_lfanew to PE\\0\\0.',
          'Record Machine, Magic, EntryPoint RVA, and ImageBase.',
          'List sections with VA, raw pointer, and characteristics.',
          'Convert the entry RVA to a file offset and disassemble there.',
          'Walk imports to name the APIs the binary actually uses.',
          'Note whether .reloc exists and whether ASLR is enabled.',
        ],
      },
    ],
    quiz: [
      {
        id: 'pe-q1',
        prompt: 'Where is e_lfanew stored in a PE file?',
        choices: ['File offset 0x00', 'File offset 0x3C', 'Immediately after the PE signature', 'In the first section header'],
        answer: 1,
        explain: 'The DOS header field e_lfanew is a 32-bit offset at file offset 0x3C and points at the PE signature.',
      },
      {
        id: 'pe-q2',
        prompt: 'Optional Header Magic 0x20B means what?',
        choices: ['PE32 (32-bit)', 'PE32+ (64-bit)', 'A .NET-only image', 'A ROM image'],
        answer: 1,
        explain: '0x10B is PE32 and 0x20B is PE32+. PE32+ uses a 64-bit ImageBase and omits BaseOfData.',
      },
      {
        id: 'pe-q3',
        prompt:
          'A section has VirtualAddress 0x2000 and PointerToRawData 0x600. What file offset corresponds to RVA 0x20A0?',
        choices: ['0x20A0', '0x600', '0x6A0', '0x2A00'],
        answer: 2,
        explain: 'File offset = PointerToRawData + (RVA - VirtualAddress) = 0x600 + 0xA0 = 0x6A0.',
      },
      {
        id: 'pe-q4',
        prompt: 'What does the Windows loader write into the IAT?',
        choices: [
          'The original INT name RVAs',
          'Resolved virtual addresses of imported functions',
          'The PE checksum',
          'TLS callback pointers',
        ],
        answer: 1,
        explain:
          'On disk the IAT often mirrors the INT. At load time the loader replaces those thunks with the actual addresses of the imported functions.',
      },
      {
        id: 'pe-q5',
        prompt: 'Which relocation type patches a 64-bit absolute pointer on PE32+?',
        choices: [
          'IMAGE_REL_BASED_ABSOLUTE (0)',
          'IMAGE_REL_BASED_HIGHLOW (3)',
          'IMAGE_REL_BASED_DIR64 (10)',
          'IMAGE_REL_BASED_MACHINE_SPECIFIC_7',
        ],
        answer: 2,
        explain:
          'DIR64 adds the load delta to a 64-bit field. HIGHLOW is the 32-bit equivalent used by PE32.',
      },
    ],
  },
  {
    slug: 'elf-format',
    title: 'The ELF File Format',
    level: 'intermediate',
    track: 'Formats',
    minutes: 40,
    summary:
      'Read ELF headers, distinguish program headers from section headers, and follow dynamic linking through PT_DYNAMIC, the GOT/PLT, and REL versus RELA relocations.',
    objectives: [
      'Parse e_ident, e_type, e_machine, e_entry, and the two header-table offsets.',
      'Explain why the loader uses program headers while tools prefer section headers.',
      'Walk PT_DYNAMIC tags to recover needed libraries and the PLT relocation table.',
      'Contrast REL and RELA and state which form x86-64 and AArch64 Linux use.',
    ],
    labIds: ['elf-parser', 'hex', 'strings'],
    blocks: [
      {
        type: 'p',
        text: 'ELF (Executable and Linkable Format) is the container for Linux, BSD, and many embedded binaries, plus object files and shared libraries. An ELF file is described twice: program headers tell the kernel and the dynamic linker how to map the file, and section headers tell compilers, linkers, and reverse-engineering tools how to interpret the contents. A stripped binary can lose its section headers and still run.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Analyze ELF files you are allowed to study',
        text: 'Use the elf-parser lab, your own builds, distribution packages you may inspect, and CTF binaries. Unpacking a commercial appliance image to steal keys is outside this course.',
      },
      { type: 'diagram', id: 'elf-layout' },
      { type: 'h', text: 'The ELF header and e_ident' },
      {
        type: 'p',
        text: 'The first 16 bytes are e_ident. Bytes 0..3 are 0x7F E L F. Byte 4 is EI_CLASS: 1 for ELF32, 2 for ELF64. Byte 5 is EI_DATA: 1 for little-endian, 2 for big-endian. Byte 6 is EI_VERSION, usually 1. Byte 7 is EI_OSABI. After e_ident come e_type (ET_REL=1, ET_EXEC=2, ET_DYN=3), e_machine (EM_X86_64=62, EM_AARCH64=183, EM_RISCV=243), e_entry, e_phoff, e_shoff, e_phentsize, e_phnum, e_shentsize, e_shnum, and e_shstrndx.',
      },
      {
        type: 'table',
        headers: ['Field', 'ELF64 offset', 'Meaning'],
        rows: [
          ['e_ident', '0', 'Magic, class, endianness, OS ABI'],
          ['e_type', '16', 'Relocatable, executable, or shared/PIE'],
          ['e_machine', '18', 'ISA'],
          ['e_entry', '24', 'Entry virtual address'],
          ['e_phoff', '32', 'File offset of the program header table'],
          ['e_shoff', '40', 'File offset of the section header table'],
          ['e_phentsize / e_phnum', '54 / 56', 'Program header size and count'],
          ['e_shentsize / e_shnum', '58 / 60', 'Section header size and count'],
          ['e_shstrndx', '62', 'Section index of the section-name string table'],
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Teaching ELF64 little-endian PIE from the elf-parser lab sample.',
        code: `7F 45 4C 46  02 01 01 00     magic, ELF64, little-endian
e_type    = 3                 ET_DYN (PIE or shared object)
e_machine = 62                x86-64
e_entry   = 0x401000
e_phoff   = 64
e_shoff   = 0x200
e_phnum   = 2
e_shnum   = 3`,
      },
      { type: 'h', text: 'Program headers versus section headers' },
      {
        type: 'p',
        text: 'A program header (Phdr) describes a segment: p_type, p_flags, p_offset, p_vaddr, p_paddr, p_filesz, p_memsz, p_align. PT_LOAD segments are mapped into memory. PT_INTERP names the dynamic linker, typically /lib64/ld-linux-x86-64.so.2. PT_DYNAMIC points at the dynamic table. PT_GNU_STACK with PF_X clear means a non-executable stack. The kernel maps PT_LOAD segments; it does not need section headers at all.',
      },
      {
        type: 'p',
        text: 'A section header (Shdr) describes a named slice: sh_name (index into .shstrtab), sh_type, sh_flags, sh_addr, sh_offset, sh_size, sh_link, sh_info, sh_addralign, sh_entsize. .text, .rodata, .data, .bss, .dynsym, .dynstr, .rela.plt, and .got.plt are the names you will live in. If e_shoff is 0 or the section table is corrupt, recover what you can from program headers, symbols in .dynsym, and the dynamic table. Tools such as readelf -l and readelf -S print both views.',
      },
      {
        type: 'table',
        headers: ['View', 'Consumer', 'Survives strip?'],
        rows: [
          ['Program headers', 'Kernel and ld.so', 'Yes, required to run'],
          ['Section headers', 'Linker, debugger, disassembler', 'Often removed by strip'],
          ['.dynsym / .dynstr', 'Dynamic linker', 'Yes, needed for dynamic linking'],
          ['.symtab / .strtab', 'Debugger and linker', 'Usually removed by strip'],
        ],
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'ET_DYN is both PIE and shared library',
        text: 'A position-independent executable and a shared library are both ET_DYN. Distinguish them with the presence of PT_INTERP (executables usually have an interpreter) and with DF_1_PIE in DT_FLAGS_1 when it is present. Shared libraries typically have a SONAME.',
      },
      { type: 'h', text: 'Dynamic linking: PT_DYNAMIC, GOT, and PLT' },
      {
        type: 'p',
        text: 'PT_DYNAMIC is an array of Elf64_Dyn pairs: d_tag and d_un. Important tags include DT_NEEDED (offset of a library name in .dynstr), DT_STRTAB, DT_SYMTAB, DT_STRSZ, DT_SYMENT, DT_PLTGOT, DT_JMPREL, DT_PLTRELSZ, DT_PLTREL (REL or RELA), DT_REL, DT_RELA, DT_INIT, DT_FINI, and DT_NULL terminator. From DT_NEEDED you recover the same library list ldd would print, without running the binary.',
      },
      {
        type: 'p',
        text: 'Calls to imported functions usually go through the Procedure Linkage Table. The first call jumps to a PLT stub that consults the Global Offset Table. With lazy binding, the GOT slot initially points back into the PLT resolver; the dynamic linker writes the real address on first use. With BIND_NOW / full RELRO, the loader fills the GOT before the entry point runs. In a listing, call printf@plt or bl printf@plt is the tell. The GOT slot’s relocation names the imported symbol.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'x86-64 PLT call. The RIP-relative load reads the GOT slot for puts.',
        code: `call puts@plt
; typical puts@plt stub:
;   jmp  qword [rip+got_puts]
;   push reloc_index
;   jmp  plt0`,
      },
      { type: 'h', text: 'REL versus RELA' },
      {
        type: 'p',
        text: 'A relocation tells the linker or loader to patch a location. Elf64_Rel has r_offset and r_info; the addend is stored in the target location itself (implicit addend). Elf64_Rela adds r_addend, an explicit signed addend. r_info packs the symbol index in the high bits and the relocation type in the low bits: on ELF64, type = r_info & 0xffffffff and sym = r_info >> 32. x86-64 and AArch64 Linux use RELA almost exclusively (DT_PLTREL = DT_RELA, sections named .rela.dyn and .rela.plt). Some 32-bit architectures, notably i386, use REL (.rel.dyn, .rel.plt).',
      },
      {
        type: 'table',
        headers: ['Form', 'Struct', 'Addend', 'Typical use'],
        rows: [
          ['REL', 'r_offset, r_info', 'Stored at the relocation site', 'i386 .rel.plt, some embedded ABIs'],
          ['RELA', 'r_offset, r_info, r_addend', 'Explicit in the entry', 'x86-64, AArch64, RISC-V'],
        ],
      },
      {
        type: 'p',
        text: 'Common x86-64 types: R_X86_64_64 (absolute 64-bit), R_X86_64_PC32, R_X86_64_GLOB_DAT (GOT slot for a symbol), R_X86_64_JUMP_SLOT (PLT/GOT slot), R_X86_64_RELATIVE (add the load bias to a pointer, used heavily by PIE). Common AArch64 types: R_AARCH64_ABS64, R_AARCH64_GLOB_DAT, R_AARCH64_JUMP_SLOT, R_AARCH64_RELATIVE, and the ADR/ADRP instruction relocations in object files.',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Lab checklist',
        text: 'In the elf-parser lab, confirm the magic, class, and endianness, then read e_type and e_machine. Walk program headers and identify PT_LOAD and PT_DYNAMIC. Extract strings and look for the interpreter path and library names. The same fields appear in readelf -h -l -d and in Ghidra’s ELF loader log.',
      },
      {
        type: 'ol',
        items: [
          'Confirm 7F 45 4C 46, class, and endianness.',
          'Record e_type, e_machine, and e_entry.',
          'List PT_LOAD segments with vaddr, filesz, and memsz.',
          'Find PT_INTERP and PT_DYNAMIC if present.',
          'Recover DT_NEEDED names and the PLT relocation table.',
          'If section headers exist, map .text, .dynsym, .got.plt, and .rela.plt.',
        ],
      },
    ],
    quiz: [
      {
        id: 'elf-q1',
        prompt: 'Which ELF view does the kernel need in order to map and run a dynamically linked executable?',
        choices: [
          'Section headers only',
          'Program headers (and PT_INTERP / PT_DYNAMIC as needed)',
          'The .symtab full symbol table',
          'DWARF line information',
        ],
        answer: 1,
        explain:
          'The kernel maps PT_LOAD segments using program headers. Section headers are for tools and can be stripped.',
      },
      {
        id: 'elf-q2',
        prompt: 'e_machine 183 identifies which architecture?',
        choices: ['x86-64', 'i386', 'AArch64', 'RISC-V'],
        answer: 2,
        explain: 'EM_X86_64 is 62, EM_AARCH64 is 183, EM_RISCV is 243.',
      },
      {
        id: 'elf-q3',
        prompt: 'What is the difference between REL and RELA?',
        choices: [
          'REL is 32-bit only; RELA is 64-bit only',
          'RELA stores an explicit addend; REL stores the addend at the relocation site',
          'REL is used only in object files',
          'RELA cannot describe PLT slots',
        ],
        answer: 1,
        explain:
          'Elf64_Rela includes r_addend. Elf64_Rel expects the addend to already sit in the bytes being patched.',
      },
      {
        id: 'elf-q4',
        prompt: 'Which relocation form do x86-64 and AArch64 Linux binaries normally use?',
        choices: ['REL', 'RELA', 'PE DIR64', 'Mach-O chained fixups'],
        answer: 1,
        explain: 'Both ABIs use RELA. Look for .rela.dyn and .rela.plt, and DT_PLTREL equal to DT_RELA.',
      },
      {
        id: 'elf-q5',
        prompt: 'What does a DT_NEEDED entry name?',
        choices: [
          'A section that must be executable',
          'A shared library the dynamic linker should load',
          'The interpreter path',
          'The entry-point symbol',
        ],
        answer: 1,
        explain:
          'Each DT_NEEDED value is an offset into the dynamic string table and names a library such as libc.so.6.',
      },
    ],
  },
  {
    slug: 'macho-format',
    title: 'Mach-O, Fat Binaries, and dyld',
    level: 'intermediate',
    track: 'Formats',
    minutes: 35,
    summary:
      'Parse Mach-O headers and load commands, slice universal (fat) binaries, and follow how dyld maps segments, binds imports, and applies modern chained fixups.',
    objectives: [
      'Recognize Mach-O magic values, including byte-swapped and fat headers.',
      'Walk LC_SEGMENT_64 and other load commands to map sections and libraries.',
      'Extract one architecture slice from a fat binary.',
      'Describe dyld’s role in rebasing, binding, and the shared cache.',
    ],
    labIds: ['hex', 'endian', 'strings'],
    blocks: [
      {
        type: 'p',
        text: 'Mach-O is the native executable format on macOS, iOS, iPadOS, watchOS, and tvOS. A Mach-O file is a header followed by a list of load commands, then the segment data those commands describe. Apple ships many programs as fat (universal) binaries that concatenate several Mach-O slices behind a fat header. The dynamic linker, dyld, maps the image, applies fixups, and binds imported symbols.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Respect platform and license boundaries',
        text: 'Study Mach-O with your own builds, open-source macOS software, and samples you are authorized to analyze. Circumventing App Store DRM or code-signing to run modified commercial apps is outside this course.',
      },
      { type: 'h', text: 'Magic values and endianness' },
      {
        type: 'p',
        text: 'The first four bytes identify the file. On a little-endian host, a 64-bit Mach-O starts with CF FA ED FE, which is MH_MAGIC_64 (0xFEEDFACF) stored little-endian. The 32-bit magic is MH_MAGIC (0xFEEDFACE). If you see CE FA ED FE or C4 FA ED FE, the file is byte-swapped relative to the host. Fat headers use FAT_MAGIC (0xCAFEBABE) or FAT_MAGIC_64 (0xCAFEBABF) and are stored big-endian, even on little-endian machines. 0xCAFEBABE is also the Java class-file magic, so confirm the rest of the header before you commit to a format.',
      },
      {
        type: 'table',
        headers: ['Bytes on disk (LE host)', 'Constant', 'Meaning'],
        rows: [
          ['CE FA ED FE', 'MH_MAGIC', '32-bit Mach-O, little-endian'],
          ['CF FA ED FE', 'MH_MAGIC_64', '64-bit Mach-O, little-endian'],
          ['FE ED FA CE / FE ED FA CF', 'CIGAM forms', 'Byte-swapped Mach-O'],
          ['CA FE BA BE', 'FAT_MAGIC', 'Universal binary, 32-bit fat_arch records'],
          ['CA FE BA BF', 'FAT_MAGIC_64', 'Universal binary, 64-bit fat_arch_64 records'],
        ],
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Java class files share CA FE BA BE',
        text: 'A Java .class file also starts with CA FE BA BE. The next two bytes of a class file are the minor version (often 00 00), while a fat Mach-O next field is nfat_arch, a small integer stored big-endian. When in doubt, try both parsers.',
      },
      { type: 'h', text: 'mach_header_64' },
      {
        type: 'p',
        text: 'After the magic, mach_header_64 holds cputype, cpusubtype, filetype, ncmds, sizeofcmds, flags, and a reserved field. CPU_TYPE_X86_64 is 0x01000007 and CPU_TYPE_ARM64 is 0x0100000C. filetype MH_EXECUTE is 2, MH_DYLIB is 6, MH_DYLINKER is 7, MH_BUNDLE is 8, and MH_KEXT_BUNDLE is 11. ncmds and sizeofcmds describe the load-command region that immediately follows the header. flags include MH_PIE (0x200000), MH_TWOLEVEL, and MH_DYLDLINK.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: '64-bit Mach-O header layout. Sizes are in bytes.',
        code: `offset  size  field
0       4     magic        MH_MAGIC_64
4       4     cputype      e.g. CPU_TYPE_ARM64
8       4     cpusubtype
12      4     filetype     MH_EXECUTE, MH_DYLIB, ...
16      4     ncmds
20      4     sizeofcmds
24      4     flags
28      4     reserved`,
      },
      { type: 'h', text: 'Load commands' },
      {
        type: 'p',
        text: 'Each load command starts with cmd and cmdsize. cmdsize includes the 8-byte header and any trailing data, and is a multiple of 4 (32-bit) or 8 (64-bit). Walk ncmds commands by adding cmdsize each time. LC_SEGMENT_64 describes a mapped segment and contains an array of section_64 records. __TEXT holds code and constant strings, __DATA holds writable globals, __LINKEDIT holds dyld tables, symbols, and code signatures. LC_MAIN names the entry offset for modern executables; older files used LC_UNIXTHREAD. LC_LOAD_DYLIB names a dependent library. LC_SYMTAB and LC_DYSYMTAB describe symbol tables. LC_UUID is the build identifier. LC_CODE_SIGNATURE points at the code signature blob in __LINKEDIT.',
      },
      {
        type: 'table',
        headers: ['Load command', 'Purpose'],
        rows: [
          ['LC_SEGMENT_64', 'Map a segment; lists sections such as __text and __cstring'],
          ['LC_MAIN', 'Entry point offset from the start of __TEXT'],
          ['LC_LOAD_DYLIB', 'Dependency such as /usr/lib/libSystem.B.dylib'],
          ['LC_SYMTAB', 'Symbol table and string table offsets in __LINKEDIT'],
          ['LC_DYSYMTAB', 'Indirect symbols, local/external ranges'],
          ['LC_DYLD_INFO / LC_DYLD_INFO_ONLY', 'Classic rebase, bind, weak bind, lazy bind, export trie'],
          ['LC_DYLD_CHAINED_FIXUPS', 'Modern chained pointer fixups (common on current Apple OS)'],
          ['LC_DYLD_EXPORTS_TRIE', 'Exported symbols when chained fixups are used'],
          ['LC_CODE_SIGNATURE', 'Code signature, entitlements, CDHash'],
          ['LC_RPATH', 'Runtime search path for @rpath libraries'],
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Typical 64-bit user-space layout. Addresses are file offsets or vm addresses as labeled.',
        code: `mach_header_64
load commands (ncmds entries)
__TEXT.__text          machine code
__TEXT.__cstring       C strings
__TEXT.__const         constants
__DATA_CONST.__got     global offset table
__DATA.__data          writable globals
__LINKEDIT             dyld info, symbols, signature`,
      },
      { type: 'h', text: 'Fat binaries' },
      {
        type: 'p',
        text: 'A fat file starts with fat_header: magic and nfat_arch, both big-endian. Then come nfat_arch records of fat_arch (cputype, cpusubtype, offset, size, align) or fat_arch_64. Each offset points at a complete Mach-O slice. lipo -info lists the architectures; lipo -thin arm64 extracts one slice. Reverse-engineering tools usually pick the host slice automatically. When you hash or patch a fat file, decide whether you are editing one slice or the whole container: changing bytes in one slice does not update the others, and the code signature covers the slices that were signed.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Fat header walk. All fat fields are big-endian.',
        code: `CA FE BA BE          FAT_MAGIC
00 00 00 02          nfat_arch = 2
# fat_arch[0] x86_64
# fat_arch[1] arm64
# then slice bytes at each offset`,
      },
      { type: 'h', text: 'dyld: mapping, rebasing, and binding' },
      {
        type: 'p',
        text: 'dyld is the Mach-O dynamic linker. It maps the executable and its dependent dylibs, applies rebases (slide pointers by the ASLR slide), binds imported symbols, runs initializers, and jumps to the entry point. Classic LC_DYLD_INFO streams encode rebase and bind opcodes. Current Apple platforms prefer LC_DYLD_CHAINED_FIXUPS, where pointers form chains in the image and each fixup encodes the next offset plus a bind or rebase payload. The dyld shared cache on disk holds most system dylibs already linked together; a system library path such as /usr/lib/libSystem.B.dylib may not exist as a standalone file on a modern Mac, which surprises analysts who copy a binary to Linux and expect those paths to resolve.',
      },
      {
        type: 'ul',
        items: [
          'Imports are usually called through stubs or the GOT, similar in spirit to ELF PLT/GOT.',
          'Two-level namespace means a bind records both the symbol name and the library ordinal.',
          'LC_RPATH plus @rpath/ is how many apps find bundled frameworks.',
          'A missing LC_CODE_SIGNATURE on a platform binary is unusual; on your own unsigned lab build it is normal.',
          'Objective-C and Swift metadata live in dedicated sections (__objc_*, __swift5_*); they are load-command-visible like any other section.',
        ],
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Tools that speak Mach-O',
        text: 'On a Mac, otool -hv, otool -l, and dyld_info print headers, load commands, and fixups. Ghidra 12.2, IDA 9.5, and Binary Ninja 6.0 all load Mach-O and fat files. On Linux you can still parse the bytes: start with magic and endianness, then walk load commands the same way you walk PE data directories.',
      },
      {
        type: 'ol',
        items: [
          'Read the first four bytes and decide fat versus thin, and endianness.',
          'If fat, list slices and pick the architecture you intend to reverse.',
          'Parse mach_header_64: cputype, filetype, ncmds, flags.',
          'Walk load commands; record segments, LC_MAIN, and LC_LOAD_DYLIB names.',
          'Extract __cstring and imported symbols before you dive into __text.',
          'Note whether fixups are classic dyld info or chained fixups.',
        ],
      },
    ],
    quiz: [
      {
        id: 'macho-q1',
        prompt: 'On a little-endian host, which byte sequence starts a 64-bit Mach-O file?',
        choices: ['CA FE BA BE', 'CF FA ED FE', '7F 45 4C 46', '4D 5A 90 00'],
        answer: 1,
        explain: 'MH_MAGIC_64 is 0xFEEDFACF, stored little-endian as CF FA ED FE.',
      },
      {
        id: 'macho-q2',
        prompt: 'How are fat_header fields stored?',
        choices: [
          'Little-endian on every host',
          'Big-endian, even on little-endian machines',
          'In the endianness of the first slice',
          'As UTF-16',
        ],
        answer: 1,
        explain: 'FAT_MAGIC and nfat_arch are big-endian. Slice headers then use their own Mach-O endianness.',
      },
      {
        id: 'macho-q3',
        prompt: 'Which load command names the entry point on modern Mach-O executables?',
        choices: ['LC_UNIXTHREAD only', 'LC_MAIN', 'LC_UUID', 'LC_RPATH'],
        answer: 1,
        explain: 'LC_MAIN holds the entry offset. LC_UNIXTHREAD is the older form that stored a full thread state.',
      },
      {
        id: 'macho-q4',
        prompt: 'What does dyld rebase do?',
        choices: [
          'Recompiles the binary for the host CPU',
          'Adds the ASLR slide to pointers that were linked at a preferred base',
          'Strips the code signature',
          'Converts fat binaries into ELF',
        ],
        answer: 1,
        explain:
          'Rebasing adjusts internal pointers by the amount the image was slid from its preferred load address.',
      },
      {
        id: 'macho-q5',
        prompt: 'Why might /usr/lib/libSystem.B.dylib be missing as a standalone file on a modern Mac?',
        choices: [
          'Mach-O cannot import system libraries',
          'System dylibs are shipped inside the dyld shared cache',
          'dyld only loads frameworks, not dylibs',
          'The file is always renamed to libSystem.B.tbd',
        ],
        answer: 1,
        explain:
          'Current Apple OS releases keep most system libraries in the dyld shared cache rather than as separate on-disk dylibs.',
      },
    ],
  },
  {
    slug: 'static-analysis',
    title: 'Static Analysis Workflow',
    level: 'intermediate',
    track: 'Analysis',
    minutes: 35,
    summary:
      'Follow a repeatable static workflow: identify the file, map its layout, collect strings and imports, follow cross-references, then rename and type the functions that matter.',
    objectives: [
      'Identify format, architecture, and packing hints before opening a decompiler.',
      'Build a map of sections, entry points, and interesting strings.',
      'Use cross-references to move from a string or import to the code that uses it.',
      'Rename symbols and apply types so later reading is cheaper.',
    ],
    labIds: ['strings', 'yara', 'hex', 'decompile'],
    blocks: [
      {
        type: 'p',
        text: 'Static analysis means studying a binary without running it. It is the default first pass: it is safe, repeatable, and it works on firmware and crash dumps that you cannot easily execute. The workflow below is the same whether you use Ghidra 12.2, IDA 9.5, Binary Ninja 6.0, or radare2 6.2.6. Tools differ in shortcuts; the questions you ask do not.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Static analysis still needs authorization',
        text: 'Disassembling a file is still reverse engineering. Work on labs, CTF challenges, malware in an isolated environment, open-source builds, and software whose license or the law allows analysis. Do not use recovered logic to pirate commercial products.',
      },
      { type: 'diagram', id: 'analysis-loop' },
      { type: 'h', text: '1. Identify' },
      {
        type: 'p',
        text: 'Start with hashes (SHA-256), file size, and a format check. file(1) and the magic bytes tell you PE, ELF, Mach-O, or something else. Record architecture, bitness, endianness, and whether the file is stripped. Note packer hints: high entropy, a tiny import table, section names such as UPX0, or an entry point that sits in a writable section. If the file is packed, static analysis of the packed bytes will mostly show the unpacker stub; plan a later dynamic unpack, and keep the original hash.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'A first-pass identification log you can paste into notes.',
        code: `sha256:  3b1f...c90a
size:    184320
file:    ELF 64-bit LSB pie executable, x86-64, stripped
entropy: .text 6.1   overlay none
imports: libc.so.6  (printf, strcmp, fgets, exit)
entry:   0x1140
notes:   not packed; PIE; no stack canary in the first function? check later`,
      },
      { type: 'h', text: '2. Map' },
      {
        type: 'p',
        text: 'List sections or segments, the entry point, constructors, TLS callbacks, and exported symbols. On PE, walk imports and note networking, crypto, and process APIs. On ELF, list DT_NEEDED and PLT entries. On Mach-O, list LC_LOAD_DYLIB and Objective-C class names if present. Mark the functions that look like main, WinMain, or JNI_OnLoad. Mapping is inventory: you are not yet reading every instruction.',
      },
      {
        type: 'table',
        headers: ['Artifact', 'Question it answers'],
        rows: [
          ['Entry point / LC_MAIN / AddressOfEntryPoint', 'Where does execution start after the loader?'],
          ['Imports / PLT / bind info', 'Which OS and library services does the program use?'],
          ['Exports / dynsym', 'What API does this library offer?'],
          ['TLS callbacks / .init_array', 'What runs before main?'],
          ['Resources / entitlements / manifest', 'What UI, privileges, or config are declared?'],
          ['Overlay / extra bytes after the last section', 'Is there an appended payload or installer data?'],
        ],
      },
      { type: 'h', text: '3. Strings' },
      {
        type: 'p',
        text: 'Extract ASCII and UTF-16 strings with a minimum length of 4 or 5. Look for URLs, file paths, format strings, error messages, SQL, registry keys, and command names. Encoded strings still leave traces: a short XOR loop next to a byte array, or a stack-built string. In the strings lab, practice separating useful strings from random printable noise. A string is a hypothesis until a cross-reference proves the code uses it.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Strings that immediately suggest where to look next.',
        code: `Enter license key:
https://updates.example.invalid/v1
SOFTWARE\\ExampleCorp\\License
strcmp
AES-256-CBC
/tmp/.cache-lock`,
      },
      { type: 'h', text: '4. Cross-references' },
      {
        type: 'p',
        text: 'A cross-reference (xref) is a recorded edge: this instruction reads this string, this call targets this function, this pointer sits in this table. From "Enter license key:" follow xrefs to the function that prints the prompt, then to the function that reads the key, then to the compare. From an import such as CreateFileW, follow xrefs to every caller and name those callers by the files they open. Xrefs turn a flat listing into a graph you can walk.',
      },
      {
        type: 'ul',
        items: [
          'Code xref to a string: the instruction that loads the address.',
          'Call xref: every call site of a function.',
          'Data xref: a pointer in .rdata, a vtable, or a jump table.',
          'In Ghidra, the Xrefs window and Ctrl-Shift-F (or the equivalent) are the daily tools.',
          'In IDA, Xrefs to operand and Jump to xref do the same job.',
          'In Binary Ninja, the cross-reference pane and IL views stay linked.',
        ],
      },
      { type: 'h', text: '5. Rename and type' },
      {
        type: 'p',
        text: 'Default names such as FUN_00101420 and sub_401560 hide the program’s structure. Rename a function when you can state its job in a few words: read_license_file, parse_header, check_serial. Rename parameters and locals when the ABI and the uses are clear. Apply types to buffers and structs so the decompiler prints fields instead of pointer arithmetic. Each rename is a note to your future self; keep a short comment when the name is a guess.',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'Before and after typing a recovered header parser.',
        code: `// before
undefined8 FUN_00101420(long param_1) {
    if (*(int *)param_1 != 0x464c457f) return 0;
    return *(uint *)(param_1 + 0x18);
}

// after
uint32_t elf_entry_rva(Elf64_Ehdr *hdr) {
    if (hdr->e_ident_magic != ELF_MAGIC) return 0;
    return hdr->e_entry;
}`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Write the question before you open the next function',
        text: 'Static analysis fails when it becomes aimless scrolling. Keep a one-line goal: “find where the serial is compared,” “list every path that writes the config file,” “identify the unpacker stub.” The analysis-loop diagram is identify → hypothesize → read → rename → repeat.',
      },
      { type: 'h', text: 'YARA as a static triage aid' },
      {
        type: 'p',
        text: 'YARA rules match bytes, strings, and simple conditions. A rule does not replace reading the binary; it tells you which family or which lab sample you are holding, and which offsets to inspect. Keep rules specific: a unique mutex name plus a code fragment beats a single common API string. The yara lab is the place to write and test a rule against teaching samples.',
      },
      {
        type: 'code',
        lang: 'yara',
        caption: 'A teaching rule that looks for a PE file containing a distinctive prompt.',
        code: `rule reforge_license_prompt {
    meta:
        description = "Teaching sample with a license prompt"
    strings:
        $mz = { 4D 5A }
        $prompt = "Enter license key:" ascii
        $cmp = "license.dat" ascii
    condition:
        $mz at 0 and $prompt and $cmp
}`,
      },
      {
        type: 'ol',
        items: [
          'Hash and identify the file; decide packed versus unpacked.',
          'Map sections, entry, imports, and interesting strings.',
          'Pick one string or import that matches your question.',
          'Follow xrefs into the function that uses it.',
          'Rename and type that function, then follow its callers and callees.',
          'Stop when you can answer the question in a short paragraph.',
        ],
      },
    ],
    quiz: [
      {
        id: 'static-q1',
        prompt: 'What should you record before you start renaming functions?',
        choices: [
          'Only the decompiler’s first screen',
          'Hashes, format, architecture, and packing hints',
          'The live process ID',
          'The compiler vendor’s stock price',
        ],
        answer: 1,
        explain:
          'Identification comes first so later notes stay tied to a specific file and so packing is noticed early.',
      },
      {
        id: 'static-q2',
        prompt: 'A string is useful in static analysis when:',
        choices: [
          'It is longer than 20 characters',
          'A cross-reference shows which code uses it',
          'It appears in the overlay only',
          'It is UTF-32',
        ],
        answer: 1,
        explain:
          'Strings are leads. Xrefs connect a lead to the function that prints, compares, or parses it.',
      },
      {
        id: 'static-q3',
        prompt: 'Why rename FUN_00101420 to parse_header?',
        choices: [
          'The CPU requires symbolic names to execute',
          'Human-readable names make later reading and collaboration cheaper',
          'Renaming decrypts packed code',
          'YARA cannot match unnamed functions',
        ],
        answer: 1,
        explain:
          'Renames are documentation. They do not change the original file unless you export a patched binary.',
      },
      {
        id: 'static-q4',
        prompt: 'High entropy plus a tiny import table most strongly suggests:',
        choices: [
          'A fully statically linked Go binary with DWARF',
          'Packing or encryption of the real payload',
          'A Mach-O fat header',
          'A Python .pyc file',
        ],
        answer: 1,
        explain:
          'Packers compress or encrypt the original sections and often resolve imports at runtime, which shows up as high entropy and few imports.',
      },
      {
        id: 'static-q5',
        prompt: 'What is the right first response to a packed sample in a static workflow?',
        choices: [
          'Rename every function in the unpacker stub and stop',
          'Note that it is packed, analyze the stub, and plan an isolated unpack',
          'Run it on your host OS immediately',
          'Delete the section table',
        ],
        answer: 1,
        explain:
          'The stub is still worth reading, but the original logic is not visible until the payload is unpacked in a controlled environment.',
      },
    ],
  },
  {
    slug: 'dynamic-analysis',
    title: 'Dynamic Analysis: Breakpoints, Tracing, and Attach',
    level: 'intermediate',
    track: 'Analysis',
    minutes: 35,
    summary:
      'Decide when to run a sample, then use breakpoints, tracing, and attach-versus-launch workflows to observe arguments, return values, and unpacked code. Includes isolation rules and a first look at Frida 17.32.3.',
    objectives: [
      'Choose dynamic analysis when static analysis cannot see packed, generated, or input-dependent behavior.',
      'Set software and hardware breakpoints and inspect arguments at a call.',
      'Contrast launching a process under a debugger with attaching to a running process.',
      'Use a short trace to recover a compare or a decoded string.',
    ],
    labIds: ['x86-stepper', 'stack', 'crackme-xor'],
    blocks: [
      {
        type: 'p',
        text: 'Dynamic analysis means running the program and watching it. You see real arguments, real heap buffers, and code that did not exist on disk until an unpacker wrote it. You also take on crash risk, anti-debug checks, and the duty to isolate anything untrusted. Use dynamic analysis to answer a specific question that static analysis left open, then return to the listing with the new facts.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Run samples only where you are allowed to run them',
        text: 'Debug your own builds, REFORGE labs, and CTF binaries on a machine you control. Malware belongs in an isolated VM with snapshots and no access to production networks or credentials. Attaching a debugger to someone else’s live service is unauthorized access.',
      },
      { type: 'diagram', id: 'process-memory' },
      { type: 'h', text: 'When to go dynamic' },
      {
        type: 'ul',
        items: [
          'The file is packed or encrypted and the original code is not in the static listing.',
          'Strings are decoded at runtime, so the static string table is empty or misleading.',
          'A check depends on time, environment, license files, or network responses.',
          'Indirect calls and jump tables make the static CFG incomplete.',
          'You need the actual key, serial, or buffer that a compare used.',
          'You already have a static hypothesis and want to confirm it with one breakpoint.',
        ],
      },
      {
        type: 'p',
        text: 'Stay static when the question is already answered by headers, strings, and a short function, or when the sample is too dangerous to execute even in a lab. Dynamic analysis is a scalpel: one breakpoint at the compare is worth more than an hour of unfiltered instruction trace.',
      },
      { type: 'h', text: 'Launch versus attach' },
      {
        type: 'p',
        text: 'Launching under a debugger starts the process suspended or at the entry point, so you can break on TLS callbacks, the unpacker stub, or main. Attaching connects to a process that is already running: useful for services, GUI apps you started normally, and cases where anti-debug checks fire only on debugger-created processes. On Linux, launch is gdb ./sample or gdb --args ./sample arg; attach is gdb -p PID. On Windows, x64dbg 2026.05.27 can open a file or attach to a PID. Attaching requires permission to debug that process; on Linux that usually means the same user or CAP_SYS_PTRACE, subject to Yama ptrace_scope.',
      },
      {
        type: 'table',
        headers: ['Mode', 'Strength', 'Limitation'],
        rows: [
          ['Launch under debugger', 'See early startup, TLS, unpacker', 'Some checks detect a debugger parent'],
          ['Attach', 'Catch a process in its natural state', 'Misses code that already ran'],
          ['Instrument with Frida', 'Hook functions without a full debugger UI', 'Needs a process you can inject into'],
          ['Emulate a function', 'No native execution of the whole program', 'Must stub syscalls and missing state'],
        ],
      },
      { type: 'h', text: 'Breakpoints' },
      {
        type: 'p',
        text: 'A software breakpoint replaces an instruction byte with INT3 (0xCC) on x86 or a BRK encoding on ARM, and the debugger restores the original byte when you continue. A hardware breakpoint uses debug registers (DR0–DR3 on x86) and can break on execute, write, or read/write without modifying code. Use hardware breakpoints on self-checking code and on data: “break when this buffer is written.” Conditional breakpoints fire only when an expression is true, which keeps a hot function usable.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'GDB examples. Adapt names to your build.',
        code: `break check_serial
break *0x4012a0
rbreak ^decrypt_
watch -l buffer[0]
condition 1 input[0] == 'R'
run
info registers
x/16xb $rsi
continue`,
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Break on the compare, then read the arguments',
        text: 'For a crackme-style check, break on strcmp, memcmp, or the custom compare loop. At the breakpoint, the ABI tells you where the pointers are: rsi/rdi on System V, rcx/rdx on Microsoft x64, x0/x1 on AAPCS64. Dump those buffers. That single observation often finishes the lab.',
      },
      { type: 'h', text: 'Tracing' },
      {
        type: 'p',
        text: 'A trace records instructions, basic blocks, or calls as they execute. Instruction traces are huge; start with call traces or with a trace between two breakpoints. GDB can record with process record if the target is supported. x64dbg has a trace view. Intel Processor Trace and ARM CoreSight can record control flow with lower overhead when the hardware and OS expose them. Frida Stalker traces at the block or instruction level from inside the process. Whatever the tool, decide the question first: “which path did this input take?” is a coverage question; “what was rax after the decrypt?” is a state question.',
      },
      {
        type: 'code',
        lang: 'javascript',
        caption: 'Frida 17.32.3: hook a compare and print both buffers. Use only on processes you may instrument.',
        code: `Interceptor.attach(Module.getGlobalExportByName('memcmp'), {
  onEnter(args) {
    this.a = args[0];
    this.b = args[1];
    this.n = args[2].toInt32();
  },
  onLeave(retval) {
    if (this.n > 0 && this.n <= 64) {
      console.log(hexdump(this.a, { length: this.n }));
      console.log(hexdump(this.b, { length: this.n }));
      console.log('memcmp ->', retval.toInt32());
    }
  }
});`,
      },
      { type: 'h', text: 'Anti-debug and integrity checks' },
      {
        type: 'p',
        text: 'Samples may call ptrace(PTRACE_TRACEME), IsDebuggerPresent, check the PEB BeingDebugged flag, time a region with rdtsc, scan for INT3, or hash their own .text. Treat those checks as part of the program’s logic: find them statically, then decide whether to patch them in a lab copy, hide the debugger, or run under emulation. Never disable host security tools on a production machine to make a sample easier to run.',
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Snapshots beat heroics',
        text: 'Take a VM snapshot before the first run. If the sample drops files, changes services, or crashes the debugger, revert. Keep the original binary read-only and work on a copy when you patch.',
      },
      { type: 'h', text: 'A short dynamic loop' },
      {
        type: 'ol',
        items: [
          'Write the question: “what password does this compare accept?”',
          'From static analysis, pick the function or API to break on.',
          'Launch or attach in an isolated environment.',
          'At the breakpoint, dump argument registers and the buffers they point to.',
          'Continue, or step the compare, and record the success and failure paths.',
          'Return to the static listing and rename the functions you just confirmed.',
        ],
      },
      {
        type: 'p',
        text: 'The x86-stepper and stack labs give you the same observation loop without a native process: single-step, watch registers, and inspect the stack. The crackme-xor lab is the static twin of a dynamic XOR decode: recover the key from the listing, then confirm the password. In a real debugger you would break after the XOR and read the decoded bytes from memory.',
      },
    ],
    quiz: [
      {
        id: 'dyn-q1',
        prompt: 'When is dynamic analysis the better first move?',
        choices: [
          'When you only need the PE Machine field',
          'When the real code or strings appear only at runtime',
          'When the file is a 200-byte teaching ELF',
          'When you want to avoid writing notes',
        ],
        answer: 1,
        explain:
          'Packing, runtime decoding, and environment-dependent checks hide facts from a static listing. Those are the usual reasons to run the sample.',
      },
      {
        id: 'dyn-q2',
        prompt: 'What is the practical difference between launch and attach?',
        choices: [
          'Attach recompiles the binary; launch does not',
          'Launch starts the process under the debugger; attach connects to a process that is already running',
          'Launch works only on ARM',
          'Attach cannot read memory',
        ],
        answer: 1,
        explain:
          'Launching lets you see startup. Attaching is for a process that is already alive, and it misses events that already happened.',
      },
      {
        id: 'dyn-q3',
        prompt: 'Why use a hardware breakpoint on a buffer?',
        choices: [
          'Hardware breakpoints rewrite the buffer with INT3',
          'They can fire on read or write without modifying code bytes',
          'They work only on Python bytecode',
          'They disable ASLR',
        ],
        answer: 1,
        explain:
          'Debug registers watch an address. That is useful when the code hashes itself or when you care about data access rather than execution.',
      },
      {
        id: 'dyn-q4',
        prompt: 'On System V AMD64, where do you look for the two pointers at a strcmp breakpoint?',
        choices: ['rcx and rdx', 'rdi and rsi', 'r8 and r9', 'xmm0 and xmm1'],
        answer: 1,
        explain: 'System V passes the first two pointer arguments in rdi and rsi.',
      },
      {
        id: 'dyn-q5',
        prompt: 'What should you do before the first run of an untrusted sample?',
        choices: [
          'Disable the VM firewall so callbacks succeed',
          'Take an isolated snapshot and keep the original file read-only',
          'Copy the sample onto a production laptop',
          'Attach to a random system service',
        ],
        answer: 1,
        explain:
          'Isolation and snapshots are the safety net. Dynamic analysis of untrusted code is a lab activity.',
      },
    ],
  },
  {
    slug: 'ghidra',
    title: 'Ghidra 12.2: Projects, Analysis, and the Decompiler',
    level: 'intermediate',
    track: 'Tools',
    minutes: 40,
    summary:
      'Use Ghidra 12.2 as a daily static workbench: projects and programs, auto-analysis, the listing and decompiler, bookmarks and comments, a first script, plus the 12.2 debugger Variables Viewer and Emulate Function.',
    objectives: [
      'Create a project, import a binary, and run auto-analysis with a deliberate language choice.',
      'Navigate the listing and decompiler together and apply names, types, and comments.',
      'Use bookmarks to keep a trail of unfinished questions.',
      'Run a short Ghidra script and describe Emulate Function and the Variables Viewer.',
    ],
    labIds: ['decompile', 'match-c', 'strings'],
    blocks: [
      {
        type: 'p',
        text: 'Ghidra is the NSA’s open-source reverse-engineering suite. Version 12.2 shipped on 22 October 2026 and is the current public release on the official GitHub releases page. It requires JDK 25 or later. A 12.2.1 change history dated December 2026 lists follow-up analysis and security fixes; if that build appears on the official releases page, install it. This lesson uses the CodeBrowser for static work and points at two debugger features that landed in 12.2: the Variables Viewer and the Emulate Function action.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Ghidra is a tool, not a permission slip',
        text: 'Install Ghidra from the official release and analyze files you are allowed to study. Scripts that dump credentials from third-party software you do not own are outside this course.',
      },
      { type: 'h', text: 'Projects, import, and language' },
      {
        type: 'p',
        text: 'A Ghidra project is a directory that holds programs, data types, and tool state. Create a non-shared project for solo work. Import a file with File → Import, or drag it onto the project window. Ghidra’s loader guesses format and language: x86:LE:64:default for most Windows and Linux AMD64 binaries, AARCH64:LE:64:v8A for ARM64, and so on. If the guess is wrong, analysis will be nonsense; fix the language before you spend an hour renaming functions. For a raw firmware blob, import as Raw Binary and set the base address yourself.',
      },
      {
        type: 'table',
        headers: ['Step', 'What to check'],
        rows: [
          ['New project', 'Path is writable; project is not inside the sample’s malware folder if you can avoid it'],
          ['Import', 'Format (PE/ELF/Mach-O/raw), destination folder name'],
          ['Language', 'ISA, endianness, compiler spec (gcc, windows, default)'],
          ['Load options', 'Base address for raw blobs; whether to load debug symbols'],
          ['Open in CodeBrowser', 'Listing, Decompiler, Symbol Tree, and Memory Map are visible'],
        ],
      },
      { type: 'h', text: 'Auto-analysis' },
      {
        type: 'p',
        text: 'When you first open a program, Ghidra offers to analyze it. The default analyzers disassemble from entry points, recover functions, apply data types, demangle C++ names, and create xrefs. Leave the defaults on for ordinary binaries. For a packed sample, analysis of the stub is still useful, but do not expect a complete function list. After analysis, open Window → Memory Map and confirm that .text, .rdata, and the other sections landed at the right addresses. If the image base is wrong, pointers will not resolve.',
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Analysis is a starting point',
        text: 'Ghidra will miss functions that are only reached indirectly, and it will sometimes create functions in data. Treat the Symbol Tree as a hypothesis. When you find a missed function, disassemble at that address (D) and create a function (F).',
      },
      { type: 'h', text: 'Listing and decompiler' },
      {
        type: 'p',
        text: 'The listing shows instructions, bytes, and defined data. The decompiler shows a C-like view of the current function. Keep both open. Click a line in the decompiler to highlight the matching instructions, and click an instruction to highlight the decompiler line. Rename a function with L, a variable with the same key in the decompiler, and add an end-of-line comment with ;. Retype a variable when the decompiler shows undefined8 for a pointer you understand. The decompiler is a reading aid: confirm surprising claims in the listing, especially around signedness, overlapping unions, and unrecovered switch tables.',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'A decompiler view worth cleaning up. The names and types are yours to apply.',
        code: `bool check_serial(char *input) {
    int i;
    int sum = 0;
    if (strlen(input) != 8)
        return false;
    for (i = 0; i < 8; i++)
        sum += input[i];
    return sum == 0x2a8;
}`,
      },
      { type: 'h', text: 'Bookmarks, comments, and navigation' },
      {
        type: 'p',
        text: 'Bookmarks mark addresses you need to revisit: an unresolved indirect call, a possible crypto constant, a function you only half understand. In CodeBrowser, Ctrl-D (or the bookmark action) adds one; Window → Bookmarks lists them. Use categories such as todo, crypto, and unpack so the list stays useful. Plate comments at the top of a function record the recovered purpose. Navigation keys worth memorizing: G to go to an address, Ctrl-E to open the current function in a new window, and the back/forward mouse buttons or Alt-Left/Alt-Right to retrace your path.',
      },
      {
        type: 'ul',
        items: [
          'Bookmark every “come back later” address instead of trusting memory.',
          'Comment the why, not the obvious: “serial sum must equal 0x2a8” beats “adds eax”.',
          'Use Search → For Strings to jump from a prompt to its xrefs.',
          'Use Search → For Scalars to find constants such as 0x2a8 or AES s-box bytes.',
          'Save the project often; analysis state lives in the project, not in the original binary.',
        ],
      },
      { type: 'h', text: 'Scripting intro' },
      {
        type: 'p',
        text: 'Ghidra scripts automate listing chores: rename functions that call a given import, dump strings with xrefs, or export a recovered struct. Scripts can be Java or Python. Current Ghidra supports PyGhidra for CPython as well as the older Jython path; check the Script Manager for the providers enabled in your install. Open Window → Script Manager, find a sample such as a string-listing script, and read it before you run it. Scripts run with the privileges of your user and can modify the program database.',
      },
      {
        type: 'code',
        lang: 'python',
        caption: 'A tiny Ghidra Python sketch: print functions whose names still look automatic.',
        code: `# Run from Ghidra's Script Manager or PyGhidra console.
fm = currentProgram.getFunctionManager()
for func in fm.getFunctions(True):
    name = func.getName()
    if name.startswith("FUN_") or name.startswith("SUB_"):
        print("%s  %s" % (func.getEntryPoint(), name))`,
      },
      { type: 'h', text: 'Debugger: Variables Viewer and Emulate Function' },
      {
        type: 'p',
        text: 'Ghidra 12.2 added a Variables Viewer to the Debugger. It tabulates locals for the function at the current program counter, gathered from the listing and from the decompiler, with storage, raw value, type, and typed representation. Changed values show in red; stale values, whose backing storage was not recorded in the current snap, show in dark gray. You can edit values when an active trace exists and Enable Edits is on. That view is the debugger counterpart of the decompiler’s variable list: you finally see live values next to the names you applied statically.',
      },
      {
        type: 'p',
        text: 'Emulate Function, also added in 12.2, harnesses the current function without a live debugger. The dialog takes parameter values, optional varargs, custom storage, and heap allocations, then runs the p-code emulator and shows outputs. You can capture the session into a trace and open it in the Debugger or Emulator tool. Snapshot period 0 records only outputs; a non-zero period records intermediate snaps. Emulation still needs a correct signature and sensible inputs: a function that calls libc or issues syscalls will not complete unless those dependencies are stubbed.',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'A first Ghidra session on a teaching binary',
        text: 'Import a lab ELF or PE, accept analysis, find main or the entry function, open the decompiler, rename the obvious buffers, and bookmark any compare you do not yet understand. Then try Emulate Function on a small leaf checker with concrete arguments. The decompile and match-c labs train the same “listing versus C” comparison Ghidra’s two panes show.',
      },
      {
        type: 'ol',
        items: [
          'Install JDK 25+ and Ghidra 12.2 from the official release, or 12.2.1 if that build is published.',
          'Create a project and import the sample; confirm language and image base.',
          'Run auto-analysis and check the Memory Map.',
          'Find strings of interest and follow xrefs into functions.',
          'Rename, type, comment, and bookmark as you go.',
          'Use the decompiler as a draft, the listing as the authority.',
        ],
      },
    ],
    quiz: [
      {
        id: 'ghidra-q1',
        prompt: 'Which JDK does Ghidra 12.2 require?',
        choices: ['JDK 8', 'JDK 11', 'JDK 17', 'JDK 25 or later'],
        answer: 3,
        explain: 'Ghidra 12.2 raised the requirement to JDK 25 or later. Stay on a patched JDK 25 build.',
      },
      {
        id: 'ghidra-q2',
        prompt: 'What should you fix before analysis if the listing looks like random bytes?',
        choices: [
          'The bookmark category names',
          'The language / architecture selection and image base',
          'The decompiler font',
          'The YARA rule path',
        ],
        answer: 1,
        explain:
          'A wrong language or base address makes disassembly and pointer recovery fail. Correct those first.',
      },
      {
        id: 'ghidra-q3',
        prompt: 'What does the 12.2 Variables Viewer show?',
        choices: [
          'Only CPUID leaves',
          'Locals for the current function with storage, values, types, and representations',
          'The PE import table exclusively',
          'Frida hook statistics',
        ],
        answer: 1,
        explain:
          'The Variables Viewer lists listing and decompiler variables at the current PC, with live values from the trace.',
      },
      {
        id: 'ghidra-q4',
        prompt: 'Emulate Function is useful when you want to:',
        choices: [
          'Replace Ghidra with a hex editor',
          'Run one function in the p-code emulator with chosen inputs, without a live process',
          'Sign a Mach-O binary',
          'Compile C to x86-64',
        ],
        answer: 1,
        explain:
          'Emulate Function builds a harness, applies inputs, and records outputs, optionally capturing a trace.',
      },
      {
        id: 'ghidra-q5',
        prompt: 'Where does Ghidra store your renames and comments?',
        choices: [
          'Inside the original executable’s .text section',
          'In the project’s program database',
          'In the JDK installation',
          'Only in the clipboard',
        ],
        answer: 1,
        explain:
          'Analysis markup lives in the Ghidra project. The original binary stays unchanged unless you export a patched copy.',
      },
    ],
  },
  {
    slug: 'disassemblers',
    title: 'Disassemblers: IDA, Binary Ninja, radare2, and Cutter',
    level: 'intermediate',
    track: 'Tools',
    minutes: 35,
    summary:
      'Compare IDA 9.5 (Free, Home, and Pro), Binary Ninja 6.0 Krypton R2, radare2 6.2.6, and Cutter 2.5.0, then follow a shared workflow that transfers across all four.',
    objectives: [
      'Choose a disassembler based on license, architecture, and whether you need a GUI or a CLI.',
      'Describe what IDA Free, IDA Home, and IDA Pro each include as of 9.5.',
      'Run a basic radare2 analysis session and open the same file in Cutter.',
      'Apply one workflow: identify, analyze, strings, xrefs, rename, decompile.',
    ],
    labIds: ['strings', 'decompile', 'hex'],
    blocks: [
      {
        type: 'p',
        text: 'A disassembler turns bytes into instructions and, with analysis, into functions, xrefs, and often decompiled C. No single tool is required for this course. Ghidra is free and scriptable; the tools in this lesson cover the rest of the common workbenches. Learn one GUI deeply, and learn enough of a second tool to check its opinion when the first one is confused.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Licenses differ; authorization does not',
        text: 'IDA Home and IDA Free are for non-commercial use. Binary Ninja Free has its own license terms. Open-source tools still do not grant the right to reverse software you are forbidden to analyze. Read the tool license and the sample’s license.',
      },
      { type: 'h', text: 'IDA 9.5: Free, Home, and Pro' },
      {
        type: 'p',
        text: 'Hex-Rays released IDA 9.5 on 26 October 2026. IDA Free remains a non-commercial x86/x64 disassembler and decompiler with IDAPython. IDA Home 9.5 is the named non-commercial license for individuals: 70+ processor families, 11 cloud decompilers (x86/x64, ARM 32/64, MIPS 32/64, PowerPC 32/64, RISC-V 32/64, and Android DEX), local and GDB-server debugging, idalib, and the same AI add-ons as Pro. IDA Pro is the commercial product, with local decompilers, Teams, and private Lumina. Across 9.5, Hex-Rays also shipped IDA MCP, an official open-source MCP server that connects IDA to language models, and Assist, an in-product AI harness that can use IDA’s analysis, emulation, and an SMT solver. Both add-ons must be installed explicitly and may be unsuitable for air-gapped labs.',
      },
      {
        type: 'table',
        headers: ['Edition', 'License', 'Disassembly', 'Decompiler', 'Notes'],
        rows: [
          ['IDA Free 9.5', 'Non-commercial', 'x86 / x64', 'x86 / x64', 'Good for learning PE/ELF on Intel'],
          ['IDA Home 9.5', 'Non-commercial, named user', '70+ ISAs', '11 cloud decompilers', 'Includes IDA MCP and Assist'],
          ['IDA Pro 9.5', 'Commercial', '70+ ISAs', '15+ local decompilers', 'Professional and team use'],
        ],
      },
      {
        type: 'p',
        text: 'IDA’s daily loop is familiar: open the file, wait for analysis, browse Functions and Strings, press X on a name to see xrefs, N to rename, Y to set a type, F5 to decompile, and Space to toggle graph and listing. IDAPython automates the same actions. FLIRT signatures name library functions; 9.5 introduced FLIRT 2.0 with broader recognition. Keep a second opinion for obfuscated binaries: a missed function in one tool often appears in another.',
      },
      { type: 'h', text: 'Binary Ninja 6.0 Krypton R2' },
      {
        type: 'p',
        text: 'Binary Ninja 6.0 “Krypton” shipped on 3 September 2026; the R2 stable refresh followed with bug fixes. Analysis is organized as a stack of intermediate languages: disassembly, LLIL, MLIL, and HLIL. You can stop at the IL that answers the question: LLIL for exact instruction effects, HLIL for a C-like draft. Version 6.0 added a first-party MCP server (GUI MCP in all editions, including Free), Binary Similarity in Ultimate, an Extension Manager, bundled Python 3.13, and AArch64 (armv8) in the Free edition, plus a Linux ARM64 Free build. The calling-convention model was refactored to represent structure parameters and returns more accurately.',
      },
      {
        type: 'ul',
        items: [
          'Free: GUI, analysis, HLIL, AArch64, GUI MCP. Enough for this course’s Intel and ARM labs.',
          'Personal / Commercial / Ultimate: more architectures, headless API, and (in Ultimate) Binary Similarity.',
          'The GUI MCP server talks HTTP to the open database; headless binaryninja_mcp is for Commercial and Ultimate on macOS and Linux.',
          'Use IL when the decompiler’s C hides a flag or a partial register write.',
        ],
      },
      { type: 'h', text: 'radare2 6.2.6 and Cutter 2.5.0' },
      {
        type: 'p',
        text: 'radare2 is a command-line reverse-engineering framework. Version 6.2.6, codename “fcn.do”, was released on 5 November 2026. It is fast for triage: hashes, headers, strings, xrefs, and a hex view without a GUI. Analysis is explicit: aaa or aa runs analysis; afl lists functions; iz lists strings; axt finds xrefs; pdf disassembles a function; s seeks; VV opens visual mode. radare2 rewards people who like composable commands and scripts (r2pipe).',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'A radare2 6.2.6 triage session.',
        code: `r2 -A ./sample          # open and analyze
iI                      # binary info
iS                      # sections
iz                      # strings in data sections
izz                     # strings in the whole binary
afl                     # functions
s main
pdf                     # disassemble current function
axt @ str.Enter_license # xrefs to a string
q`,
      },
      {
        type: 'p',
        text: 'Cutter is a Qt GUI. Version 2.5.0, released 30 June 2026, is built on Rizin 0.9.1, a fork of radare2, not on radare2 itself. Treat Cutter as the graphical workbench in the r2/Rizin family: disassembly and graph views, hex, strings, xrefs, types, and a debugger. 2.5.0 added a Preferences tab for Rizin evars, a keybinding browser, register and variable tooltips while debugging or emulating, and optional widget docking. If a tutorial says “Cutter uses radare2,” check the version: modern Cutter uses Rizin commands, which are similar but not identical.',
      },
      {
        type: 'table',
        headers: ['Tool', 'Version (late 2026)', 'Interface', 'Best at'],
        rows: [
          ['IDA Free / Home / Pro', '9.5', 'GUI + IDAPython', 'Mature analysis, decompiler, large ISA coverage on Home/Pro'],
          ['Binary Ninja', '6.0 Krypton R2', 'GUI + Python API', 'IL views, modern API, Free AArch64 and MCP'],
          ['radare2', '6.2.6', 'CLI + r2pipe', 'Fast triage, scripting, remote shells'],
          ['Cutter', '2.5.0 (Rizin 0.9.1)', 'Qt GUI', 'Graphical r2-family workflow and debugging'],
          ['Ghidra', '12.2', 'GUI + Java/Python', 'Free full suite, decompiler, debugger, collaboration'],
        ],
      },
      { type: 'h', text: 'A workflow that transfers' },
      {
        type: 'ol',
        items: [
          'Identify format and architecture with the tool’s info panel or with file/rabin2/iI.',
          'Let analysis run, then check that the entry function looks like real code.',
          'Open strings and imports; pick one lead that matches your question.',
          'Follow xrefs into the function that uses the lead.',
          'Rename, retype, and comment. Decompile if a decompiler is available.',
          'If the tool disagrees with the bytes, trust the bytes and the ABI, then file a note.',
        ],
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Use MCP and Assist as accelerators, not as oracles',
        text: 'IDA MCP, IDA Assist, and Binary Ninja’s MCP server can summarize a function or suggest names. Confirm every claim in the listing. Models invent APIs and misread calling conventions. In an air-gapped malware lab, leave cloud-connected add-ons uninstalled.',
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Pick one home tool',
        text: 'For this academy, Ghidra 12.2 is the default free suite. If you already have IDA Home or Binary Ninja, use it and keep Ghidra as the second opinion. Learn radare2 well enough to triage a file over SSH. The strings, hex, and decompile labs are tool-agnostic on purpose.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Equivalent “where is this string used?” actions.',
        code: `Ghidra:        Search → For Strings → click string → Xrefs
IDA:           Shift-F12 → jump to string → X
Binary Ninja:  Strings view → select → Cross References
radare2:       izz~license ; axt @ str.license
Cutter:        Strings widget → select → XRefs`,
      },
    ],
    quiz: [
      {
        id: 'dis-q1',
        prompt: 'As of IDA 9.5, what does IDA Home add beyond IDA Free?',
        choices: [
          'Only a darker theme',
          '70+ ISAs, 11 cloud decompilers, and the MCP/Assist add-ons, still non-commercial',
          'A commercial license for resale of decompiled code',
          'Mandatory cloud upload of every database',
        ],
        answer: 1,
        explain:
          'IDA Home 9.5 is the named non-commercial edition with broad ISA coverage, cloud decompilers, and the 9.5 AI add-ons.',
      },
      {
        id: 'dis-q2',
        prompt: 'What did Binary Ninja 6.0 Free gain that matters for this course?',
        choices: [
          'A built-in copy of Windows',
          'AArch64 (armv8) support and a GUI MCP server',
          'The IDA F5 decompiler',
          'WinDbg kernel debugging',
        ],
        answer: 1,
        explain:
          'Binary Ninja 6.0 Free added armv8/AArch64 and the GUI MCP server, which makes it usable for the ARM lessons.',
      },
      {
        id: 'dis-q3',
        prompt: 'Cutter 2.5.0 is built on which engine?',
        choices: ['radare2 6.2.6 directly', 'Rizin 0.9.1', 'Ghidra’s Java decompiler', 'LLVM llc'],
        answer: 1,
        explain:
          'Modern Cutter uses Rizin, a radare2 fork. Commands are similar to radare2 but not guaranteed identical.',
      },
      {
        id: 'dis-q4',
        prompt: 'In radare2, which command disassembles the current function?',
        choices: ['pdf', 'aaa', 'iz', 'iI'],
        answer: 0,
        explain: 'pdf prints the disassembly of the function at the current seek. afl lists functions; iz lists strings.',
      },
      {
        id: 'dis-q5',
        prompt: 'How should you treat a name suggested by an MCP or Assist session?',
        choices: [
          'Accept it as ground truth',
          'Confirm it against the listing, xrefs, and calling convention',
          'Write it into the original binary immediately',
          'Ignore the listing from then on',
        ],
        answer: 1,
        explain:
          'Model suggestions are drafts. The bytes, the ABI, and the xrefs decide whether a name is correct.',
      },
    ],
  },
  {
    slug: 'debugging-tools',
    title: 'Debuggers: GDB, WinDbg, LLDB, and x64dbg',
    level: 'intermediate',
    track: 'Tools',
    minutes: 40,
    summary:
      'Drive the four debuggers you will meet most often: GDB with pwndbg or GEF on Linux, WinDbg on Windows, LLDB on macOS and LLVM toolchains, and x64dbg 2026.05.27 for Windows user-mode work.',
    objectives: [
      'Start, break, step, and inspect memory in GDB, LLDB, WinDbg, and x64dbg.',
      'Explain what pwndbg and GEF add on top of GDB.',
      'Choose a debugger based on OS, architecture, and user-mode versus kernel-mode.',
      'Translate one debugging question into the right command in each tool.',
    ],
    labIds: ['x86-stepper', 'stack', 'calling-conv'],
    blocks: [
      {
        type: 'p',
        text: 'A debugger controls a process: it starts or attaches, sets breakpoints, single-steps, and reads registers and memory. The commands differ; the questions do not. This lesson maps those questions onto GDB, WinDbg, LLDB, and x64dbg so you can sit down at any of the four and get a value out of a register.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Debug processes you own or are authorized to inspect',
        text: 'Use these tools on lab binaries, your own programs, and crash dumps you are allowed to open. Debugging a production system you do not administer is unauthorized access.',
      },
      { type: 'h', text: 'Which debugger, which host' },
      {
        type: 'table',
        headers: ['Tool', 'Primary hosts', 'Strength'],
        rows: [
          ['GDB + pwndbg or GEF', 'Linux, some BSD; remote gdbserver', 'ELF user-mode, exploit labs, scripting'],
          ['WinDbg (WinDbgX / cdb / kd)', 'Windows', 'User-mode and kernel-mode, crash dumps, Microsoft symbols'],
          ['LLDB', 'macOS, Linux, some Windows', 'Mach-O and LLVM toolchains; default macOS debugger'],
          ['x64dbg 2026.05.27', 'Windows user-mode (x64dbg / x32dbg)', 'Friendly GUI, patches, tracing, plugins'],
        ],
      },
      {
        type: 'p',
        text: 'Ghidra 12.2 also ships a debugger that can talk to GDB, LLDB, WinDbg, and other connectors, and it now includes the Variables Viewer. IDA Home and IDA Pro include local debugging. Use the debugger that matches the binary’s OS first; a second debugger is for when the first cannot load symbols or cannot attach.',
      },
      { type: 'h', text: 'GDB, pwndbg, and GEF' },
      {
        type: 'p',
        text: 'Plain GDB is enough to break, step, and print. pwndbg and GEF are community extensions that redraw the screen after every stop: registers, disassembly, stack, and a telescope of pointers. Install one of them, not both at once, unless you know how to switch. Useful GDB commands: break, run, continue, next (step over), step (step into), stepi / nexti (instruction step), info registers, x/16gx $rsp, print, backtrace, and set disassembly-flavor intel.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'GDB session with Intel syntax. pwndbg/GEF will show the same state automatically.',
        code: `gdb -q ./sample
set disassembly-flavor intel
break *main
run
info registers rdi rsi rdx
x/8gx $rsp
ni
x/s $rdi
bt
quit`,
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'PIE and ASLR',
        text: 'A PIE binary loads at a different base each run. Break on a symbol (break main) or enable GDB’s pending breakpoints. If you break on a raw address from the static listing, add the live base from info proc mappings or from the vmmap command in pwndbg/GEF.',
      },
      { type: 'h', text: 'WinDbg' },
      {
        type: 'p',
        text: 'WinDbg is Microsoft’s debugger for user-mode processes, kernel debugging, and crash dumps. The modern UI is WinDbgX; cdb is the console user-mode debugger; kd and WinDbg also speak kernel debugging. Commands look different from GDB: bp sets a breakpoint, g continues, p steps over, t steps into, r shows registers, dq dumps qwords, da dumps ASCII, k shows the stack, and .reload /f refreshes symbols. Microsoft public symbols make Windows system DLLs readable; without symbols you still see addresses and exports.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'WinDbg user-mode sketch after opening a process.',
        code: `bp kernel32!CreateFileW
g
r
dq @rsp L8
da @rcx
k
p
g`,
      },
      {
        type: 'p',
        text: 'For a crash dump, open the dump, run !analyze -v, then inspect the faulting instruction and the stack. User-mode dumps from a lab crash are one of the safest dynamic artifacts: the process is already dead, and you can still read registers and memory that were captured.',
      },
      { type: 'h', text: 'LLDB' },
      {
        type: 'p',
        text: 'LLDB is the LLVM debugger and the default on macOS. Commands are regular: breakpoint set, process launch, thread step-over, thread step-in, register read, memory read, and bt. Aliases exist (b, r, n, s). On Apple Silicon you will debug arm64 Mach-O files; confirm the slice with file or lipo before you start. LLDB can also debug ELF on Linux and is a good second opinion when GDB’s ARM support is awkward.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'LLDB equivalents of the GDB session above.',
        code: `lldb ./sample
breakpoint set --name main
process launch
register read
memory read -c 8 -f x $sp
thread step-inst-over
memory read -f s $x0
bt
quit`,
      },
      { type: 'h', text: 'x64dbg' },
      {
        type: 'p',
        text: 'x64dbg is an open-source Windows user-mode debugger with a CPU view, graph, dump, and stack. The May 2026 hotfix release is tagged 2026.05.27; it fixed an r8 modification bug, a trace-reader fault, and dark-theme issues, and it continued experimental Linux debugger work. Use x64dbg for 64-bit targets and x32dbg for 32-bit targets. F2 toggles a breakpoint, F7 steps into, F8 steps over, F9 runs, and Ctrl-G goes to an address. The assembler (Space) and patch dialog make lab patches easy; keep a copy of the original file. Plugins such as ScyllaHide help with lab anti-debug exercises; use them only on samples you are allowed to run.',
      },
      {
        type: 'table',
        headers: ['Question', 'GDB', 'LLDB', 'WinDbg', 'x64dbg'],
        rows: [
          ['Break at main', 'break main', 'b main', 'bp sample!main', 'bp main or F2 on the line'],
          ['Run / continue', 'run / continue', 'run / continue', 'g', 'F9'],
          ['Step over insn', 'nexti', 'thread step-inst-over', 'p', 'F8'],
          ['Show registers', 'info registers', 'register read', 'r', 'Register pane'],
          ['Dump stack', 'x/16gx $rsp', 'memory read $sp', 'dq @rsp', 'Stack pane'],
          ['Dump C string', 'x/s $rdi', 'memory read -f s $x0', 'da @rcx', 'Follow in dump, encoding ASCII'],
        ],
      },
      { type: 'h', text: 'Symbols, calling conventions, and stepping' },
      {
        type: 'p',
        text: 'Debug symbols (DWARF, PDB) give you function names and locals. Stripped binaries still debug; you just navigate by address and by the names you recovered statically. When you stop at a call, apply the ABI from the calling-conventions lesson before you interpret registers. Step into a function only when you need its internals; step over library calls until you trust the return value. The x86-stepper and stack labs are the same skills with a smaller ISA subset.',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'One question per stop',
        text: 'Write the question before you continue: “what is the second argument to strcmp?” Then read only the registers and memory that answer it. Unfocused stepping through libc is how afternoon sessions disappear.',
      },
      {
        type: 'ol',
        items: [
          'Match the debugger to the OS and bitness of the sample.',
          'Load symbols if you have them; otherwise use static names and addresses.',
          'Break on the function that answers your question.',
          'At the stop, read argument registers using the correct ABI.',
          'Dump the buffers those registers point to.',
          'Record the observation, continue, and update the static listing.',
        ],
      },
    ],
    quiz: [
      {
        id: 'dbg-q1',
        prompt: 'What do pwndbg and GEF add to GDB?',
        choices: [
          'A Windows kernel driver',
          'A context display of registers, disassembly, and stack after each stop',
          'A replacement for the ELF format',
          'Automatic license-key generation',
        ],
        answer: 1,
        explain:
          'Both extensions improve GDB’s UI for reverse engineering and exploit development. They do not replace GDB’s core.',
      },
      {
        id: 'dbg-q2',
        prompt: 'Which WinDbg command continues execution?',
        choices: ['continue', 'g', 'F9 only', 'pdf'],
        answer: 1,
        explain: 'WinDbg uses g to go/continue. GDB and LLDB use continue; x64dbg uses F9.',
      },
      {
        id: 'dbg-q3',
        prompt: 'Why can a raw static address fail as a breakpoint in a PIE process?',
        choices: [
          'PIE binaries cannot be debugged',
          'ASLR loads the image at a different base, so the live VA is not the static VA',
          'GDB refuses hexadecimal addresses',
          'PIE removes the entry point',
        ],
        answer: 1,
        explain:
          'Break on a symbol, or add the runtime load base to the static RVA/VA before setting a raw breakpoint.',
      },
      {
        id: 'dbg-q4',
        prompt: 'x64dbg 2026.05.27 is primarily a debugger for:',
        choices: [
          'Linux kernel modules',
          'Windows user-mode processes',
          'Java .class files only',
          'UEFI firmware on ARM servers',
        ],
        answer: 1,
        explain:
          'x64dbg/x32dbg target Windows user-mode. Kernel debugging on Windows is WinDbg’s job.',
      },
      {
        id: 'dbg-q5',
        prompt: 'On macOS, which debugger is the usual default?',
        choices: ['WinDbg', 'x64dbg', 'LLDB', 'OllyDbg'],
        answer: 2,
        explain: 'LLDB is the LLVM/macOS debugger and handles Mach-O, including arm64 on Apple Silicon.',
      },
    ],
  },
  {
    slug: 'decompilation',
    title: 'Decompilation: Recovering Control Flow and Data Flow',
    level: 'intermediate',
    track: 'Techniques',
    minutes: 35,
    summary:
      'Understand what a decompiler reconstructs, how to read imperfect C, and where decompilers fail: optimized code, unrecovered types, indirect jumps, and overlapping data.',
    objectives: [
      'Describe the path from bytes to CFG to SSA-like IR to C-like output.',
      'Recover if/else, loops, and short-circuit logic from both listing and decompiler.',
      'Recognize decompiler failure modes and fall back to the disassembly.',
      'Match a short C function to its compiled form in the decompile and match-c labs.',
    ],
    labIds: ['decompile', 'match-c', 'x86-stepper'],
    blocks: [
      {
        type: 'p',
        text: 'A decompiler lifts machine code to a higher-level representation, usually C-like pseudocode. Ghidra, IDA, and Binary Ninja all ship decompilers. The output is a reconstruction, not the original source. Names, comments, and many types are gone. Your job is to use the pseudocode as a map and to correct it with the listing, the ABI, and the data the program actually touches.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Decompiled output is still someone else’s program',
        text: 'Decompile lab binaries, open-source builds, and software you may analyze. Republishing a vendor’s decompiled code or using it to clone a commercial product can violate copyright and license terms.',
      },
      { type: 'diagram', id: 'compile-pipeline' },
      { type: 'h', text: 'What the decompiler actually does' },
      {
        type: 'ol',
        items: [
          'Disassemble reachable instructions and split them into basic blocks.',
          'Build a control-flow graph (CFG) of blocks and edges.',
          'Lift instructions to an intermediate representation with explicit registers and flags.',
          'Recover variables by tracking definitions and uses (SSA or a close relative).',
          'Structure the CFG into if, while, for, and switch when the graph allows it.',
          'Infer types from pointer arithmetic, API signatures, and your annotations.',
          'Print C-like text with the names and types currently in the database.',
        ],
      },
      {
        type: 'p',
        text: 'Binary Ninja exposes the intermediate steps as LLIL, MLIL, and HLIL. Ghidra’s decompiler is built on p-code. IDA’s Hex-Rays decompiler produces ctree. You do not need to master those IRs to use the output, but you should know they exist: when the C looks wrong, the IR or the listing is the appeal court.',
      },
      { type: 'h', text: 'Control flow recovery' },
      {
        type: 'p',
        text: 'Compilers emit compares and conditional jumps. The decompiler turns those back into if and loop constructs when the CFG is reducible. Short-circuit && and || become nested ifs or combined conditions. A switch may become a jump table, a binary-search tree of compares, or a mix. If the decompiler prints a maze of gotos, look at the graph view: you may be seeing a state machine, an obfuscated dispatcher, or a switch the tool failed to recover.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'A short-circuit check: if (p != NULL && p->len > 0).',
        code: `test rdi, rdi
je   fail
mov  eax, dword [rdi+8]
test eax, eax
jle  fail
; success path`,
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'The same logic as a decompiler should print it after you type p.',
        code: `if (p != NULL && p->len > 0) {
    /* success path */
} else {
    /* fail */
}`,
      },
      { type: 'h', text: 'Data flow and types' },
      {
        type: 'p',
        text: 'Data flow asks where a value comes from and where it goes. The decompiler invents names such as uVar1 and iVar2 until you rename them. Types come from how the value is used: a value loaded with movzx from a byte is an unsigned 8-bit quantity; a value passed to strlen is a char pointer; a value used as [base+index*4] is an index into a 4-byte array. Apply the type in the decompiler, then re-read the function. Wrong types produce wrong C: signed versus unsigned compares, missed struct fields, and fake arrays.',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'Typing a pointer changes the story the decompiler tells.',
        code: `// before
if (*(int *)(param_1 + 8) > 0)
    FUN_00102000(*(long *)(param_1 + 0x10));

// after
if (ctx->len > 0)
    process_buffer(ctx->data);`,
      },
      { type: 'h', text: 'Limits of decompilers' },
      {
        type: 'table',
        headers: ['Limit', 'What you see', 'What to do'],
        rows: [
          ['Optimized arithmetic', 'lea / shift sequences, missing locals', 'Read the listing; trust the ABI for args'],
          ['Inlined functions', 'One large function with repeated patterns', 'Recognize the pattern; rename the outer function'],
          ['Indirect calls / jump tables', 'Unresolved call rax or goto *', 'Recover the table statically or dynamically'],
          ['Overlapping / packed structs', 'Wrong field widths, wild casts', 'Define a packed struct; check offsets in the listing'],
          ['SIMD and x87', 'Intrinsics or opaque temporaries', 'Read the ISA manual for those instructions'],
          ['Obfuscated CFG', 'Huge switch, opaque predicates', 'Simplify the dispatcher; consider dynamic tracing'],
          ['Wrong calling convention', 'Arguments in the wrong registers', 'Set the convention on the function and re-decompile'],
          ['Hand-written assembly', 'Odd prologues, flags used as data', 'Stay in the listing'],
        ],
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Pseudocode can lie about signedness and overflow',
        text: 'A decompiler may print a signed compare where the instruction was unsigned, or hide a 32-bit wrap that the original C relied on. When a check looks surprising, open the listing and read the jcc family: jl versus jb is the usual culprit.',
      },
      { type: 'h', text: 'A reading method' },
      {
        type: 'ol',
        items: [
          'Set the function’s calling convention and signature if the tool guessed wrong.',
          'Rename arguments from the ABI and from their first uses.',
          'Mark every call and write down what the return value is used for.',
          'Rewrite the decompiler output in your notes as clean C, without copying its temporaries.',
          'Check every branch against the listing’s jumps.',
          'If the function is a checker, test your recovered C against sample inputs in the match-c lab.',
        ],
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'Recovered checker from the serial crackme pattern. Confirm the length and the sum in the listing.',
        code: `int serial_ok(const char *s) {
    int i, sum = 0;
    if (strlen(s) != 8)
        return 0;
    for (i = 0; i < 8; i++)
        sum += (unsigned char)s[i];
    return sum == 0x2a8;
}`,
      },
      {
        type: 'p',
        text: 'The decompile lab asks you to read lifted C and answer questions about it. The match-c lab asks you to pair a C function with the compiled form that implements it. Together they train the habit this lesson cares about: the decompiler proposes, the listing disposes.',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Ghidra Emulate Function as a decompiler check',
        text: 'When a small leaf function’s decompilation is uncertain, run Ghidra 12.2’s Emulate Function with concrete inputs and compare the outputs to your recovered C. Emulation does not replace reading, but it catches off-by-one and signedness mistakes quickly.',
      },
    ],
    quiz: [
      {
        id: 'dec-q1',
        prompt: 'Decompiler output is best treated as:',
        choices: [
          'The original source code, including comments',
          'A reconstruction that must be checked against the listing',
          'A packed copy of the PE header',
          'A YARA rule',
        ],
        answer: 1,
        explain:
          'Decompilers recover a plausible high-level view. Names, types, and some control flow still need human confirmation.',
      },
      {
        id: 'dec-q2',
        prompt: 'Which jump pair is the usual signed versus unsigned trap?',
        choices: ['nop and int3', 'jl versus jb', 'call and ret', 'push and pop'],
        answer: 1,
        explain:
          'jl is signed less-than; jb is unsigned below. A decompiler that picks the wrong one changes the meaning of a bounds check.',
      },
      {
        id: 'dec-q3',
        prompt: 'What should you do when a function’s arguments look shifted in the decompiler?',
        choices: [
          'Delete the function',
          'Set the correct calling convention and re-decompile',
          'Patch the binary to use System V on Windows',
          'Ignore arguments entirely',
        ],
        answer: 1,
        explain:
          'A wrong convention maps the wrong registers to parameters. Fix the convention first.',
      },
      {
        id: 'dec-q4',
        prompt: 'An indirect `call rax` usually means:',
        choices: [
          'The decompiler is broken and the function is empty',
          'The target is computed at runtime and may need a table recovery or a dynamic trace',
          'The binary is always packed',
          'The function is written in Python',
        ],
        answer: 1,
        explain:
          'Indirect calls hide the callee until you recover the pointer source: a vtable, a jump table, or a runtime resolver.',
      },
      {
        id: 'dec-q5',
        prompt: 'Why apply a struct type to a pointer in the decompiler?',
        choices: [
          'To change the program’s runtime behavior',
          'So field accesses print as names and offsets instead of raw pointer arithmetic',
          'To strip the section table',
          'To disable ASLR',
        ],
        answer: 1,
        explain:
          'Types are annotations in the analysis database. They make the recovered C readable and catch wrong offsets.',
      },
    ],
  },
  {
    slug: 'patching',
    title: 'Patching Bytes, Jumps, and Checksums',
    level: 'intermediate',
    track: 'Techniques',
    minutes: 35,
    summary:
      'Change a lab binary’s behavior by editing bytes, inverting or nopping jumps, assembling replacement instructions, and repairing checksums that would otherwise reject the modified file.',
    objectives: [
      'Patch a conditional jump so a teaching checker takes the success path.',
      'Explain NOP sleds, inverted conditions, and assembled trampolines at a high level.',
      'Describe PE checksums, ELF notes, and code signatures that detect modification.',
      'Keep patches on copies of software you are authorized to modify.',
    ],
    labIds: ['patching', 'crackme-patch', 'hex'],
    blocks: [
      {
        type: 'p',
        text: 'Patching means changing bytes in a binary so it behaves differently. In this course the purpose is educational: force a teaching crackme down the success path, disable a lab anti-debug check in a copy, or repair a checksum after a controlled edit. The same techniques appear in malware write-ups and in game trainers; using them to bypass licensing on software you do not own is outside the course and often illegal.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Patch copies of software you may modify',
        text: 'Work on REFORGE labs, CTF binaries, and your own builds. Keep the original file. Do not patch commercial programs to skip payment, DRM, or authentication. Many licenses and laws forbid that even if the technical edit is small.',
      },
      { type: 'h', text: 'Find the decision, then change the decision' },
      {
        type: 'p',
        text: 'A typical checker compares a value and branches to success or failure. Static analysis finds the cmp/test and the jcc. Dynamic analysis confirms which path your input takes. The smallest patch changes that branch. On x86, short conditional jumps are 2 bytes (opcode + rel8); near conditional jumps are 6 bytes (0F 8x + rel32). Unconditional jmp short is EB rel8; jmp near is E9 rel32. NOP is 90. On AArch64, instructions are 4 bytes, so a patch must keep alignment: replace a b.ne with a b, or with a nop (d503201f).',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'The crackme-patch lab listing. The jne is the decision to change.',
        code: `cmp eax, 0x1337
jne fail
call print_flag
fail:
    call print_no`,
      },
      {
        type: 'table',
        headers: ['Patch', 'Effect on the listing above'],
        rows: [
          ['Change jne fail to je fail', 'Inverts the check: success when eax is not 0x1337'],
          ['Replace jne with NOPs', 'Falls through to print_flag regardless of the compare'],
          ['Change jne fail to jmp fail', 'Always fails; useful as a control experiment'],
          ['Change the immediate 0x1337', 'Accepts a different eax; still a real check'],
        ],
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'NOP the jump only when fall-through is success',
        text: 'If the success path is the taken branch, nopping the jcc makes the program fail. Read the graph: fall-through versus target. The crackme-patch lab accepts je fail or nop because both force the teaching success path for that specific listing.',
      },
      { type: 'h', text: 'Editing bytes in practice' },
      {
        type: 'p',
        text: 'Hex editors (HxD, ImHex, hexedit) change raw bytes. Disassembler patchers (Ghidra’s Patch Instruction, IDA’s Edit → Patch program, Binary Ninja’s patch, x64dbg’s assembler) assemble a mnemonic and write the encoding. Keypatch is a classic IDA/Ghidra plugin that assembles with Keystone and fills leftover bytes with NOPs. After any patch, save a new file, re-open it, and confirm the listing shows the new instruction. Then run the copy.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'x86 encodings you will recognize in a hex view. rel8/rel32 are signed displacements.',
        code: `75 xx          jne rel8
74 xx          je  rel8
EB xx          jmp rel8
90             nop
0F 85 xx xx xx xx    jne rel32
E9 xx xx xx xx       jmp rel32`,
      },
      {
        type: 'p',
        text: 'If the new instruction is shorter than the old one, pad with NOPs so the following instruction stays aligned. If it is longer, you cannot simply overwrite: you need a trampoline. A trampoline jumps to a cave (unused padding, a new section, or slack space), runs your instructions, and jumps back. Trampolines are easy to get wrong with RIP-relative operands and with instruction boundaries. Prefer the smallest patch that answers the lab question.',
      },
      { type: 'h', text: 'Keypatches and assemblers' },
      {
        type: 'p',
        text: 'A “keypatch” in community slang is an assembled patch applied at a chosen address: you type mov eax, 1 or je success and the plugin writes the bytes. Always check the encoding length and the following bytes. On x86-64, remember that some instructions have several encodings; the assembler picks one. After patching, look at the next instruction: if it decoded differently, you overwrote a partial instruction and the rest of the function is now garbage.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'AArch64 patch: force a branch. Each instruction stays 4 bytes.',
        code: `// before
cmp  w0, #0
b.ne fail
bl   print_flag

// after: always skip the fail branch
cmp  w0, #0
nop
bl   print_flag`,
      },
      { type: 'h', text: 'Checksums, hashes, and signatures' },
      {
        type: 'p',
        text: 'Some loaders and installers reject a modified file. The PE optional header has a CheckSum field; many user-mode EXEs ignore it, but drivers and some installers check it. Tools such as Microsoft’s editbin or a PE library can recompute it. ELF files may carry build IDs and GNU notes; they usually still run after a patch unless a custom loader hashes the image. Mach-O and many PE files carry code signatures: a modified signed binary fails Gatekeeper, AMFI, or Authenticode unless the signature is stripped or replaced, which itself is a security-relevant change. Android APKs are signed; a patched APK must be re-signed with a debug key for lab installs.',
      },
      {
        type: 'table',
        headers: ['Integrity mechanism', 'What a patch breaks', 'Lab response'],
        rows: [
          ['PE CheckSum', 'Optional header checksum mismatch', 'Recompute if the loader checks it'],
          ['Authenticode / code signing', 'Signature no longer matches', 'Expect the OS to warn or refuse; lab VMs may allow test signing'],
          ['Self-hash of .text', 'Runtime check fails', 'Find the check; patching it is a second edit'],
          ['APK signature', 'Package manager rejects the install', 'Re-sign with a lab key'],
          ['ELF GNU build-id', 'Usually nothing at runtime', 'Note that the file identity changed'],
        ],
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Self-checks and anti-tamper',
        text: 'Teaching crackmes rarely hash themselves. Real software sometimes does. If a patched copy crashes immediately, look for a checksum loop over .text or a signature API such as WinVerifyTrust. In a lab you may patch that check too; on someone else’s product you should stop.',
      },
      { type: 'h', text: 'A safe patching loop' },
      {
        type: 'ol',
        items: [
          'Copy the original binary and hash both copies.',
          'Find the decision with static analysis; confirm it dynamically if needed.',
          'Choose the smallest patch: invert, nop, or force the branch.',
          'Apply the patch with an assembler or a hex editor; pad to the original length.',
          'Re-disassemble the patched region and confirm the next instruction still decodes.',
          'Repair checksums only if the lab loader requires it.',
          'Run the copy in isolation and record the original hash, the new hash, and the bytes changed.',
        ],
      },
      {
        type: 'p',
        text: 'The patching lab walks a hex-level edit. The crackme-patch lab asks for the mnemonic that forces success on the jne listing. The hex lab keeps you honest about offsets: a patch at the wrong file offset is how people brick a copy. Convert RVA to file offset with the PE or ELF section map before you write a single byte.',
      },
    ],
    quiz: [
      {
        id: 'pat-q1',
        prompt: 'In the listing `cmp eax, 0x1337 / jne fail / call print_flag`, which patch forces the flag path?',
        choices: [
          'Change jne fail to jmp fail',
          'NOP the jne so execution falls through to print_flag',
          'Delete the PE header',
          'Change print_flag to print_no',
        ],
        answer: 1,
        explain:
          'Fall-through after the compare is the success call. NOPing the jne, or inverting it to je, forces that path on this listing.',
      },
      {
        id: 'pat-q2',
        prompt: 'Why pad a shorter replacement instruction with NOPs?',
        choices: [
          'NOPs encrypt the patch',
          'So the following instruction stays at the same address and still decodes',
          'The CPU cannot fetch unpadded code',
          'YARA requires NOP sleds',
        ],
        answer: 1,
        explain:
          'Instruction addresses after the patch must stay stable unless you rebuild the whole function. Padding preserves the stream.',
      },
      {
        id: 'pat-q3',
        prompt: 'What does a code signature check after you modify a signed binary?',
        choices: [
          'It updates itself automatically',
          'It fails, because the signed hash no longer matches the bytes',
          'It only checks the DOS stub',
          'It converts the file to ELF',
        ],
        answer: 1,
        explain:
          'Signatures cover the image bytes. A patch invalidates the signature until the file is re-signed or the check is bypassed in a lab.',
      },
      {
        id: 'pat-q4',
        prompt: 'On AArch64, why must a patch keep 4-byte alignment?',
        choices: [
          'AArch64 instructions are fixed at 32 bits',
          'ARM cannot execute NOP',
          'Mach-O forbids patches',
          'The link register stores file offsets',
        ],
        answer: 0,
        explain:
          'AArch64 encodings are 4 bytes. Overwriting a partial instruction desynchronizes the rest of the stream.',
      },
      {
        id: 'pat-q5',
        prompt: 'Before writing a patch byte, what offset conversion do PE files require?',
        choices: [
          'UTF-16 to UTF-8',
          'RVA or VA to file offset through the section table',
          'Big-endian to little-endian of the whole file',
          'DEX to Smali',
        ],
        answer: 1,
        explain:
          'Disassemblers show RVAs or VAs. Hex editors use file offsets. The section table converts between them.',
      },
    ],
  },
  {
    slug: 'dotnet-java',
    title: '.NET CIL and JVM Bytecode',
    level: 'intermediate',
    track: 'Bytecode',
    minutes: 40,
    summary:
      'Read managed binaries: .NET metadata and CIL with dnSpy and ILSpy concepts, JVM class files and bytecode, and jadx for Android DEX. Recover logic without treating managed code like raw x86.',
    objectives: [
      'Identify a .NET assembly and a JVM class file from their headers.',
      'Read short CIL and JVM bytecode sequences for calls, fields, and branches.',
      'Use dnSpy/ILSpy-style tools and jadx as decompilers, then confirm in IL or bytecode.',
      'Explain why obfuscators rename symbols without hiding the underlying opcodes.',
    ],
    labIds: ['strings', 'smali', 'decompile'],
    blocks: [
      {
        type: 'p',
        text: 'Managed runtimes compile source to bytecode, then JIT or interpret that bytecode. The on-disk file still contains rich metadata: type names, method names, and often a close reconstruction of the original source. Reverse engineering managed code is usually faster than native code, until an obfuscator renames everything or a packer hides the metadata. This lesson covers .NET Common Intermediate Language (CIL) and JVM bytecode, plus Android DEX as the mobile cousin of JVM class files.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Managed decompilation is still reverse engineering',
        text: 'Decompile assemblies and APKs you wrote, open-source packages, CTF challenges, and samples you are authorized to study. Recovering a commercial app’s license check to pirate it is outside this course.',
      },
      { type: 'h', text: 'Recognizing .NET assemblies' },
      {
        type: 'p',
        text: '.NET executables and DLLs are PE files with a CLR runtime header (COM descriptor, data directory 14). The CLI header points at metadata streams: #Strings, #US (user strings), #Blob, #GUID, and #~ (tables). Tables describe modules, type refs, type defs, methods, fields, params, and member refs. If the PE has a CLR header, start with a managed tool rather than a native decompiler. Native AOT and ReadyToRun images mix native code with metadata; treat those as hybrid.',
      },
      {
        type: 'table',
        headers: ['Artifact', 'How you recognize it'],
        rows: [
          ['.NET assembly', 'PE + CLR header; strings such as mscorlib or System.Runtime'],
          ['JVM .class', 'Magic CA FE BA BE, then minor/major version'],
          ['JAR / WAR', 'ZIP containing .class files and META-INF'],
          ['Android DEX', 'Magic dex\\n035 or similar; often inside an APK ZIP'],
          ['Android APK', 'ZIP with classes.dex, AndroidManifest.xml, resources'],
        ],
      },
      { type: 'diagram', id: 'android-apk' },
      { type: 'h', text: 'CIL: stack machine with metadata tokens' },
      {
        type: 'p',
        text: 'CIL is a stack-based instruction set. ldarg.0 pushes argument 0 (this, for instance methods). ldstr pushes a user string. call and callvirt take a metadata token for the target method. ret returns. Branches such as brfalse and brtrue pop a value and jump. Locals live in numbered slots accessed with ldloc and stloc. Because tokens point into metadata, a CIL listing is readable once the metadata is intact: you see System.String::Concat rather than a raw address.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'CIL for a method that returns a + b for two int32 arguments. Static method: arg0 is a.',
        code: `.method public static int32 Add(int32 a, int32 b) {
    ldarg.0
    ldarg.1
    add
    ret
}`,
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'CIL sketch of a string compare against a stored secret.',
        code: `ldarg.1
ldstr "REFORGE"
call bool [mscorlib]System.String::op_Equality(string, string)
brfalse.s FAIL
ldstr "ok"
ret
FAIL:
ldstr "no"
ret`,
      },
      { type: 'h', text: 'dnSpy and ILSpy concepts' },
      {
        type: 'p',
        text: 'ILSpy is an open-source .NET decompiler that shows C#, IL, and metadata. dnSpy is a debugger-plus-decompiler in the same family; community forks continue to maintain it. The workflow is the same in either tool: open the assembly, browse the type tree, decompile a method to C#, switch to IL when the C# looks wrong, search for user strings, and follow callers. dnSpy-style tools can set breakpoints in IL or C# and inspect locals, which is the managed equivalent of the native dynamic-analysis lesson. Edit-and-continue or save-module features rewrite the assembly; use them only on lab copies.',
      },
      {
        type: 'ul',
        items: [
          'Start with user strings: license prompts and URLs survive many obfuscators.',
          'Decompile the method that loads the interesting string.',
          'If names are a, b, c, read the IL and the call tokens; opcodes stay meaningful.',
          'Watch for .cctor static constructors: they often decrypt strings at startup.',
          'Native methods (pinvoke, DllImport) are the bridge back to the native lessons.',
        ],
      },
      { type: 'h', text: 'JVM class files and bytecode' },
      {
        type: 'p',
        text: 'A JVM class file starts with CA FE BA BE, then minor and major version (Java 21 is major 65, Java 25 is major 69). The constant pool holds UTF-8 strings, class names, method refs, and numeric constants. After the pool come access flags, this class, super class, interfaces, fields, methods, and attributes. Each method’s Code attribute holds the bytecode, max stack, max locals, and exception table. javap -c -p prints bytecode; a decompiler such as CFR, Procyon, or the Fernflower engine inside IntelliJ prints Java.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'JVM bytecode for int add(int a, int b). Locals 0 and 1 hold the args for a static method.',
        code: `iload_0
iload_1
iadd
ireturn`,
      },
      {
        type: 'table',
        headers: ['JVM opcode', 'Meaning'],
        rows: [
          ['aload_0 / iload_1', 'Push local reference or int'],
          ['ldc / ldc_w', 'Push a constant-pool item'],
          ['invokevirtual / invokestatic / invokespecial', 'Call a method'],
          ['getfield / putfield', 'Read or write an instance field'],
          ['ifeq / ifne / if_icmpge', 'Conditional branch'],
          ['goto', 'Unconditional branch'],
          ['ireturn / areturn / return', 'Return int, reference, or void'],
        ],
      },
      { type: 'h', text: 'Android DEX, Smali, and jadx' },
      {
        type: 'p',
        text: 'Android compiles Java or Kotlin to DEX, a register-based bytecode. Smali is the human-readable assembly for DEX. jadx decompiles DEX and APKs to Java-like source and can show Smali. The smali lab uses this representation: registers v0, v1, invoke-virtual, const-string, and if-eqz. Kotlin adds metadata and coroutine state machines; jadx still helps, but you will read more synthetic methods. APKs are ZIP files: unzip, inspect AndroidManifest.xml, then open classes.dex in jadx.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Smali sketch: compare a string and branch.',
        code: `const-string v0, "REFORGE"
invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
move-result v1
if-eqz v1, :fail
const-string v0, "ok"
return-object v0
:fail
const-string v0, "no"
return-object v0`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Obfuscation raises cost; it rarely removes opcodes',
        text: 'Renamers such as Dotfuscator, ProGuard, and R8 replace names with a, b, c. String encryptors hide literals until a decryptor runs. Control-flow obfuscators flatten methods into dispatchers. The opcodes and the runtime still have to do the original work. Combine static decompilation with a debugger or with Frida 17.32.3 hooks on the decryptor when strings are encrypted.',
      },
      {
        type: 'ol',
        items: [
          'Identify the runtime: CLR, JVM, or DEX.',
          'Extract strings and metadata names before reading bytecode.',
          'Decompile the method that uses the interesting string.',
          'Confirm branches and calls in IL, JVM bytecode, or Smali.',
          'If names are obfuscated, follow calls and constants rather than identifiers.',
          'Drop to native tools when you hit pinvoke, JNI, or a packed loader.',
        ],
      },
    ],
    quiz: [
      {
        id: 'mj-q1',
        prompt: 'How do you recognize a .NET assembly among PE files?',
        choices: [
          'It always starts with CA FE BA BE',
          'It has a CLR runtime header (COM descriptor)',
          'It has no MZ signature',
          'It can only be a .dll, never an .exe',
        ],
        answer: 1,
        explain:
          '.NET images are PE files. Data directory 14 points at the CLI header that marks a managed assembly.',
      },
      {
        id: 'mj-q2',
        prompt: 'What does CIL `ldarg.0` do in an instance method?',
        choices: [
          'Loads the integer 0',
          'Pushes argument 0, which is `this`',
          'Calls the entry point',
          'Clears the stack',
        ],
        answer: 1,
        explain: 'Instance methods receive this as argument 0. ldarg.0 pushes that reference.',
      },
      {
        id: 'mj-q3',
        prompt: 'JVM class files begin with which magic?',
        choices: ['MZ', '7F 45 4C 46', 'CA FE BA BE', 'dex\\n035'],
        answer: 2,
        explain:
          'CA FE BA BE is the class-file magic. Fat Mach-O files share those four bytes, so check the following version fields.',
      },
      {
        id: 'mj-q4',
        prompt: 'jadx is primarily used to:',
        choices: [
          'Debug Windows kernels',
          'Decompile Android DEX/APK files to Java-like source',
          'Assemble AArch64',
          'Compute PE checksums',
        ],
        answer: 1,
        explain: 'jadx is a DEX/APK decompiler. It can also show Smali for confirmation.',
      },
      {
        id: 'mj-q5',
        prompt: 'After a renamer obfuscator, what usually remains useful?',
        choices: [
          'Original local variable names',
          'Opcodes, call structure, and often user strings or decryptor logic',
          'The original PDB path only',
          'Nothing; the file becomes native x86',
        ],
        answer: 1,
        explain:
          'Renamers hide identifiers. The bytecode still implements the same calls and branches, and strings may survive or be decrypted at runtime.',
      },
    ],
  },
  {
    slug: 'python-bytecode',
    title: 'Python Bytecode, PYC Files, and Frozen Modules',
    level: 'intermediate',
    track: 'Bytecode',
    minutes: 35,
    summary:
      'Open CPython .pyc files, read the header and marshalled code objects, disassemble with the dis module, and recognize frozen modules embedded in a Python runtime.',
    objectives: [
      'Parse a .pyc header: magic, flags, and timestamp or hash.',
      'Explain marshal as the serializer for code objects, and why it is version-specific.',
      'Disassemble a function with dis and relate opcodes to the original Python.',
      'Describe frozen modules and where they appear in embedded CPython.',
    ],
    labIds: ['hex', 'strings', 'endian'],
    blocks: [
      {
        type: 'p',
        text: 'CPython compiles source to bytecode stored in code objects. Importing a module writes a .pyc cache so the next import can skip compilation. Frozen modules go further: the marshalled bytecode is compiled into the interpreter or into a frozen application. Reverse engineering Python is usually easy when you have .py source, still tractable when you have .pyc, and harder when the bytecode is obfuscated or packed inside a native loader. This lesson stays on official CPython formats as of the 3.12–3.14 line still common in late 2026.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Bytecode is still the program',
        text: 'Disassemble .pyc files and frozen modules from software you may study. Decompiling a commercial Python application to steal proprietary logic can violate its license even when the technical steps are simple.',
      },
      { type: 'h', text: 'From source to code object' },
      {
        type: 'p',
        text: 'CPython’s compiler produces a code object with co_code (bytecode), co_consts, co_names, co_varnames, co_filename, co_firstlineno, and related fields. Nested functions and lambdas are themselves code objects stored in co_consts. The eval loop interprets co_code. Since Python 3.11 the interpreter is a specializing adaptive interpreter: some opcodes rewrite themselves at runtime (for example LOAD_ATTR becoming a specialized form). Disassembly of a live function can therefore differ from the on-disk .pyc, which stores the unspecialized bytecode.',
      },
      {
        type: 'code',
        lang: 'python',
        caption: 'Compile a function and inspect its code object.',
        code: `import dis

def greet(name):
    return "hello " + name

print(greet.__code__.co_varnames)
print(greet.__code__.co_consts)
dis.dis(greet)`,
      },
      { type: 'h', text: 'The .pyc header' },
      {
        type: 'p',
        text: 'A .pyc file starts with a 16-byte header in CPython 3.7 and later: a 4-byte magic, a 4-byte flags field, and 8 bytes that are either a timestamp plus source size or a SipHash of the source, depending on flags. Magic identifies the bytecode version and must match the interpreter that will load it. The rest of the file is a marshalled code object. PEP 552 introduced hash-based pycs: if the lowest bit of flags is set, the file is hash-based; bit 1 means the hash is checked. Timestamp pycs store the source mtime and size so import can decide whether to recompile.',
      },
      {
        type: 'table',
        headers: ['Offset', 'Size', 'Field'],
        rows: [
          ['0', '4', 'Magic (version-specific, little-endian)'],
          ['4', '4', 'Flags (PEP 552)'],
          ['8', '4', 'Timestamp or hash low half'],
          ['12', '4', 'Source size or hash high half'],
          ['16', 'rest', 'Marshalled code object'],
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Hex view of a .pyc header. Magic values change with each CPython release.',
        code: `00000000  a7 0d 0d 0a  00 00 00 00  61 62 63 64  10 00 00 00
          magic        flags=0      timestamp     source size
00000010  e3 ...                     marshal payload (TYPE_CODE)`,
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Magic is version-locked',
        text: 'A .pyc from Python 3.12 will not load in 3.13. When you reverse a frozen app, recover the interpreter version first: look at the embedded python3x.dll / libpython, or at the magic of extracted pycs. Decompilers such as pycdc, decompyle3, and pylingual only support specific versions.',
      },
      { type: 'h', text: 'marshal' },
      {
        type: 'p',
        text: 'marshal is CPython’s internal serializer for code objects and the simple types they contain. It is not a stable interchange format and it is not safe to unmarshal untrusted data in a privileged process: a malicious marshal stream has historically been a crash and, in some versions, a worse bug. For analysis, read marshal with the matching interpreter: marshal.loads(open("mod.pyc","rb").read()[16:]) yields the code object. The first payload byte is a type code; TYPE_CODE is 0xE3 in recent versions, sometimes with a FLAG_REF bit.',
      },
      {
        type: 'code',
        lang: 'python',
        caption: 'Load a timestamp-based pyc and disassemble it with the matching CPython.',
        code: `import marshal, dis, pathlib

data = pathlib.Path("mod.pyc").read_bytes()
magic, flags = data[0:4], int.from_bytes(data[4:8], "little")
code = marshal.loads(data[16:])
print(hex(int.from_bytes(magic, "little")), flags, code.co_filename)
dis.dis(code)`,
      },
      { type: 'h', text: 'Reading dis output' },
      {
        type: 'p',
        text: 'dis.dis prints offset, opcode name, argument, and resolved names or constants. LOAD_CONST pushes co_consts[i]. LOAD_FAST / STORE_FAST access locals. LOAD_GLOBAL looks up co_names. CALL invokes a callable. RETURN_VALUE returns the top of stack. COMPARE_OP and POP_JUMP_IF_FALSE implement conditions. Since 3.11, CALL replaced the older CALL_FUNCTION family, and many opcodes take a cache suffix in live code. When you read a .pyc, expect the unspecialized names.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Possible disassembly of greet. Exact opcodes vary by CPython version.',
        code: `  2           LOAD_CONST               1 ('hello ')
              LOAD_FAST                0 (name)
              BINARY_OP                0 (+)
              RETURN_VALUE`,
      },
      {
        type: 'ul',
        items: [
          'co_consts often holds nested code objects, docstrings, and literal tuples.',
          'co_names holds global and attribute names as strings.',
          'co_varnames holds argument and local names; they survive unless an obfuscator stripped them.',
          'Line-number tables map bytecode offsets back to source lines when present.',
          'Optimized -O removes asserts; -OO also strips docstrings.',
        ],
      },
      { type: 'h', text: 'Frozen modules' },
      {
        type: 'p',
        text: 'CPython can freeze modules: Tools/freeze and the official frozen modules embed marshalled bytecode as C arrays such as _Py_M__hello. The interpreter looks up frozen modules before searching the filesystem. PyInstaller, cx_Freeze, and similar packagers ship a native stub plus an archive of pycs or frozen modules. To reverse those, extract the archive (PyInstaller has a known cookie and TOC), recover .pyc files, fix headers if the packager stripped them, and decompile with a version-matched tool. Strings in the native stub often reveal the packager and the Python version.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Triage steps for a frozen or packed Python program.',
        code: `file app                 # PE/ELF/Mach-O stub
strings app | grep -i python
# look for PyInstaller, python3.12, libpython
# extract archive -> .pyc files
# read magic -> choose interpreter
# marshal.loads + dis, then a version-matched decompiler`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Prefer the matching interpreter over a generic decompiler',
        text: 'If you can run the same CPython version in a lab, import the module or marshal-load the pyc and use dis, inspect, and your own test calls. Decompilers are convenient, but they lag new bytecode. The hex, strings, and endian labs cover the header parsing this lesson starts with: magic is little-endian, and printable names live in the marshal payload.',
      },
      {
        type: 'ol',
        items: [
          'Identify the CPython version from magic or from the runtime library.',
          'Parse the 16-byte header and note timestamp versus hash flags.',
          'Unmarshal the code object with that interpreter.',
          'Disassemble and read co_consts / co_names / co_varnames.',
          'Decompile if a tool supports that version; otherwise reconstruct by hand.',
          'For frozen apps, extract the archive before you treat the stub as the program.',
        ],
      },
    ],
    quiz: [
      {
        id: 'py-q1',
        prompt: 'How large is the CPython 3.7+ .pyc header?',
        choices: ['4 bytes', '8 bytes', '16 bytes', '64 bytes'],
        answer: 2,
        explain: 'Magic (4) + flags (4) + timestamp/hash and size/hash (8) = 16 bytes, then the marshal payload.',
      },
      {
        id: 'py-q2',
        prompt: 'What does the .pyc magic identify?',
        choices: [
          'The operating system only',
          'The bytecode version that must match the interpreter',
          'The author’s name',
          'The PE Machine field',
        ],
        answer: 1,
        explain: 'Each CPython release has its own magic. A mismatched magic means the bytecode will not load.',
      },
      {
        id: 'py-q3',
        prompt: 'Why unmarshal a .pyc with the matching CPython?',
        choices: [
          'marshal is a stable cross-version format',
          'marshal and bytecode are interpreter-version specific',
          'Python cannot read its own pyc files',
          'marshal only works on Windows',
        ],
        answer: 1,
        explain:
          'marshal is an internal format. Using the matching interpreter is the reliable way to recover the code object.',
      },
      {
        id: 'py-q4',
        prompt: 'Where do nested functions usually appear in a code object?',
        choices: ['co_names only', 'co_consts as nested code objects', 'The PE export table', 'co_lnotab exclusively'],
        answer: 1,
        explain: 'Nested functions and lambdas compile to code objects stored in co_consts.',
      },
      {
        id: 'py-q5',
        prompt: 'What is a frozen module?',
        choices: [
          'A .py file marked read-only on disk',
          'Marshalled bytecode embedded in the interpreter or a frozen application',
          'A YARA rule for Python',
          'A JIT dump of x86-64 code',
        ],
        answer: 1,
        explain:
          'Frozen modules ship bytecode inside the runtime or packager stub so import can load it without a separate .py/.pyc on disk.',
      },
    ],
  },
]
