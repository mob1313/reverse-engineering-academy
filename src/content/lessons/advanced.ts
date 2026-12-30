import type { Lesson } from '../../types'

export const advancedLessons: Lesson[] = [
  {
    slug: 'riscv',
    title: 'RISC-V for Reverse Engineers',
    level: 'advanced',
    track: 'Architectures',
    minutes: 40,
    summary:
      'Read RV32 and RV64 listings with confidence: the integer register file, the standard ABI names, load/store structure, branches, and the compressed 16-bit encodings that dominate real firmware and Linux binaries.',
    objectives: [
      'Map RISC-V architectural registers to ABI names and calling-convention roles',
      'Decode common RV32I/RV64I instructions, including auipc/jalr address materialization',
      'Recognize compressed (RVC) encodings and recover the equivalent 32-bit operations',
      'Identify RISC-V ELF objects and set the correct architecture in Ghidra, IDA, and Binary Ninja',
    ],
    labIds: ['elf-parser', 'endian', 'hex', 'strings'],
    blocks: [
      {
        type: 'p',
        text: 'RISC-V is an open ISA used in microcontrollers, Linux SBCs, and an increasing share of IoT firmware. For reverse engineering it behaves like a clean RISC machine: fixed-width base instructions, a load/store memory model, and a well-documented ABI. The wrinkle is the C (compressed) extension, which mixes 16-bit and 32-bit instructions in the same stream. If your disassembler is set to the wrong XLEN or misses the C bit in ELF flags, the listing becomes garbage within a few bytes.',
      },
      {
        type: 'h',
        text: 'XLEN, privilege, and what you actually see',
      },
      {
        type: 'p',
        text: 'XLEN is the integer register width: 32 on RV32, 64 on RV64. User-mode code you reverse is almost always RV32GC or RV64GC (I, M, A, F, D, C). Machine-mode firmware also uses CSRs (control and status registers) accessed with csrrw/csrrs; those show up in boot ROM and RTOS context-switch paths. Treat CSRs as named hardware registers, not as ordinary memory.',
      },
      {
        type: 'table',
        headers: ['ABI name', 'Register', 'Role'],
        rows: [
          ['zero', 'x0', 'Hard-wired zero; writes are discarded'],
          ['ra', 'x1', 'Return address'],
          ['sp', 'x2', 'Stack pointer (16-byte aligned at calls)'],
          ['gp', 'x3', 'Global pointer (optional, linker relaxation)'],
          ['tp', 'x4', 'Thread pointer'],
          ['t0–t2', 'x5–x7', 'Temporaries, caller-saved'],
          ['s0 / fp', 'x8', 'Saved register or frame pointer'],
          ['s1', 'x9', 'Callee-saved'],
          ['a0–a1', 'x10–x11', 'Arguments and return values'],
          ['a2–a7', 'x12–x17', 'Further arguments'],
          ['s2–s11', 'x18–x27', 'Callee-saved'],
          ['t3–t6', 'x28–x31', 'Temporaries, caller-saved'],
        ],
      },
      {
        type: 'h',
        text: 'Instruction shape and immediates',
      },
      {
        type: 'p',
        text: 'Base instructions are 32 bits and little-endian in memory on nearly every shipping target. Arithmetic is three-register (add rd, rs1, rs2) or register-immediate (addi rd, rs1, imm). Loads and stores use a base plus a 12-bit signed offset: lw a0, 8(sp). There is no flags register. Branches compare two registers directly: beq, bne, blt, bge, bltu, bgeu. Conditional branches have a 13-bit signed PC-relative offset (always even).',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'Typical RV64 function prologue and a call through the GOT',
        code: `addi  sp, sp, -32
sd    ra, 24(sp)
sd    s0, 16(sp)
addi  s0, sp, 32
auipc a0, %pcrel_hi(msg)     # high 20 bits of PC-relative address
addi  a0, a0, %pcrel_lo(msg)
jal   ra, puts               # ra = PC+4; jump
ld    ra, 24(sp)
ld    s0, 16(sp)
addi  sp, sp, 32
ret                          # jalr x0, 0(ra)`,
      },
      {
        type: 'p',
        text: 'auipc writes PC + (imm20 << 12) into a register. Compilers pair it with addi, jalr, or load/store to form PC-relative addresses. When you see auipc followed within a few instructions by addi or ld using the same destination, treat the pair as one address materialization. Ghidra 12.2.1 and IDA 9.5 both recover these pairs; if they do not, the binary may have been assembled with unusual relaxation or you loaded it at the wrong base.',
      },
      {
        type: 'h',
        text: 'Compressed instructions',
      },
      {
        type: 'p',
        text: 'With the C extension, any instruction whose lowest two bits are not 0b11 is 16 bits. The remaining encodings are 32-bit (or longer, rarely). Compressed forms reuse a subset of registers: many C instructions can only name x8–x15. That is why leaf functions often keep locals in s0/s1 and a0–a5. c.addi, c.lwsp, c.swsp, c.jr, c.jalr, c.beqz, and c.li are the ones you will see constantly.',
      },
      {
        type: 'table',
        headers: ['Compressed', 'Expands to', 'Notes'],
        rows: [
          ['c.li rd, imm', 'addi rd, zero, imm', 'Load small immediate'],
          ['c.mv rd, rs', 'add rd, zero, rs', 'Register copy'],
          ['c.addi rd, imm', 'addi rd, rd, imm', 'imm ≠ 0'],
          ['c.lwsp rd, off(sp)', 'lw rd, off(sp)', 'Stack reload'],
          ['c.swsp rs, off(sp)', 'sw rs, off(sp)', 'Stack spill'],
          ['c.jr rs', 'jalr zero, 0(rs)', 'Indirect jump; ret is c.jr ra'],
          ['c.jalr rs', 'jalr ra, 0(rs)', 'Indirect call'],
          ['c.beqz rs, off', 'beq rs, zero, off', 'rs in x8–x15'],
          ['c.j off', 'jal zero, off', 'Unconditional jump'],
        ],
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'Same leaf as mixed C and 32-bit encodings',
        code: `c.addi  sp, -16
c.swsp  ra, 12(sp)
c.lw    a0, 0(a0)
c.jal   decode          # RV32 C; on RV64 this slot is c.addiw
c.lwsp  ra, 12(sp)
c.addi  sp, 16
c.jr    ra`,
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Alignment and the C extension',
        text: 'A 32-bit instruction may start at any 2-byte aligned address when C is enabled. If you force the disassembler to 4-byte alignment, every subsequent decode after the first compressed instruction is wrong. Confirm C support from ELF e_flags (EF_RISCV_RVC = 0x1) or from the mapping symbols $x / $d and the presence of 16-bit encodings.',
      },
      {
        type: 'h',
        text: 'ELF identification and tooling',
      },
      {
        type: 'p',
        text: 'RISC-V ELF uses e_machine = 243 (EM_RISCV). EI_CLASS distinguishes 32 from 64. The teaching ELF parser in this academy already labels machine 243 as RISC-V; use that lab to confirm class, endianness, and entry before you open the file in a decompiler. Load with the matching language: RISCV:LE:32:default or RISCV:LE:64:default in Ghidra 12.2.1. IDA 9.5 and Binary Ninja 6.0 both ship RISC-V lifters; still verify the first function prologue against the raw bytes.',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Quick architecture confirmation',
        code: `readelf -h firmware.elf | grep -E 'Class|Machine|Flags|Entry'
# Machine: RISC-V
# Flags: 0x1  (RVC)  or  0x5 (RVC | RVE) ...
objdump -d -M no-aliases firmware.elf | head
# no-aliases prints addi x2, x2, -16 instead of addi sp, sp, -16`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'ABI aliases versus raw names',
        text: 'Listings that print x10 instead of a0 are harder to follow but easier to match against the spec. Toggle aliases once you trust the decode. Capstone 5.0.x can emit either form; when you write a script, prefer numeric x-registers in comparisons and ABI names in comments.',
      },
      {
        type: 'h',
        text: 'Calling convention in practice',
      },
      {
        type: 'ul',
        items: [
          'Integer and pointer arguments travel in a0–a7; further arguments go on the stack.',
          'A 128-bit return on RV64 uses a0 and a1. Floating-point arguments use fa0–fa7 when the D/F ABI is in force (lp64d).',
          'The stack pointer must be 16-byte aligned at a call boundary. A prologue that subtracts 12 is a red flag for hand-written or broken code.',
          'Leaf functions may omit the frame pointer and keep ra in a caller-saved temporary only if they make no calls; otherwise they spill ra.',
          'Position-independent Linux binaries still use auipc pairs; the GOT is reached the same way as a local symbol, with a load after the pair.',
        ],
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Practice path',
        text: 'Compile a tiny C file with riscv64-linux-gnu-gcc -O0 -g and again with -Os, which enables compressed instructions more aggressively. Diff the two listings. Then open a stripped copy in Ghidra and recover function names from strings and call structure. Finish with the ELF parser lab so e_machine, EI_CLASS, and entry are automatic checks.',
      },
    ],
    quiz: [
      {
        id: 'riscv-q1',
        prompt: 'Which register holds the return address in the RISC-V ABI?',
        choices: ['x0 (zero)', 'x1 (ra)', 'x2 (sp)', 'x8 (s0/fp)'],
        answer: 1,
        explain: 'ra is x1. ret is the pseudo-instruction jalr x0, 0(ra). x0 is hard-wired zero, sp is x2, and s0/fp is x8.',
      },
      {
        id: 'riscv-q2',
        prompt: 'How do you know a RISC-V instruction is 16-bit compressed?',
        choices: [
          'The opcode field equals 0x7F',
          'The lowest two bits of the first halfword are not 0b11',
          'The instruction is always at a 4-byte aligned address',
          'The funct3 field is zero',
        ],
        answer: 1,
        explain: 'When the C extension is present, encodings with bits [1:0] != 0b11 are 16-bit. 32-bit instructions have bits [1:0] = 0b11.',
      },
      {
        id: 'riscv-q3',
        prompt: 'What does the pair auipc a0, imm / addi a0, a0, imm typically compute?',
        choices: [
          'A system call number',
          'A PC-relative address',
          'A stack canary',
          'The global pointer from the CSR file',
        ],
        answer: 1,
        explain: 'auipc adds a 20-bit immediate shifted left by 12 to the PC. A following addi or load completes a PC-relative address.',
      },
      {
        id: 'riscv-q4',
        prompt: 'Which ELF e_machine value identifies RISC-V?',
        choices: ['62', '183', '243', '3'],
        answer: 2,
        explain: 'EM_RISCV is 243. 62 is x86-64, 183 is AArch64, and 3 is i386.',
      },
      {
        id: 'riscv-q5',
        prompt: 'c.jr ra is equivalent to which base instruction?',
        choices: ['jal ra, 0', 'jalr zero, 0(ra)', 'jalr ra, 0(zero)', 'beq ra, zero, 0'],
        answer: 1,
        explain: 'c.jr rs expands to jalr zero, 0(rs). With rs = ra that is the canonical return.',
      },
    ],
  },
  {
    slug: 'anti-analysis',
    title: 'Anti-Analysis Techniques and Analyst Response',
    level: 'advanced',
    track: 'Analysis',
    minutes: 45,
    summary:
      'Recognize anti-debug, anti-VM, timing, and TLS-callback checks in lab samples, then apply a structured analyst response: isolate, observe, neutralize checks in the copy you control, and keep notes that survive a restart.',
    objectives: [
      'Identify common Windows and Linux debugger and VM checks from imports, PEB fields, and control flow',
      'Explain why TLS callbacks run before the nominal entry point and how to set a breakpoint there',
      'Use timing and exception behavior as evidence without treating any single check as proof of malice',
      'Apply a lab-safe response: snapshot, hide or patch checks in the analysis copy, and record every change',
    ],
    labIds: ['pe-parser', 'strings', 'patching', 'x86-stepper'],
    blocks: [
      {
        type: 'p',
        text: 'Anti-analysis is any behavior whose purpose is to make inspection harder: detecting a debugger, detecting a hypervisor, measuring time, or running code before main. Commercial protectors and malware families both use these checks. Your job as an analyst is to recognize them, understand what they measure, and decide whether to hide the analysis environment, patch the check in a working copy, or switch to a different observation method such as emulation or a hypervisor trace.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Scope of this lesson',
        text: 'Study these patterns on samples you are authorized to analyze, in an isolated lab. The techniques below are described so you can recognize and respond to them. Do not add anti-analysis to software you distribute to evade defenders, and do not run unknown samples on a machine that holds real credentials or production data.',
      },
      {
        type: 'h',
        text: 'Debugger checks you will actually meet',
      },
      {
        type: 'table',
        headers: ['Check', 'Where it lives', 'What the analyst sees'],
        rows: [
          ['IsDebuggerPresent', 'kernel32 import', 'Reads PEB.BeingDebugged'],
          ['CheckRemoteDebuggerPresent', 'kernel32 import', 'Queries the debug port of a process'],
          ['NtQueryInformationProcess', 'ntdll', 'ProcessDebugPort (7), ProcessDebugObjectHandle (30), ProcessDebugFlags (31)'],
          ['PEB.BeingDebugged', 'fs:[0x30]+2 on x86; gs:[0x60]+2 on x64', 'Byte load, often inlined'],
          ['NtGlobalFlag', 'PEB+0x68 on x86; PEB+0xBC on x64', 'Heap debug flags 0x70 when created under a debugger'],
          ['Heap flags / ForceFlags', 'Process heap header', 'Values that change when the debug heap is active'],
          ['Hardware breakpoints', 'GetThreadContext / CONTEXT.Dr0–Dr3', 'Non-zero debug registers'],
          ['INT 3 scan', 'Walk of .text looking for 0xCC', 'Detects software breakpoints'],
          ['CloseHandle(invalid)', 'kernel32', 'Raises EXCEPTION_INVALID_HANDLE only under a debugger'],
          ['OutputDebugString', 'kernel32', 'Error-path differences when a debugger is attached'],
        ],
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'Inlined PEB.BeingDebugged check on x64 Windows',
        code: `mov   rax, gs:[0x60]        ; PEB
movzx eax, byte [rax+2]     ; BeingDebugged
test  eax, eax
jnz   debugger_path
; continue normal path`,
      },
      {
        type: 'p',
        text: 'Linux samples more often read /proc/self/status for TracerPid, call ptrace(PTRACE_TRACEME) and treat a failure as “already traced”, or compare parent process names. Android native libraries do the same against /proc and also inspect ro.debuggable and TracerPid. None of these checks are secret; they are cheap environmental measurements.',
      },
      {
        type: 'h',
        text: 'TLS callbacks',
      },
      {
        type: 'p',
        text: 'On Windows PE files, the TLS directory can list callback functions that the loader invokes before the entry point. Packers and protectors use those callbacks to decrypt, to check for a debugger, or to tamper with the image before you reach AddressOfEntryPoint. If you only break on the entry point, the interesting work has already happened.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Finding TLS callbacks during static triage',
        code: `PE optional header -> DataDirectory[9]  IMAGE_DIRECTORY_ENTRY_TLS
IMAGE_TLS_DIRECTORY.AddressOfCallBacks  -> VA of a NULL-terminated array of function pointers

In x64dbg: Options -> Events -> break on TLS callbacks
In WinDbg:  sxe ld; then inspect the TLS directory after the image maps
In a PE parser: confirm the TLS directory RVA is non-zero before you trust the entry point`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Break before entry',
        text: 'Configure the debugger to stop on TLS callbacks and on module load. Dump the callback list from the mapped image, set breakpoints on each callback, and only then allow the process to continue toward the entry point. Record the original bytes of any callback you patch.',
      },
      {
        type: 'h',
        text: 'Timing and exception checks',
      },
      {
        type: 'p',
        text: 'rdtsc, QueryPerformanceCounter, and clock_gettime measure whether a short region took “too long”, which happens when a human or a single-stepping debugger sits on the path. Exception-based checks install a vectored handler, execute a privileged or trapping instruction, and see whether the handler runs. Single-stepping changes both the timing and the exception path, so these checks fire even when PEB.BeingDebugged has been cleared.',
      },
      {
        type: 'ul',
        items: [
          'Treat a timing check as a hint that the sample cares about observation, then switch to a breakpoint past the check or to a hypervisor trace.',
          'Do not “fix” timing by patching rdtsc to return a constant until you have confirmed the rest of the function still needs a realistic clock.',
          'For exception checks, let the handler run once under the debugger and note the expected path; then decide whether to patch the trap or the comparison.',
        ],
      },
      {
        type: 'h',
        text: 'Anti-VM measurements',
      },
      {
        type: 'table',
        headers: ['Signal', 'Typical probe', 'Lab response'],
        rows: [
          ['Hypervisor present bit', 'CPUID leaf 1, ECX bit 31', 'Hide the bit in the hypervisor, or accept the sample will take the VM path'],
          ['Hypervisor vendor', 'CPUID leaf 0x40000000', 'Same as above; also check what the sample does on the VM path'],
          ['MAC OUI', '00:0C:29, 00:50:56 VMware; 08:00:27 VirtualBox', 'Use a locally administered MAC that matches the claimed hardware'],
          ['Disk and BIOS strings', 'WMI, registry, firmware tables', 'Match the strings of a real machine profile you own'],
          ['Tools processes', 'vmtoolsd, VBoxService, qemu-ga', 'Stop guest tools if the sample only checks process names'],
          ['Sleep skipping', 'Sleep(large) then timing', 'Do not skip sleeps blindly; some samples use sleep as a delay, not a check'],
          ['Human artifacts', 'Recent files, mouse movement, screen size', 'Give the guest a plausible desktop if the sample looks for one'],
        ],
      },
      {
        type: 'h',
        text: 'Analyst response loop',
      },
      {
        type: 'ol',
        items: [
          'Snapshot a clean isolated VM. Disable shared folders and clipboard if the sample is untrusted.',
          'Static triage first: imports, TLS directory, strings such as “SbieDll”, “VBox”, “wireshark”, and high-entropy sections.',
          'Run once with no debugger and record behavior. Then attach a debugger with hiding tools only if the sample refuses to run.',
          'When a check is found, decide: hide the environment, patch the check in the working copy, or emulate the region.',
          'Patch the smallest unit that restores the analysis path. Keep a table of address, original bytes, new bytes, and reason.',
          'Re-run from the snapshot after each change so you know which patch produced which behavior.',
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Patch log format that survives a long session',
        code: `sample  sha256:3f1c...
vm      win10-lab-snap-04
patch   0x140001A20  75 0C        ->  90 90     ; jnz debugger_path -> nop nop
reason  PEB.BeingDebugged branch; TLS callback already ran
result  process continues to unpack stub at 0x140012000`,
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Hiding is not invisibility',
        text: 'ScyllaHide, TitanHide, and hypervisor stealth plugins reduce common checks. They also change the environment. A sample that behaves differently under a hiding plugin is telling you something. Compare hidden and unhidden runs, and prefer a hardware or hypervisor trace when the sample is actively hostile to user-mode debuggers.',
      },
      {
        type: 'p',
        text: 'The patching lab and the x86 stepper are the right place to practice the mechanical part: identify a conditional branch that implements a check, invert or NOP it, and confirm the success path. The PE parser lab is where you confirm whether a TLS directory exists before you trust the entry point.',
      },
    ],
    quiz: [
      {
        id: 'anti-q1',
        prompt: 'On x64 Windows, which location holds PEB.BeingDebugged?',
        choices: ['gs:[0x60]+2', 'fs:[0x30]+2', 'gs:[0x30]+0x68', 'cs:[0x60]+2'],
        answer: 0,
        explain: 'x64 Windows exposes the PEB through gs:[0x60]. BeingDebugged is the byte at offset 2. The fs:[0x30] form is the x86 layout.',
      },
      {
        id: 'anti-q2',
        prompt: 'Why should a debugger stop on TLS callbacks?',
        choices: [
          'TLS callbacks always contain the original entry point',
          'The loader runs TLS callbacks before the nominal entry point',
          'TLS callbacks disable ASLR',
          'TLS is required for YARA scanning',
        ],
        answer: 1,
        explain: 'Windows invokes TLS callbacks after the image is mapped and before AddressOfEntryPoint. Checks and unpacking often live there.',
      },
      {
        id: 'anti-q3',
        prompt: 'A sample calls NtQueryInformationProcess with ProcessDebugPort. What is it measuring?',
        choices: [
          'Whether the file is signed',
          'Whether a debugger is attached to the process',
          'The PE image base after ASLR',
          'The size of the TLS directory',
        ],
        answer: 1,
        explain: 'ProcessDebugPort (class 7) returns a non-zero port when a debugger is attached. ProcessDebugObjectHandle and ProcessDebugFlags are related checks.',
      },
      {
        id: 'anti-q4',
        prompt: 'What is the sound first response when a lab sample exits immediately under a debugger?',
        choices: [
          'Run it on the host operating system to see the real behavior',
          'Revert to a snapshot, triage statically, then decide whether to hide or patch checks in the analysis copy',
          'Upload the sample to a public paste site for community help',
          'Disable all logging so the sample cannot detect analysis',
        ],
        answer: 1,
        explain: 'Stay in the isolated lab, keep snapshots, and treat the early exit as a lead. Host execution and public sharing both create unnecessary risk.',
      },
      {
        id: 'anti-q5',
        prompt: 'CPUID leaf 1 with ECX bit 31 set indicates what?',
        choices: [
          'The CPU supports AVX-512',
          'A hypervisor has advertised its presence',
          'The process is running under WOW64',
          'The PE file has a TLS directory',
        ],
        answer: 1,
        explain: 'ECX bit 31 of CPUID leaf 1 is the hypervisor-present bit. Leaf 0x40000000 then returns the hypervisor vendor string.',
      },
    ],
  },
  {
    slug: 'packers',
    title: 'Packers, Entropy, and Unpacking Methodology',
    level: 'advanced',
    track: 'Analysis',
    minutes: 45,
    summary:
      'Identify UPX and custom packers, read entropy as a hint rather than a verdict, and follow a repeatable unpacking workflow: find the stub, reach the original entry point, dump the image, and rebuild imports for analysis.',
    objectives: [
      'Recognize UPX section names, stub shape, and the limits of automatic decompression',
      'Compute and interpret Shannon entropy for sections and overlays',
      'Walk a custom packer from stub to original entry point in a debugger',
      'Dump a reconstructed image and rebuild a usable import table for static analysis',
    ],
    labIds: ['pe-parser', 'hex', 'strings', 'yara'],
    blocks: [
      {
        type: 'p',
        text: 'A packer compresses or encrypts the original program and prepends a stub that restores it at runtime. Software vendors use packers to shrink downloads and to raise the cost of casual copying. Malware authors use the same idea to hide strings and imports from static scanners. Analysts unpack so that the recovered image can be disassembled, decompiled, and scanned. The recovered file is an analysis artifact; treat it with the same lab hygiene as the original sample.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Unpack for analysis you are authorized to perform',
        text: 'Unpack binaries you own, CTF challenges, or samples you are authorized to investigate. Do not use unpacking notes as a recipe for hiding new malicious payloads. Redistributing unpacked commercial software can violate license terms even when the analysis itself is lawful.',
      },
      {
        type: 'h',
        text: 'What a packed PE usually looks like',
      },
      {
        type: 'ul',
        items: [
          'Few imports: often LoadLibrary, GetProcAddress, VirtualAlloc, VirtualProtect, and maybe a handful of others.',
          'Section names that belong to the packer: UPX0, UPX1, UPX2, or random names with unusual permissions.',
          'A writable and executable section, or a stub that calls VirtualProtect to make a region executable.',
          'High entropy in the section that holds the compressed payload; lower entropy in the stub.',
          'Entry point inside the stub section, often near the end of the file image.',
          'Detect It Easy 4.0 reports a packer name, compiler, and entropy. Treat a signature match as a lead and confirm it in the section table.',
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Static packer triage with Detect It Easy 4.0 and standard tools',
        code: `diec -e sample.exe
diec -d -u sample.exe          # deep scan + heuristics
python3 - <<'PY'
import math, collections, pathlib
data = pathlib.Path('sample.exe').read_bytes()
# whole-file entropy is a coarse hint; prefer per-section values from the PE parser
freq = collections.Counter(data)
ent = -sum((c/len(data))*math.log2(c/len(data)) for c in freq.values())
print(f'file entropy {ent:.3f} bits/byte')
PY
strings -n 6 sample.exe | head`,
      },
      {
        type: 'h',
        text: 'Entropy as a measurement',
      },
      {
        type: 'p',
        text: 'Shannon entropy for a byte string is −Σ p(b) log2 p(b), ranging from 0 to 8. Compiled x86 code often lands around 5.5–6.8. English text and resource strings are lower. Compressed or encrypted blobs commonly sit above 7.2 and often near 7.9. Entropy does not prove packing: a PNG overlay, a compressed resource, or a legitimate installer payload also scores high. Always pair the number with the section permissions and the stub.',
      },
      {
        type: 'table',
        headers: ['Region', 'Typical entropy', 'Interpretation'],
        rows: [
          ['Stub / unpacker code', '5.5–6.8', 'Ordinary compiled code'],
          ['UPX0 (empty, large VirtualSize)', '0 or undefined', 'Destination buffer for decompressed image'],
          ['UPX1 (compressed payload + stub)', '7.2–8.0', 'Compressed data plus a small stub'],
          ['Resources with icons', 'varies', 'Images raise entropy without packing'],
          ['Overlay after last section', 'often high', 'Installer payload, signature, or appended blob'],
        ],
      },
      {
        type: 'h',
        text: 'UPX',
      },
      {
        type: 'p',
        text: 'UPX is the packer you should be able to recognize on sight. A typical PE layout uses UPX0 as a placeholder with a large VirtualSize and a small or zero SizeOfRawData, and UPX1 as the compressed data plus stub. The stub decompresses into UPX0, resolves imports, and jumps to the original entry point (OEP). Unmodified UPX can often be reversed with upx -d. Modified stubs, stripped UPX signatures, or extra encryption require manual unpacking even when DiE still says “UPX”.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'UPX recognition checklist',
        code: `sections: UPX0, UPX1 [, UPX2]
UPX0: VirtualSize >> SizeOfRawData, often WRITE|READ
UPX1: contains entry point
strings: "UPX!" near the stub or overlay
imports: LoadLibraryA, GetProcAddress, VirtualProtect (sometimes ExitProcess)

upx -d sample.exe -o unpacked.exe     # only works on unmodified UPX
If upx -d fails, switch to the manual OEP workflow below.`,
      },
      {
        type: 'h',
        text: 'Manual unpacking workflow',
      },
      {
        type: 'ol',
        items: [
          'Work on a copy inside a snapshot. Confirm architecture and image base with the PE parser lab.',
          'Set breakpoints on VirtualAlloc, VirtualProtect, and the tail jump of the stub. TLS callbacks may run first.',
          'Allow the stub to decompress. Watch for a large write into the placeholder section.',
          'Find the OEP: a jump or return into the newly written region, often followed by a normal compiler prologue (push rbp / mov rbp, rsp, or sub rsp, imm).',
          'Dump the mapped image from memory at that moment. Tools such as Scylla or a debugger dump plugin write a PE whose sections match the in-memory layout.',
          'Rebuild imports: the stub resolved APIs into a private table. Reconstruct an import directory that names those APIs so a disassembler can follow calls.',
          'Fix the entry point in the dumped PE to the OEP RVA. Re-open the dump in Ghidra or IDA and confirm strings and imports look like a normal program.',
        ],
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'Stub tail that often marks the jump to OEP',
        code: `; after decompression and import resolution
popad                         ; x86 UPX-style restore
jmp   original_entry          ; OEP, often in the first section
; x64 stubs more often use a computed jump:
jmp   rax                     ; rax holds OEP VA`,
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Dump timing matters',
        text: 'If you dump too early, the payload is still compressed. If you dump too late, the sample may have already erased the unpacked image or spawned a second process. The right moment is after decompression and import resolution, at the transfer to OEP, before the original program starts its own work.',
      },
      {
        type: 'h',
        text: 'Custom packers',
      },
      {
        type: 'p',
        text: 'Custom packers follow the same skeleton with different crypto and different API choices. Some decrypt in place with a rolling XOR. Some allocate a fresh region, copy, and jump. Some run the original code from memory and never write a clean PE. For analysis you still want the bytes the CPU will execute. If the sample uses process hollowing or a second stage, dump the child process or the injected region rather than the original file.',
      },
      {
        type: 'table',
        headers: ['Observation', 'Likely stub behavior', 'Next measurement'],
        rows: [
          ['XOR loop over a high-entropy section', 'In-place decrypt', 'Break after the loop; dump the section'],
          ['VirtualAlloc + memcpy + jump', 'Allocate, restore, transfer', 'Break on the jump; dump the new region'],
          ['Many GetProcAddress calls', 'Manual import resolve', 'Log resolved names; rebuild IAT'],
          ['CreateProcess + WriteProcessMemory', 'Second-stage launch', 'Attach to the child; dump its image'],
          ['No imports, high entropy, odd entry', 'Possible custom VM or crypter', 'Trace the dispatcher; see the VM obfuscators lesson'],
        ],
      },
      {
        type: 'p',
        text: 'YARA is useful after you have a corpus of stubs. Write rules for stable stub bytes, section names, and the small import set, then test them against known-good installers so you do not flag every UPX-packed utility as malware. The YARA lab is the place to practice rule syntax against teaching samples.',
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'What “unpacked” means',
        text: 'An unpacked dump is good enough when the decompiler can recover functions, strings are readable, and imports have names. It does not need to run. Many analysis dumps crash if executed because the import directory, relocations, or checksum were rebuilt only well enough for static tools.',
      },
    ],
    quiz: [
      {
        id: 'pack-q1',
        prompt: 'In a classic UPX PE, which section is typically the empty placeholder that receives decompressed data?',
        choices: ['UPX1', 'UPX0', '.text', '.reloc'],
        answer: 1,
        explain: 'UPX0 usually has a large VirtualSize and little or no raw data. UPX1 holds the compressed payload and the stub.',
      },
      {
        id: 'pack-q2',
        prompt: 'Shannon entropy of a byte region is bounded by which maximum?',
        choices: ['1 bit/byte', '8 bits/byte', '16 bits/byte', '256 bits/byte'],
        answer: 1,
        explain: 'There are 256 possible byte values, so the theoretical maximum is log2(256) = 8 bits per byte.',
      },
      {
        id: 'pack-q3',
        prompt: 'When is the usual moment to dump a packed process for static analysis?',
        choices: [
          'Before the stub runs, at the packed entry point',
          'After decompression and import resolution, at the transfer to the original entry point',
          'After the original program has exited',
          'Only after the file has been uploaded to a public sandbox',
        ],
        answer: 1,
        explain: 'Dumping at OEP captures the restored image. Dumping earlier yields compressed bytes; dumping much later may miss a wiped or hollowed image.',
      },
      {
        id: 'pack-q4',
        prompt: 'Why do packed samples often import only LoadLibrary and GetProcAddress?',
        choices: [
          'The PE format forbids other imports',
          'The stub resolves the real APIs at runtime, so the static import table stays small',
          'YARA cannot scan files with more than two imports',
          'ASLR requires a two-entry import table',
        ],
        answer: 1,
        explain: 'A small import table is a packer hallmark. The stub loads libraries and resolves names after decompression.',
      },
      {
        id: 'pack-q5',
        prompt: 'upx -d fails on a sample that DiE still labels UPX. What is the reasonable next step?',
        choices: [
          'Assume the file is not packed',
          'Treat the signature as a lead and unpack manually by finding the OEP',
          'Delete the sample and skip analysis',
          'Change the section names to .text and .data and stop',
        ],
        answer: 1,
        explain: 'Modified UPX stubs break the official decompressor. Manual OEP hunting and dumping still recover an analyzable image.',
      },
    ],
  },
  {
    slug: 'obfuscation',
    title: 'Obfuscation: Opaque Predicates, CFF, and MBA',
    level: 'advanced',
    track: 'Analysis',
    minutes: 45,
    summary:
      'Read the three obfuscations that dominate protected native code: opaque predicates, control-flow flattening, and mixed Boolean-arithmetic. Recover the original logic with tracing, simplification, and the academy obfuscation lab.',
    objectives: [
      'Recognize opaque predicates and prove or empirically confirm that a branch is constant',
      'Undo control-flow flattening by recovering the dispatcher, state variable, and real blocks',
      'Simplify mixed Boolean-arithmetic identities back to ordinary arithmetic',
      'Apply a repeatable deobfuscation loop on the academy obfuscation lab and on compiler output',
    ],
    labIds: ['obfuscation', 'decompile', 'match-c', 'x86-stepper'],
    blocks: [
      {
        type: 'p',
        text: 'Obfuscation rewrites a program so that the machine behavior stays the same while the listing becomes harder to read. Compilers already do a mild form of this when they optimize. Dedicated obfuscators go further: they insert branches that never change direction, they smash structured control flow into a dispatcher, and they replace x + y with an equivalent expression built from XOR, AND, and shifts. Your advantage is that the CPU still executes the original semantics. Dynamic traces, algebraic identities, and a patient reconstruction of the control-flow graph recover most of what the obfuscator hid.',
      },
      {
        type: 'h',
        text: 'Opaque predicates',
      },
      {
        type: 'p',
        text: 'An opaque predicate is a condition whose result is constant, but whose constancy is not obvious from a glance. The obfuscator inserts a branch on that condition and fills the unreachable side with junk. A classic arithmetic example is that x*(x+1) is always even, so (x*(x+1) & 1) == 0 is always true for integer x. Another family uses pointer aliasing or known invariants of a checksum.',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'Opaque predicate that always takes the true branch',
        code: `int check(int x) {
    if (((x * (x + 1)) & 1) == 0) {
        return real_work(x);
    } else {
        return junk_that_never_runs(x);
    }
}`,
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'The same idea in a listing: a branch whose junk side is never reached',
        code: `imul  eax, ecx
lea   edx, [rax+rcx]
and   edx, 1
jnz   junk_block          ; never taken for integer x
call  real_work
jmp   done
junk_block:
    ; opaque junk: dead stores, fake calls
done:`,
      },
      {
        type: 'p',
        text: 'To confirm a predicate is opaque, evaluate it on many concrete inputs, or ask an SMT solver whether the opposite branch is satisfiable. If the solver reports unsat, the branch is constant. Then patch the working copy so the dead side disappears, or simply mark the junk block and ignore it. Do not spend an afternoon naming functions that never execute.',
      },
      {
        type: 'h',
        text: 'Control-flow flattening',
      },
      {
        type: 'p',
        text: 'Control-flow flattening (CFF) replaces structured if/while/for with a dispatcher. Each original basic block becomes a case. A state variable decides which case runs next. The decompiler then shows a giant switch inside a loop, and the original structure is gone. The recovery path is mechanical once you see the pattern.',
      },
      {
        type: 'diagram',
        id: 'analysis-loop',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'Flattened skeleton',
        code: `int state = 0x1A;
while (1) {
    switch (state) {
    case 0x1A: x = input; state = 0x2B; break;
    case 0x2B: if (x == 7) state = 0x3C; else state = 0x4D; break;
    case 0x3C: return 1;
    case 0x4D: return 0;
    }
}`,
      },
      {
        type: 'ol',
        items: [
          'Find the dispatcher: a loop whose body is an indirect jump or a switch on a single state variable.',
          'Identify the state variable and the constants written at the end of each case.',
          'Draw the real edges: case A writes state B, so A flows to B. Conditional writes become the original if.',
          'Rebuild a clean CFG. Then decompile again, or read the recovered blocks directly.',
          'If the dispatcher uses a computed jump table, dump the table after relocation and resolve each target.',
        ],
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Trace the state, ignore the noise',
        text: 'A short dynamic trace that logs the state variable at each dispatcher visit recovers the real block order for one input. Repeat with inputs that take different branches. The union of those traces is the recovered CFG for the paths you care about.',
      },
      {
        type: 'h',
        text: 'Mixed Boolean-arithmetic',
      },
      {
        type: 'p',
        text: 'MBA (mixed Boolean-arithmetic) rewrites arithmetic with identities that mix +, −, *, XOR, AND, and OR. The rewritten form is equivalent over the integer ring, but it looks nothing like the source. Simplifiers such as SiMBA, MBA-Blast, and SMT-based rewriters recover the short form. You can also apply the identities by hand on small expressions.',
      },
      {
        type: 'table',
        headers: ['Identity', 'Meaning'],
        rows: [
          ['x + y  =  (x ^ y) + 2*(x & y)', 'Sum from XOR and carry'],
          ['x + y  =  (x | y) + (x & y)', 'Sum from OR and AND'],
          ['x − y  =  (x ^ y) − 2*(~x & y)', 'Difference form'],
          ['x ^ y  =  (x | y) − (x & y)', 'XOR from OR and AND'],
          ['−x     =  ~x + 1', 'Two’s complement'],
          ['x * 2  =  x << 1', 'Shift form of doubling'],
        ],
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'MBA that still computes a + b',
        code: `unsigned add_mba(unsigned a, unsigned b) {
    return (a ^ b) + ((a & b) << 1);
}`,
      },
      {
        type: 'p',
        text: 'When you see a thicket of XOR and AND feeding an ADD, rewrite the thicket with the identities above. If the expression is large, dump the SSA form from the decompiler or from Binary Ninja MLIL and run a simplifier. Always test the simplified expression against the original on random inputs before you trust it.',
      },
      {
        type: 'h',
        text: 'A deobfuscation loop that works',
      },
      {
        type: 'ol',
        items: [
          'Run the function on known inputs and record outputs. Semantics first.',
          'Mark dead blocks from opaque predicates.',
          'Recover the dispatcher and rebuild the CFG if the function is flattened.',
          'Simplify MBA and constant expressions.',
          'Rename the state variable, the dispatcher, and the recovered blocks.',
          'Match the cleaned function against plausible C with the match-c lab mindset: same inputs, same outputs, same side effects.',
        ],
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Academy lab',
        text: 'The obfuscation lab presents teaching functions that use these transforms. Recover the predicate, the dispatcher, or the MBA identity, then confirm the original behavior. The decompile and match-c labs train the same reconstruction skill on cleaner compiler output.',
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Obfuscation is not encryption of behavior',
        text: 'If the program runs, the CPU eventually executes the real checks. Obfuscation raises cost; it does not make the logic unknowable. Budget time accordingly, and prefer dynamic confirmation over staring at junk blocks.',
      },
    ],
    quiz: [
      {
        id: 'obf-q1',
        prompt: 'Why is ((x * (x + 1)) & 1) == 0 an opaque predicate for integer x?',
        choices: [
          'Because x is always zero',
          'Because the product of two consecutive integers is always even',
          'Because AND with 1 always yields 1',
          'Because the compiler deletes the multiply',
        ],
        answer: 1,
        explain: 'Among any two consecutive integers, one is even, so the product is even and the low bit is 0. The comparison is always true.',
      },
      {
        id: 'obf-q2',
        prompt: 'What is the central artifact to recover when undoing control-flow flattening?',
        choices: [
          'The PE checksum',
          'The dispatcher, the state variable, and the real successor of each case',
          'The TLS callback list',
          'The DWARF line table',
        ],
        answer: 1,
        explain: 'CFF hides structure behind a dispatcher. Recovering state transitions rebuilds the original CFG.',
      },
      {
        id: 'obf-q3',
        prompt: 'Which expression is equivalent to x + y?',
        choices: [
          '(x ^ y) + 2*(x & y)',
          '(x ^ y) + (x & y)',
          '(x | y) − (x & y)',
          'x & y',
        ],
        answer: 0,
        explain: 'x + y = (x ^ y) + 2*(x & y). The XOR gives bits without carry; 2*(x & y) restores the carries.',
      },
      {
        id: 'obf-q4',
        prompt: 'An SMT solver reports that the false side of a branch is unsatisfiable. What should you do?',
        choices: [
          'Treat the false side as the real error path',
          'Mark the false side as dead and continue on the live path',
          'Assume the solver is wrong and emulate both sides forever',
          'Stop analysis because the function is encrypted',
        ],
        answer: 1,
        explain: 'Unsat on the opposite condition means the branch is constant. The unreachable side is junk for analysis purposes.',
      },
      {
        id: 'obf-q5',
        prompt: 'After simplifying an MBA expression, what is the required check?',
        choices: [
          'Confirm the simplified form matches the original on random inputs',
          'Confirm the PE timestamp changed',
          'Confirm the function now uses floating point',
          'Confirm YARA no longer matches the file',
        ],
        answer: 0,
        explain: 'Algebraic rewrites can be wrong. Equivalence testing on random inputs is the cheap confirmation.',
      },
    ],
  },
  {
    slug: 'vm-obfuscators',
    title: 'VM Obfuscators: Dispatchers, Handlers, and Tracing',
    level: 'advanced',
    track: 'Analysis',
    minutes: 50,
    summary:
      'Understand VMProtect-style virtualization as a bytecode interpreter: virtual instruction pointer, handler table, and dispatcher. Trace handlers in a lab binary and recover the virtual program without treating the protector as magic.',
    objectives: [
      'Describe the virtual machine model used by commercial code virtualizers',
      'Locate the dispatcher, handler table, and virtual instruction pointer in a listing',
      'Trace handler execution and map opcodes to semantics',
      'Separate virtualized regions from native code and document the recovered bytecode',
    ],
    labIds: ['decompile', 'x86-stepper', 'obfuscation', 'match-c'],
    blocks: [
      {
        type: 'p',
        text: 'A virtualizing obfuscator compiles selected functions into a custom bytecode and ships an interpreter with the binary. At runtime the interpreter fetches a virtual opcode, jumps to a handler, and updates a virtual instruction pointer. VMProtect, Themida, and similar protectors differ in bytecode encoding and handler mutation, but they share this architecture. Once you see the interpreter, the problem becomes ordinary reverse engineering of a small CPU you did not design.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Analyze protectors on authorized targets',
        text: 'Study virtualization on crackmes, CTF challenges, and software you are licensed to inspect. Circumventing a commercial protector to pirate software is a different activity from learning how the interpreter works. Keep this lesson on the analysis side.',
      },
      {
        type: 'h',
        text: 'The virtual machine model',
      },
      {
        type: 'table',
        headers: ['Component', 'Role', 'What you look for'],
        rows: [
          ['VIP / VPC', 'Virtual instruction pointer', 'A register or stack slot that walks the bytecode'],
          ['VSP', 'Virtual stack pointer', 'A pointer into a private stack used by handlers'],
          ['VR registers', 'Virtual register file', 'A memory array or a set of slots in the VM context'],
          ['Bytecode', 'Encoded virtual program', 'A blob read byte-by-byte or dword-by-dword'],
          ['Handler table', 'Opcode to native handler', 'Indirect jump through a table or a computed dispatch'],
          ['Dispatcher', 'Fetch-decode-execute loop', 'A tight loop: read opcode, jump, repeat'],
          ['VM entry', 'Native to virtual transition', 'Save native context, set VIP, jump to dispatcher'],
          ['VM exit', 'Virtual to native transition', 'Restore native registers and return or jump'],
        ],
      },
      {
        type: 'diagram',
        id: 'cpu-cycle',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'Teaching interpreter that matches the commercial shape',
        code: `typedef struct {
    uint8_t *vip;
    uint64_t vr[16];
    uint64_t *vsp;
} VM;

void dispatch(VM *vm) {
    for (;;) {
        uint8_t op = *vm->vip++;
        switch (op) {
        case 0x01: vm->vr[0] += vm->vr[1]; break;          /* vadd */
        case 0x02: *--vm->vsp = vm->vr[0]; break;          /* vpush */
        case 0x03: vm->vr[0] = *vm->vsp++; break;          /* vpop */
        case 0x04: vm->vip = bytecode + vm->vr[0]; break;  /* vjmp */
        case 0xFF: return;                                 /* vexit */
        }
    }
}`,
      },
      {
        type: 'h',
        text: 'Finding the dispatcher',
      },
      {
        type: 'p',
        text: 'Virtualized functions often start with a VM entry stub: push native registers, set up the VM context, and jump into a region that does not look like compiler output. The dispatcher is a loop with an indirect jump. Handlers are small blocks that end by jumping back to the dispatcher. If the decompiler shows a function with hundreds of tiny blocks and one hub, you are probably looking at a VM.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'Dispatcher shape on x64',
        code: `dispatcher:
    movzx eax, byte [rsi]       ; rsi = VIP
    inc   rsi
    jmp   qword [handler_table + rax*8]

handler_vadd:
    mov   rax, [vr0]
    add   rax, [vr1]
    mov   [vr0], rax
    jmp   dispatcher`,
      },
      {
        type: 'h',
        text: 'Handler tracing',
      },
      {
        type: 'ol',
        items: [
          'Break on VM entry and dump the initial native registers and the bytecode pointer.',
          'Log every dispatcher visit: VIP, opcode, and the handler address.',
          'Single-step one invocation of each unique handler and write a one-line semantic: vadd, vxor, vload, vstore, vcmp, vjcc.',
          'Build a table from opcode to semantic. Mutated handlers that do the same work under different junk still share a semantic.',
          'Disassemble the bytecode with that table. The virtual listing is usually short.',
          'Lift the virtual listing back to C or to ordinary native operations and match it against expected behavior.',
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Trace excerpt from a teaching VM',
        code: `VIP=0x00  op=02  handler=vpush_imm   ; push 7
VIP=0x02  op=02  handler=vpush_imm   ; push input
VIP=0x04  op=10  handler=vcmpeq
VIP=0x05  op=20  handler=vjcc        ; if equal, VIP=0x10 else VIP=0x0A
VIP=0x0A  op=FF  handler=vexit       ; fail
VIP=0x10  op=FF  handler=vexit       ; success`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Handlers mutate; semantics do not',
        text: 'Commercial VMs duplicate handlers, insert junk, and encrypt the opcode fetch. Compare handlers by the memory they read and write in the VM context. Two handlers that both add vr0 and vr1 are the same opcode family even if their native listings differ.',
      },
      {
        type: 'h',
        text: 'What virtualization does and does not hide',
      },
      {
        type: 'ul',
        items: [
          'It hides the original native CFG of the virtualized function.',
          'It does not hide the interpreter, which must be present for the program to run.',
          'It does not hide system calls and library calls unless those are also virtualized or proxied.',
          'Strings used only inside the VM may still appear in memory after decryption.',
          'A function that is not virtualized remains ordinary native code; protectors rarely virtualize everything.',
        ],
      },
      {
        type: 'p',
        text: 'Unicorn 2.1.4 is useful once you have extracted the bytecode and the handler semantics: you can emulate the teaching VM without the rest of the process. Capstone 5.0.x helps you classify handler native code. Neither tool replaces the first trace that proves which register is VIP.',
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Do not confuse packing with virtualization',
        text: 'A packer restores native code and jumps to OEP. A VM never restores the original native function; it interprets bytecode for the life of that function. If you dump at a “jump to OEP” and the dump still contains a dispatcher, you dumped the interpreter, not a recovered original.',
      },
      {
        type: 'p',
        text: 'Practice the mental model on the x86 stepper: a dispatcher is just a loop with an indirect jump. Then use the obfuscation and decompile labs to rebuild a short virtual program from a handler trace. The match-c lab is the final check that your recovered semantics match the original function.',
      },
    ],
    quiz: [
      {
        id: 'vm-q1',
        prompt: 'In a virtualizing obfuscator, what does the VIP usually point to?',
        choices: [
          'The PE import table',
          'The next virtual bytecode unit to fetch',
          'The native stack canary',
          'The TLS callback array',
        ],
        answer: 1,
        explain: 'VIP (or VPC) is the virtual instruction pointer. The dispatcher reads the next opcode from that address.',
      },
      {
        id: 'vm-q2',
        prompt: 'What is the most reliable way to classify two mutated handlers?',
        choices: [
          'Compare their raw byte hashes',
          'Compare their effects on the VM context and virtual registers',
          'Compare their function names in the symbol table',
          'Compare their YARA matches against UPX',
        ],
        answer: 1,
        explain: 'Mutation changes the native bytes. The semantic effect on VR, VSP, and VIP is what identifies the opcode.',
      },
      {
        id: 'vm-q3',
        prompt: 'A dump taken at a suspected OEP still contains a dispatcher loop. What is the likely situation?',
        choices: [
          'The image is fully unpacked native code',
          'You dumped the interpreter; the original function was never restored as native code',
          'The file is a Mach-O fat binary',
          'ASLR failed to apply',
        ],
        answer: 1,
        explain: 'Virtualized functions stay interpreted. A remaining dispatcher means you are still inside the VM runtime.',
      },
      {
        id: 'vm-q4',
        prompt: 'Which register or slot is the best first candidate for VIP in a dispatcher that starts with movzx eax, byte [rsi] / inc rsi?',
        choices: ['rax', 'rsi', 'rsp', 'rbp'],
        answer: 1,
        explain: 'The dispatcher fetches a byte from [rsi] and advances rsi, which is the classic VIP update.',
      },
      {
        id: 'vm-q5',
        prompt: 'Why do protectors leave some functions unvirtualized?',
        choices: [
          'Virtualization is illegal on those functions',
          'Virtualization is expensive; hot or low-value functions often stay native',
          'Native functions cannot call the operating system',
          'YARA requires at least one native function',
        ],
        answer: 1,
        explain: 'Interpretation is slower and larger. Protectors typically virtualize selected functions and leave the rest as ordinary code.',
      },
    ],
  },
  {
    slug: 'malware-triage',
    title: 'Malware Triage: Lab Safety, Static Review, and YARA',
    level: 'advanced',
    track: 'Malware Analysis',
    minutes: 50,
    summary:
      'Stand up a safe analysis lab, triage an unknown sample with hashes, format parsers, strings, and Detect It Easy, observe behavior without harming the host, and write YARA 4.6 rules that you can defend.',
    objectives: [
      'Design an isolated lab with snapshots, controlled networking, and a written handling procedure',
      'Perform static triage: hashes, PE/ELF headers, imports, strings, entropy, and packer hints',
      'Observe process, file, registry, and network behavior inside the lab and record indicators',
      'Write, test, and refine YARA 4.6.0 rules against teaching samples and known-good files',
    ],
    labIds: ['yara', 'pe-parser', 'strings', 'hex'],
    blocks: [
      {
        type: 'p',
        text: 'Malware triage is the first hour of analysis: decide what the file is, whether it is packed, what it is likely to do, and which questions deserve deeper reverse engineering. Triage is defensive work. You handle samples that may be hostile, so the lab comes before the tools. This lesson covers isolation, static review, behavioral observation, and YARA. It does not cover writing malware, building command-and-control, or deploying payloads.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Authorization and containment',
        text: 'Analyze only samples you are authorized to handle: lab corpora, employer incidents, or public research sets whose terms you accept. Keep samples inside the lab. Do not detonate unknown files on a daily-driver machine, a corporate laptop, or any host that can reach production credentials.',
      },
      {
        type: 'h',
        text: 'A lab that fails closed',
      },
      {
        type: 'table',
        headers: ['Control', 'Why it exists', 'Practical setting'],
        rows: [
          ['Hypervisor VM', 'Contains execution', 'Dedicated analysis guest, not the host'],
          ['Snapshots', 'Undo infection', 'Clean snapshot before every detonation'],
          ['No shared folders', 'Stops host writes', 'Transfer samples as ISO or read-only media'],
          ['Clipboard off', 'Stops accidental copy-out', 'Disable bidirectional clipboard'],
          ['Network mode', 'Controls callbacks', 'Host-only, or simulated services (INetSim, FakeNet-NG)'],
          ['No real accounts', 'Limits credential theft', 'Local dummy users only'],
          ['Time sync noted', 'Samples check clocks', 'Record guest time; some samples sleep until a date'],
          ['Evidence folder', 'Repeatable notes', 'Hashes, PCAPs, Procmon CSV, screenshots'],
        ],
      },
      {
        type: 'ol',
        items: [
          'Hash the sample (SHA-256) on the host before it enters the guest, then hash it again inside the guest.',
          'Revert to the clean snapshot. Copy the sample in. Do not browse the web from the analysis guest.',
          'Static triage first. Dynamic analysis second. Reverse engineering third, and only on the questions triage left open.',
          'After the run, export notes and PCAPs, then revert. Treat the guest as dirty until the snapshot is restored.',
        ],
      },
      {
        type: 'h',
        text: 'Static triage',
      },
      {
        type: 'p',
        text: 'Static triage never executes the sample. It answers: what format is this, what architecture, is it packed, which libraries does it import, which strings are visible, and does it resemble a known family. Use the PE and ELF parser labs until header fields are automatic. Detect It Easy 4.0 adds packer, compiler, and entropy hints. capa can label capabilities such as “create file” or “HTTP client” from static features; treat those labels as leads.',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'A compact static triage script for a Windows sample',
        code: `sha256sum sample.exe
file sample.exe
diec -e -u sample.exe
python3 -c "from pathlib import Path; print(Path('sample.exe').read_bytes()[:2])"
# then parse PE: e_lfanew, Machine, NumberOfSections, AddressOfEntryPoint, TLS directory
strings -n 6 sample.exe | grep -Ei 'http|https|\\\\|Software\\\\|cmd.exe|powershell' | head
# Linux sample: readelf -h -l -d sample.elf ; strings sample.elf | head`,
      },
      {
        type: 'table',
        headers: ['Artifact', 'Question it answers'],
        rows: [
          ['SHA-256', 'Have we seen this exact file before?'],
          ['Imphash / import list', 'Does it share an import set with a known family?'],
          ['Section entropy', 'Is a payload compressed or encrypted?'],
          ['TLS directory', 'Does code run before the entry point?'],
          ['PDB path / Rich header', 'Which toolchain and project path leaked?'],
          ['Resources', 'Is there an embedded PE, config, or decoy document?'],
          ['Overlay', 'Is data appended after the last section?'],
          ['Digital signature', 'Who signed it, and does the signature verify?'],
        ],
      },
      {
        type: 'h',
        text: 'Behavioral observation',
      },
      {
        type: 'p',
        text: 'Dynamic triage records what the sample does when it runs in the lab: processes created, files written, registry keys changed, mutexes, DNS queries, and HTTP hosts. Use Procmon, Process Hacker or System Informer, Wireshark, and a simulated network. Let the sample run for a few minutes. Some families delay. Do not “help” the sample by logging into real services.',
      },
      {
        type: 'ul',
        items: [
          'Process tree: who launched whom, and with which command line.',
          'Persistence locations: Run keys, scheduled tasks, services, startup folders. Record them; do not copy them onto the host.',
          'File writes: dropped executables, configs, ransom notes in teaching corpora.',
          'Network: DNS names, SNI, JA3/JA4 if you collect TLS fingerprints, destination ports.',
          'Injection signs: unexpected threads, RWX regions, a hollowed process. Dump those regions for static review.',
        ],
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Simulated internet is still a network',
        text: 'INetSim and FakeNet-NG answer DNS and HTTP so the sample reveals its protocol. Keep that simulation inside the lab network. A misconfigured bridge that reaches the real internet can leak the sample or let it fetch a second stage you did not intend to download.',
      },
      {
        type: 'h',
        text: 'YARA 4.6.0',
      },
      {
        type: 'p',
        text: 'YARA matches files and memory against rules you write. Classic YARA 4.6.0, released 27 October 2026, is a maintenance release: it adds yr_get_version, exposes more ELF e_machine values, and hardens parsers. Rule syntax is unchanged from the 4.5 line. New language work is happening in YARA-X; this academy teaches classic YARA because it remains the format most scanners and labs expect. Always record the engine version next to a rule set.',
      },
      {
        type: 'code',
        lang: 'yara',
        caption: 'A defensive triage rule for a teaching PE family',
        code: `rule REFORGE_Teaching_Dropper
{
    meta:
        author = "REFORGE Academy"
        description = "Teaching sample: MZ + unique mutex string + config marker"
        date = "2026-12-30"
        yara_version = "4.6.0"
    strings:
        $mz = { 4D 5A }
        $mutex = "Global\\\\REFORGE_LAB_MUTEX_7F3A" wide ascii
        $cfg = { 52 45 46 43 46 47 00 ?? ?? ?? ?? }
        $ua = "REFORGE-Lab/1.0" ascii
    condition:
        $mz at 0 and filesize < 2MB and $mutex and $cfg and $ua
}`,
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Compile and scan with YARA 4.6',
        code: `yara -v                  # expect 4.6.0
yara -s teaching.yar samples/
yara -w teaching.yar goodware/    # hunt false positives on known-good files
yarac teaching.yar teaching.yac   # compile for tools that load compiled rules`,
      },
      {
        type: 'table',
        headers: ['Rule habit', 'Reason'],
        rows: [
          ['Anchor with a magic or format check', 'Stops the rule from matching unrelated blobs'],
          ['Prefer unique strings over common APIs', 'CreateFileW alone matches half of Windows'],
          ['Use wide and ascii when the sample may store UTF-16', 'Windows APIs often see UTF-16'],
          ['Add filesize bounds', 'Cheap filter against huge unrelated files'],
          ['Test on goodware', 'A rule that fires on notepad.exe is not finished'],
          ['Keep meta.date and a description', 'Future you needs to know why the rule exists'],
          ['Private strings for noisy atoms', 'Count them in the condition without printing them'],
        ],
      },
      {
        type: 'p',
        text: 'The YARA lab in this academy is the practice ground: write a rule, scan the teaching corpus, and tighten the condition until only the intended samples match. Pair it with the strings and PE parser labs so every atom in the rule corresponds to a byte you can point at.',
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Triage report skeleton',
        text: 'SHA-256, file type, packer/entropy, notable imports, notable strings, static capabilities, dynamic process tree, files and registry, network indicators, YARA hits, and open questions for reverse engineering. A one-page triage note is more useful than an unstructured dump of tool output.',
      },
    ],
    quiz: [
      {
        id: 'mal-q1',
        prompt: 'What is the correct first step before executing an unknown sample?',
        choices: [
          'Run it on the host to see real network traffic',
          'Hash it, revert a clean isolated VM snapshot, and complete static triage',
          'Disable the hypervisor so the sample cannot detect a VM',
          'Upload it to a public forum and wait for comments',
        ],
        answer: 1,
        explain: 'Containment and identification come first. Host execution and public sharing create unnecessary risk.',
      },
      {
        id: 'mal-q2',
        prompt: 'YARA 4.6.0 is best described as which kind of release?',
        choices: [
          'A rewrite of rule syntax incompatible with 4.5',
          'A maintenance release with API, ELF constant, and hardening fixes',
          'A Windows-only GUI scanner',
          'A replacement for Detect It Easy',
        ],
        answer: 1,
        explain: 'YARA 4.6.0 (October 2026) added yr_get_version, more ELF e_machine values, and many bugfixes. Classic rule syntax stayed stable.',
      },
      {
        id: 'mal-q3',
        prompt: 'Why should a YARA rule be tested against known-good files?',
        choices: [
          'YARA refuses to compile otherwise',
          'To measure false positives before the rule is used for hunting',
          'Goodware files contain the only valid PE headers',
          'The condition language requires a goodware hash',
        ],
        answer: 1,
        explain: 'A useful rule matches the intended family and stays quiet on ordinary software. Goodware testing is how you find overly broad atoms.',
      },
      {
        id: 'mal-q4',
        prompt: 'Which static finding most strongly suggests you should inspect TLS callbacks before trusting the entry point?',
        choices: [
          'The file has a .rsrc section',
          'The PE TLS directory RVA is non-zero',
          'The file entropy is 4.1',
          'The sample is smaller than 10 KB',
        ],
        answer: 1,
        explain: 'A present TLS directory means the loader may run callbacks before AddressOfEntryPoint.',
      },
      {
        id: 'mal-q5',
        prompt: 'What is the purpose of INetSim or FakeNet-NG in a malware lab?',
        choices: [
          'To compile YARA rules faster',
          'To simulate network services so the sample reveals protocol behavior without reaching the real internet',
          'To disable ASLR',
          'To unpack UPX automatically',
        ],
        answer: 1,
        explain: 'Simulated services keep callbacks inside the lab while still eliciting DNS and HTTP behavior.',
      },
    ],
  },
  {
    slug: 'android-re',
    title: 'Android Reverse Engineering: APK, DEX, Smali, and Frida',
    level: 'advanced',
    track: 'Mobile',
    minutes: 45,
    summary:
      'Unpack an APK, read DEX and smali, recover Java or Kotlin logic with jadx, and hook methods on a lab device with Frida 17.32.3. Practice smali in the academy lab.',
    objectives: [
      'Describe APK layout, signing, and the relationship between Java/Kotlin, DEX, and smali',
      'Read common smali instructions and map them back to Java control flow',
      'Use jadx and apktool as complementary views of the same package',
      'Attach Frida 17.32.3 to a lab app and hook a Java method using the Frida 17 bridge workflow',
    ],
    labIds: ['smali', 'strings', 'hex', 'endian'],
    blocks: [
      {
        type: 'p',
        text: 'An Android application is a ZIP archive with a signed manifest, compiled Dalvik bytecode, resources, and optional native libraries. Reverse engineering starts by treating the APK as a container, then reading DEX, then dropping to native code only when the interesting logic lives in a .so. Most license checks, API clients, and UI logic still live in Java or Kotlin, which means smali and a decompiler will carry you a long way.',
      },
      {
        type: 'diagram',
        id: 'android-apk',
      },
      {
        type: 'table',
        headers: ['APK member', 'What it holds'],
        rows: [
          ['AndroidManifest.xml', 'Package name, components, permissions; binary XML'],
          ['classes.dex, classes2.dex, …', 'Dalvik bytecode for Java/Kotlin'],
          ['resources.arsc / res/', 'Compiled resources'],
          ['lib/<abi>/*.so', 'Native libraries: armeabi-v7a, arm64-v8a, x86, x86_64'],
          ['assets/', 'Raw files the app opens at runtime'],
          ['META-INF/ or APK Signing Block', 'v1/v2/v3 signature material'],
          ['kotlin/', 'Kotlin metadata some tools use to recover names'],
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'First look at a lab APK',
        code: `unzip -l app.apk
aapt dump badging app.apk | head
apktool d app.apk -o app_src          # smali + decoded resources
jadx -d jadx_out app.apk              # Java-like decompilation
# native:
file app_src/lib/arm64-v8a/*.so
readelf -h app_src/lib/arm64-v8a/libnative.so`,
      },
      {
        type: 'h',
        text: 'DEX and smali',
      },
      {
        type: 'p',
        text: 'DEX is a compact bytecode format. The header starts with the magic dex\\n035 or a later version such as 037, 038, or 039. After the header come string IDs, type IDs, proto IDs, field IDs, method IDs, and class definitions. Smali is the human-readable assembly of that bytecode. apktool emits smali; you can edit it and rebuild a lab APK. jadx tries to reconstruct Java or Kotlin and is the faster reading view. When jadx is wrong, smali is the ground truth.',
      },
      {
        type: 'code',
        lang: 'smali',
        caption: 'A method that compares an input string to a constant',
        code: `.method public check(Ljava/lang/String;)Z
    .registers 3
    const-string v0, "REFORGE"
    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v1
    if-eqz v1, :fail
    const/4 v0, 0x1
    return v0
:fail
    const/4 v0, 0x0
    return v0
.end method`,
      },
      {
        type: 'table',
        headers: ['Smali', 'Meaning'],
        rows: [
          ['const-string v0, "x"', 'Load a string constant'],
          ['invoke-virtual {p0, v1}, Lcls;->m()V', 'Call an instance method'],
          ['invoke-static {v0}, Lcls;->m()I', 'Call a static method'],
          ['move-result v0', 'Capture the previous invoke return'],
          ['if-eqz v0, :label', 'Branch if v0 == 0'],
          ['iget / iput', 'Read or write an instance field'],
          ['sget / sput', 'Read or write a static field'],
          ['new-instance v0, Lcls;', 'Allocate an object'],
          ['return-object v0', 'Return a reference'],
        ],
      },
      {
        type: 'p',
        text: 'Registers in smali are v0, v1, … for locals and p0, p1, … for parameters. On an instance method, p0 is this. Kotlin adds metadata, lambdas, and Intrinsics.checkNotNull calls; jadx usually recovers the original names better than raw smali. Obfuscators such as R8 rename classes to a, b, c. Strings, Android APIs, and call graphs then matter more than identifiers.',
      },
      {
        type: 'h',
        text: 'Native libraries',
      },
      {
        type: 'p',
        text: 'When Java calls System.loadLibrary("native"), look in lib/arm64-v8a. JNI methods are either exported as Java_com_example_Class_method or registered dynamically with RegisterNatives. IDA 9.5 can decompile Dalvik directly, which helps when you want one tool for DEX and ARM64. Ghidra 12.2.1 and Binary Ninja 6.0 remain solid for the .so files. Frida can hook both Java and native layers in one session.',
      },
      {
        type: 'h',
        text: 'Frida 17.32.3 on a lab device',
      },
      {
        type: 'p',
        text: 'Frida injects a JavaScript runtime into a process so you can hook methods, log arguments, and replace return values. Use a lab emulator or a device you own, with USB debugging enabled. Frida 17 unbundled the Java, ObjC, and Swift bridges from GumJS. The REPL and frida-trace still provide Java.perform. Custom agents need frida-java-bridge and a compile step with frida-compile. Static Module APIs also changed: resolve a library with Process.getModuleByName and then call getExportByName.',
      },
      {
        type: 'code',
        lang: 'javascript',
        caption: 'REPL hook against a lab app (Frida 17 REPL still exposes Java)',
        code: `// frida -U -f com.reforge.labcheck -l hook.js
Java.perform(() => {
  const Checker = Java.use('com.reforge.labcheck.Checker');
  Checker.check.implementation = function (input) {
    console.log('check(', input, ')');
    const result = this.check(input);
    console.log(' ->', result);
    return result;
  };
});`,
      },
      {
        type: 'code',
        lang: 'javascript',
        caption: 'Native export lookup using the Frida 17 Module API',
        code: `const libc = Process.getModuleByName('libc.so');
const openPtr = libc.getExportByName('open');
Interceptor.attach(openPtr, {
  onEnter(args) {
    console.log('open', args[0].readCString());
  }
});`,
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Lab devices and third-party apps',
        text: 'Hook apps you wrote, CTF APKs, or software you are authorized to test. Instrumenting someone else’s production app to bypass payment, DRM, or authentication is outside this academy’s scope and often illegal. Certificate pinning and root detection are analysis topics; treat bypasses as lab exercises on your own builds.',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'jadx first, smali when it matters',
        text: 'Read the decompiled Java to form a hypothesis. Confirm the hypothesis in smali or with a Frida hook. The smali lab trains the instruction-level reading you need when the decompiler fails on obfuscated DEX.',
      },
      {
        type: 'p',
        text: 'Rebuild workflow for a lab patch: apktool d, edit smali, apktool b, sign with apksigner and a debug keystore, install on the lab device. A rebuilt APK will not keep the original signature. That is expected in a lab and unacceptable as a way to redistribute someone else’s app.',
      },
    ],
    quiz: [
      {
        id: 'and-q1',
        prompt: 'Which APK member contains Dalvik bytecode?',
        choices: ['resources.arsc', 'classes.dex', 'AndroidManifest.xml', 'lib/arm64-v8a/libc.so'],
        answer: 1,
        explain: 'classes.dex and additional classesN.dex files hold Dalvik bytecode. Native code lives in lib/.',
      },
      {
        id: 'and-q2',
        prompt: 'In an instance smali method, what is p0?',
        choices: ['The first explicit argument', 'The this reference', 'The return register', 'The class loader'],
        answer: 1,
        explain: 'For instance methods, p0 is this and p1 is the first declared parameter.',
      },
      {
        id: 'and-q3',
        prompt: 'What changed for custom Frida 17 agents that hook Java methods?',
        choices: [
          'Java hooks were removed entirely',
          'The Java bridge is no longer baked into GumJS; custom agents import frida-java-bridge',
          'Frida can only attach to native processes',
          'smali replaced JavaScript as the hook language',
        ],
        answer: 1,
        explain: 'Frida 17 unbundled runtime bridges. The REPL still exposes Java.perform; compiled agents import the bridge.',
      },
      {
        id: 'and-q4',
        prompt: 'When jadx output and smali disagree, which view is the bytecode ground truth?',
        choices: ['jadx Java', 'smali', 'AndroidManifest.xml', 'resources.arsc'],
        answer: 1,
        explain: 'Smali is a direct rendering of DEX. Decompilers reconstruct high-level code and can be wrong.',
      },
      {
        id: 'and-q5',
        prompt: 'How do you resolve libc open in Frida 17?',
        choices: [
          'Module.findExportByName(null, "open")',
          'Process.getModuleByName("libc.so").getExportByName("open")',
          'Java.use("libc.so").open',
          'apktool d libc.so',
        ],
        answer: 1,
        explain: 'Frida 17 removed the old static Module.findExportByName API. Look up the module, then the export.',
      },
    ],
  },
  {
    slug: 'ios-re',
    title: 'iOS Reverse Engineering: Mach-O, Metadata, and Ethics',
    level: 'advanced',
    track: 'Mobile',
    minutes: 45,
    summary:
      'Read Mach-O headers and load commands, recover Objective-C and Swift metadata, understand class-dump as a metadata walk, and keep jailbreak research inside legal and ethical bounds.',
    objectives: [
      'Parse Mach-O magic, fat headers, and the load commands that matter for analysis',
      'Locate Objective-C class lists, method names, and Swift type metadata',
      'Explain what class-dump reconstructs and where it fails on stripped or Swift-only binaries',
      'Apply jailbreak and device-research ethics: own hardware, authorized apps, no redistribution of decrypted IPAs',
    ],
    labIds: ['hex', 'endian', 'strings', 'decompile'],
    blocks: [
      {
        type: 'p',
        text: 'iOS apps ship as IPA archives: a ZIP whose Payload/App.app directory holds a Mach-O executable, frameworks, and resources. The executable is usually ARM64 or ARM64e. App Store binaries are encrypted with FairPlay; the cryptid field in LC_ENCRYPTION_INFO_64 tells you whether the __TEXT segment is still encrypted. Analysis of encrypted App Store binaries requires a decrypted dump obtained through a lawful research setup. This lesson focuses on format, metadata, and ethics.',
      },
      {
        type: 'h',
        text: 'Mach-O layout',
      },
      {
        type: 'p',
        text: 'A thin 64-bit Mach-O starts with magic 0xFEEDFACF (little-endian bytes CF FA ED FE). A fat/universal file starts with 0xCAFEBABE or 0xCAFEBABF and contains a table of architecture slices. After the header come load commands: LC_SEGMENT_64 describes segments such as __TEXT and __DATA, LC_MAIN holds the entry offset, LC_LOAD_DYLIB names libraries, LC_SYMTAB and LC_DYSYMTAB describe symbols, and LC_FUNCTION_STARTS helps recover function boundaries in stripped binaries.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Mach-O identification',
        code: `cffaedfe   Mach-O 64-bit little-endian (MH_MAGIC_64)
cefaedfe   Mach-O 32-bit little-endian
cafebabe   FAT_MAGIC (32-bit fat offsets)
cafebabf   FAT_MAGIC_64

llvm-objdump --macho --private-headers App
otool -l App | head
# or: python3 -c "import pathlib; print(pathlib.Path('App').read_bytes()[:4].hex())"`,
      },
      {
        type: 'table',
        headers: ['Load command', 'Why analysts care'],
        rows: [
          ['LC_SEGMENT_64', 'Segment VM address, size, file offset, and section list'],
          ['LC_MAIN', 'Entry point offset; modern replacement for LC_UNIXTHREAD'],
          ['LC_LOAD_DYLIB', 'Linked frameworks: UIKit, Foundation, Swift runtime'],
          ['LC_ENCRYPTION_INFO_64', 'cryptid 1 means FairPlay encryption is present'],
          ['LC_FUNCTION_STARTS', 'ULEB128 offsets of function starts'],
          ['LC_DYLD_CHAINED_FIXUPS', 'Modern rebase/bind information'],
          ['LC_CODE_SIGNATURE', 'Code signature blob location'],
        ],
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Endianness check',
        text: 'On disk, a little-endian MH_MAGIC_64 appears as CF FA ED FE. If you read FE ED FA CF, you are looking at the big-endian interpretation or a byte-swapped dump. The endian lab is the right warm-up before you trust any Mach-O field.',
      },
      {
        type: 'h',
        text: 'Objective-C metadata',
      },
      {
        type: 'p',
        text: 'Objective-C keeps a rich runtime metadata graph. The __objc_classlist section holds pointers to class objects. Each class points at class_ro_t data: name, instance size, method lists, protocol lists, and instance variable lists. Method lists store selectors (names), type encodings, and IMPs (function pointers). Even when the symbol table is stripped, these structures usually remain because the runtime needs them.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Sections that repay a first look',
        code: `__objc_classlist     class object pointers
__objc_nlclslist     non-lazy classes
__objc_catlist       categories
__objc_protolist     protocols
__objc_selrefs       selector references used by call sites
__objc_methname      selector strings
__objc_classname     class name strings
__objc_methtype      type encodings such as v16@0:8`,
      },
      {
        type: 'p',
        text: 'Type encodings are compact signatures. v16@0:8 means a void method whose arguments occupy 16 bytes, with self at offset 0 and the selector at offset 8. class-dump and similar tools walk classlist, read class_ro_t, and print an Objective-C header. They do not recover method bodies. Use the dumped headers as a map, then decompile the IMPs in Ghidra 12.2.1, IDA 9.5, or Binary Ninja 6.0.',
      },
      {
        type: 'h',
        text: 'Swift metadata',
      },
      {
        type: 'p',
        text: 'Swift binaries store type metadata in sections such as __swift5_types, __swift5_fieldmd, __swift5_reflstr, and __swift5_proto. Names are mangled. IDA 9.5 includes Swift 6 demangling and improved stripped-Swift recovery. Ghidra’s Objective-C analyzer also improved in the 12.x line; still verify Swift-only apps by hand. Witness tables and protocol conformances play a role similar to vtables. A Swift app that also uses Objective-C will still have an __objc_classlist for the bridged classes.',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Metadata recovery commands on a decrypted lab binary',
        code: `nm -gU App | head
strings App | grep -E 'swift|objc' | head
# class-dump style tools:
#   dsdump --objc --swift App
#   ipsw class-dump App
xcrun swift-demangle 's12LabCheckApp0C7CheckerC5checkySS_SbtF'`,
      },
      {
        type: 'h',
        text: 'Jailbreak research ethics',
      },
      {
        type: 'p',
        text: 'A jailbreak removes platform restrictions so researchers can inspect a device they own. It also weakens the security boundary that protects the owner’s data. Use jailbroken hardware only for authorized research, keep it off production accounts, and do not treat a jailbreak as permission to dump other people’s apps for redistribution. Decrypting an IPA you purchased, for interoperability research on hardware you own, is a different act from publishing that IPA or a cracked binary.',
      },
      {
        type: 'ul',
        items: [
          'Use devices and Apple IDs dedicated to research.',
          'Keep decrypted binaries inside the lab; do not upload them to public file lockers.',
          'Respect bug-bounty and disclosure rules if you find a vulnerability.',
          'Do not ship patches that disable licensing or payment in third-party apps.',
          'Document the iOS version, device model, and whether the binary was decrypted, because those facts change the analysis.',
        ],
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Platform terms and local law',
        text: 'Jailbreaking, decryption, and reverse engineering sit under different rules depending on country, license, and purpose. This lesson teaches format literacy and ethical constraints. It is not legal advice. When the work is commercial or involves third-party apps, get authorization in writing.',
      },
      {
        type: 'p',
        text: 'Frida can attach to a lab iOS process and hook Objective-C methods through the ObjC bridge. As with Android, Frida 17 requires the bridge package for custom agents. Hooking is for observing your own lab builds and authorized test apps. Start with strings, hex, and endian labs so the Mach-O magic and selector names are familiar before you open a full IPA.',
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'class-dump is a map, not a decompiler',
        text: 'Headers recovered from metadata tell you which classes and selectors exist. They do not tell you what a method does. Always follow an interesting selector to its IMP and read the ARM64 body.',
      },
    ],
    quiz: [
      {
        id: 'ios-q1',
        prompt: 'Which on-disk byte sequence identifies a little-endian 64-bit Mach-O?',
        choices: ['CA FE BA BE', 'CF FA ED FE', '7F 45 4C 46', '4D 5A 90 00'],
        answer: 1,
        explain: 'MH_MAGIC_64 is 0xFEEDFACF, which appears as CF FA ED FE on little-endian storage. CA FE BA BE is a fat header. 7F 45 4C 46 is ELF. 4D 5A is PE.',
      },
      {
        id: 'ios-q2',
        prompt: 'What does cryptid = 1 in LC_ENCRYPTION_INFO_64 indicate?',
        choices: [
          'The binary is a simulator build',
          'The protected range is still FairPlay-encrypted',
          'The app is written only in Swift',
          'ASLR is disabled',
        ],
        answer: 1,
        explain: 'cryptid 1 means the encrypted range has not been decrypted. Analysis of the code bytes requires a decrypted image.',
      },
      {
        id: 'ios-q3',
        prompt: 'What does a class-dump tool primarily recover?',
        choices: [
          'Full C source of every method',
          'Class, selector, and type-encoding metadata',
          'The FairPlay key',
          'The original IPA signature of a rebuilt app',
        ],
        answer: 1,
        explain: 'class-dump walks Objective-C metadata and prints headers. Method bodies still require disassembly.',
      },
      {
        id: 'ios-q4',
        prompt: 'Which section holds Objective-C selector strings?',
        choices: ['__TEXT.__text', '__objc_methname', '__swift5_types', '__DATA.__bss'],
        answer: 1,
        explain: '__objc_methname stores selector C strings. __swift5_types holds Swift type metadata records.',
      },
      {
        id: 'ios-q5',
        prompt: 'Which practice belongs in an ethical iOS research lab?',
        choices: [
          'Publishing decrypted third-party IPAs for convenience',
          'Using a dedicated research device and keeping decrypted binaries inside the lab',
          'Signing patched App Store apps with a stolen certificate',
          'Running production banking apps on a jailbroken daily phone',
        ],
        answer: 1,
        explain: 'Dedicated hardware and containment protect both the researcher and other people’s software. Redistribution and production use on a jailbroken daily device are out of bounds.',
      },
    ],
  },
  {
    slug: 'go-rust',
    title: 'Go and Rust Binaries: pclntab, Monomorphization, and Stripping',
    level: 'advanced',
    track: 'Languages',
    minutes: 45,
    summary:
      'Recover function names from Go’s pclntab even after stripping, read Rust monomorphized generics and panic paths, and approach stripped Go and Rust binaries with the metadata the runtimes cannot discard.',
    objectives: [
      'Locate Go pclntab magic and recover function names from a stripped binary',
      'Explain why Rust generics produce many specialized copies and how panic paths leak source clues',
      'Use demanglers and runtime strings to rebuild a usable symbol map',
      'Recognize when a binary is Go or Rust from sections, magics, and runtime strings',
    ],
    labIds: ['strings', 'decompile', 'elf-parser', 'match-c'],
    blocks: [
      {
        type: 'p',
        text: 'Go and Rust produce native binaries that look hostile at first: huge .text sections, unfamiliar calling patterns, and names that survive only in runtime tables. They also leave more breadcrumbs than stripped C. Go’s pclntab is required for stack traces and garbage collection, so it usually survives -ldflags="-s -w". Rust panic messages, type metadata, and mangled symbols often survive unless the build was aggressively stripped and panic=abort with trimmed strings. Learn the breadcrumbs and the binary becomes navigable.',
      },
      {
        type: 'h',
        text: 'Recognizing Go',
      },
      {
        type: 'ul',
        items: [
          'Strings such as "Go build ID:", "runtime.gogo", "runtime.main", and "go:buildid".',
          'A .gopclntab section on ELF, __gopclntab on Mach-O, or pclntab bytes inside .rdata on PE.',
          'Many functions with names of the form pkg.Func or type.Method.',
          'Unusual stack growth: morestack checks at function entry.',
          'go version -m binary prints module and build settings when the build info blob is present.',
        ],
      },
      {
        type: 'table',
        headers: ['pclntab magic', 'Go versions', 'Little-endian bytes'],
        rows: [
          ['0xFFFFFFFB', '1.2 – 1.15', 'FB FF FF FF'],
          ['0xFFFFFFFA', '1.16 – 1.17', 'FA FF FF FF'],
          ['0xFFFFFFF0', '1.18 – 1.19', 'F0 FF FF FF'],
          ['0xFFFFFFF1', '1.20 and later', 'F1 FF FF FF'],
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Go 1.20+ pcHeader on amd64',
        code: `F1 FF FF FF    magic 0xFFFFFFF1
00 00          pad
01             minLC (instruction quantum on amd64)
08             ptrSize
then nfunc, nfiles, and offsets to funcnametab, cutab, filetab, pctab, pclntab, functab`,
      },
      {
        type: 'p',
        text: 'funcnametab is a blob of NUL-terminated names. functab maps entry offsets to _func records, and each _func points at a name offset. Tools such as GoReSym, redress, and the Go parsers in IDA 9.5 and Ghidra 12.2.1 walk this table. If the magic is not one of the known values, stop: obfuscators such as garble can rewrite the magic and patch the runtime check to match. A wrong magic with a sane rest-of-header is a lead, not a reason to parse with the 1.20 layout blindly.',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Go identification and name recovery',
        code: `go version -m ./sample || true
strings ./sample | grep -E 'Go build|runtime\\.|gopclntab' | head
# search for F1 FF FF FF 00 00 01 08 on amd64
python3 - <<'PY'
from pathlib import Path
data = Path('sample').read_bytes()
idx = data.find(bytes.fromhex('f1ffffff00000108'))
print('pclntab candidate', hex(idx) if idx >= 0 else 'not found')
PY`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Go calling convention is not System V',
        text: 'Older Go used a stack-only ABI. Current Go uses a register ABI (ABIInternal) with architecture-specific registers. Do not apply the C calling convention blindly. Let the decompiler’s Go-aware analysis run, then verify arguments against a known runtime function.',
      },
      {
        type: 'h',
        text: 'Recognizing Rust',
      },
      {
        type: 'ul',
        items: [
          'Strings such as "rustc", "cargo", "called Result::unwrap() on an Err value", and source paths ending in .rs.',
          'Mangled symbols: legacy _ZN...E or v0 _R... . rustfilt or llvm-cxxfilt demangles them.',
          'Panic paths that format a message and call std::panicking or core::panicking.',
          'Many copies of the same generic function, one per concrete type: monomorphization.',
          'No stable Rust ABI. Layout and calling details follow the compiler version and the target C ABI for extern "C" items only.',
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Demangle before you rename by hand',
        code: `nm sample | rustfilt | head
# _ZN4core3ptr13drop_in_place17h...E  ->  core::ptr::drop_in_place
# _RNvCs...  ->  Rust v0 mangling

# panic strings often include the source file:
#   src/main.rs
#   called Option::unwrap() on a None value`,
      },
      {
        type: 'h',
        text: 'Monomorphization and panic paths',
      },
      {
        type: 'p',
        text: 'Rust compiles Vec<u8>::push and Vec<String>::push as separate functions. The decompiler therefore shows many near-identical bodies that differ in element size and drop glue. Group them by the mangled prefix and by the panic strings they share. drop_in_place functions are the compiler’s destructors; they tell you which types a module owns. Option::unwrap and Result::unwrap leave both a panic message and a source location when debug info or panic strings remain.',
      },
      {
        type: 'table',
        headers: ['Clue', 'What it recovers'],
        rows: [
          ['panic message + file:line', 'Original source location of an unwrap or assert'],
          ['drop_in_place::<T>', 'The concrete type T used in that module'],
          ['Trait object vtable', 'Method pointers for a dyn Trait'],
          ['core::fmt fragments', 'Display/Debug formatting of a type'],
          ['alloc::vec helpers', 'Vector growth and element size'],
          ['std::sys pal functions', 'OS boundary: files, threads, sockets'],
        ],
      },
      {
        type: 'h',
        text: 'Stripped binaries',
      },
      {
        type: 'p',
        text: 'strip removes the ELF symbol table and often DWARF. Go still has pclntab unless an obfuscator damaged it. Rust may lose mangled names while keeping panic strings and type layouts. Rebuild a map from strings to xrefs: find "called Result::unwrap()", follow the xref, and name the caller. Then match recovered functions against plausible source with the match-c lab mindset, even though the source language was Go or Rust: same constants, same branches, same error strings.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Stripped-binary recovery order',
        code: `1. Identify language (Go magic / Rust panic strings / runtime sections)
2. Recover names (pclntab, leftover symbols, demangler)
3. Recover types (Go itabs and type descriptors; Rust drop glue and layouts)
4. Name the OS boundary (syscalls, libc, Go syscalls, Rust pal)
5. Decompile the functions that touch the strings you care about
6. Confirm with a debugger or a unit-test harness you control`,
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'IDA 9.5 and Ghidra 12.2.1',
        text: 'IDA 9.5 improved Go loading for damaged metadata and extended the Rust ABI across more architectures. Ghidra 12.2.1 includes built-in Rust demangling. Still verify recovered names against pclntab bytes or panic strings. A pretty name from a plugin is a hypothesis until an xref supports it.',
      },
      {
        type: 'p',
        text: 'Use the ELF parser lab to confirm class, machine, and sections before you hunt for .gopclntab. Use the strings lab to collect panic and runtime messages. Then decompile one recovered function and match its constants against the source-level story those strings tell.',
      },
    ],
    quiz: [
      {
        id: 'gr-q1',
        prompt: 'Which pclntab magic identifies Go 1.20 and later?',
        choices: ['0xFFFFFFFB', '0xFFFFFFFA', '0xFFFFFFF0', '0xFFFFFFF1'],
        answer: 3,
        explain: 'Go 1.20+ uses 0xFFFFFFF1. The older magics mark 1.2–1.15, 1.16–1.17, and 1.18–1.19.',
      },
      {
        id: 'gr-q2',
        prompt: 'Why does pclntab usually survive go build -ldflags="-s -w"?',
        choices: [
          'strip cannot modify ELF files',
          'The Go runtime needs pclntab for stack traces, GC, and panics',
          'pclntab is stored only in DWARF',
          'YARA restores stripped sections',
        ],
        answer: 1,
        explain: 'pclntab is runtime data, not optional debug info. Stripping symbols does not remove it.',
      },
      {
        id: 'gr-q3',
        prompt: 'What is Rust monomorphization from an analyst’s point of view?',
        choices: [
          'The compiler encrypts every function',
          'Each concrete generic instantiation becomes its own specialized function body',
          'All generics share one interpreted bytecode VM',
          'Rust binaries are always position-independent Java',
        ],
        answer: 1,
        explain: 'Generics are specialized per type, so you see many similar copies rather than one generic function.',
      },
      {
        id: 'gr-q4',
        prompt: 'A stripped Rust binary still contains "called Option::unwrap() on a None value". How does that help?',
        choices: [
          'It is a packing signature for UPX',
          'Xrefs to that string lead to unwrap panic paths and their callers',
          'It disables ASLR',
          'It proves the binary is Go',
        ],
        answer: 1,
        explain: 'Panic strings remain useful anchors. Follow xrefs to recover the surrounding logic and often a source location.',
      },
      {
        id: 'gr-q5',
        prompt: 'You find pclntab-like bytes whose magic is not a known Go value, but the rest of the header looks sane. What should you do?',
        choices: [
          'Parse it as Go 1.20 anyway',
          'Stop and determine whether an obfuscator rewrote the magic and the runtime check',
          'Assume the file is Rust',
          'Delete the section and decompile blindly',
        ],
        answer: 1,
        explain: 'Obfuscators can rename the magic and patch the check. Blind parsing with the wrong layout produces confident nonsense.',
      },
    ],
  },
  {
    slug: 'firmware-iot',
    title: 'Firmware and IoT: Dumps, Filesystems, UART, and Architecture ID',
    level: 'advanced',
    track: 'Firmware',
    minutes: 45,
    summary:
      'Extract firmware from devices and vendor images you own, walk binwalk-style carving, identify UART pins, and determine architecture before you open a single function in a decompiler.',
    objectives: [
      'Obtain a firmware image from a vendor download or a flash dump of hardware you own',
      'Carve filesystems and compressed blobs with binwalk concepts and entropy plots',
      'Identify UART pads, voltage, and baud rate without damaging the board',
      'Determine architecture, endianness, and load address before disassembly',
    ],
    labIds: ['hex', 'strings', 'endian', 'elf-parser'],
    blocks: [
      {
        type: 'p',
        text: 'IoT reverse engineering starts with acquisition. You need the bytes that actually run on the device: a vendor update image, a dump of SPI or eMMC flash, or a filesystem pulled over a debug interface. After acquisition you carve, identify architectures, and only then decompile. Skipping identification is how analysts spend a day disassembling ARM bytes as MIPS.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Hardware you own or are authorized to test',
        text: 'Dump firmware from devices you own, lab hardware, or targets covered by a written authorization. Intercepting someone else’s device, bypassing a lock on a network you do not operate, or publishing vendor firmware may violate law or contract. UART access is a hardware skill; use it on your own boards.',
      },
      {
        type: 'h',
        text: 'Acquisition paths',
      },
      {
        type: 'table',
        headers: ['Source', 'What you get', 'Notes'],
        rows: [
          ['Vendor update ZIP', 'Often a filesystem or signed image', 'Start here; no soldering required'],
          ['SPI flash dump', 'Raw flash contents', 'SOIC clip or desolder; identify chip markings'],
          ['eMMC / NAND', 'Raw or translated pages', 'May need the original controller or a reader'],
          ['UART shell', 'Live filesystem and logs', 'Requires pinout, voltage, and a USB-UART adapter'],
          ['JTAG / SWD', 'Memory and flash via debug port', 'Needs the right pinout and voltage'],
          ['OTA capture', 'Update payload from a lab device', 'Capture only on a network you operate'],
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'First look at an acquired image',
        code: `sha256sum firmware.bin
file firmware.bin
binwalk firmware.bin
binwalk -E firmware.bin          # entropy plot
binwalk -e firmware.bin          # extract known signatures
strings -n 6 firmware.bin | head`,
      },
      {
        type: 'h',
        text: 'binwalk concepts',
      },
      {
        type: 'p',
        text: 'binwalk scans for magic signatures: gzip, lzma, squashfs, ubifs, jffs2, cramfs, uImage, device tree blobs, and ELF headers. Extraction is a starting point. False positives happen when random data looks like a magic. Confirm every hit by checking the header fields and by trying to decompress or mount the blob. Entropy plots show compressed regions as high plateaus and bootloaders as lower, structured bands.',
      },
      {
        type: 'table',
        headers: ['Magic / format', 'Typical role'],
        rows: [
          ['uImage / FIT', 'U-Boot wrapped kernel or ramdisk'],
          ['SquashFS', 'Compressed read-only root filesystem'],
          ['JFFS2 / UBIFS', 'Flash-aware filesystems'],
          ['gzip / LZMA / xz', 'Compressed kernel or payload'],
          ['DTB (d00dfeed)', 'Device tree describing hardware'],
          ['ELF', 'Bootloader, kernel module, or user binary'],
          ['TRX / vendor header', 'OEM container around the real image'],
        ],
      },
      {
        type: 'h',
        text: 'UART identification',
      },
      {
        type: 'p',
        text: 'UART is a serial console. Boards often expose four pads: VCC, GND, TX, and RX. Most modern SoCs use 3.3 V logic. A 5 V adapter can destroy the pins. Identify GND with a continuity check to a known ground. Identify TX by watching for idle-high voltage and boot chatter with a logic analyzer or a USB-UART adapter. Leave VCC disconnected unless you have a reason to power the board from the adapter. Common baud rates are 115200, 57600, and 9600; 115200 8N1 is the usual first guess.',
      },
      {
        type: 'ol',
        items: [
          'Photograph the board and note chip markings before you attach anything.',
          'Measure pad voltages with the board powered from its own supply.',
          'Connect GND, then RX of the adapter to TX of the board. Add TX of the adapter only if you need to type.',
          'Open a terminal at 115200 8N1. Reset the board and read the boot log.',
          'If you see garbage, try the next baud rate. If you see nothing, re-check TX versus RX and ground.',
        ],
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Voltage and pin mistakes are physical',
        text: 'A wrong voltage, a swapped VCC, or a short between pads can brick the device. Work slowly, use current-limited supplies when possible, and never assume a pad is 3.3 V because a blog post said so. Measure.',
      },
      {
        type: 'h',
        text: 'Architecture identification',
      },
      {
        type: 'p',
        text: 'Once you have a kernel or a user binary, identify the architecture before decompilation. ELF headers give e_machine and EI_DATA. Raw firmware may lack ELF. Then you use strings (architecture-specific compiler banners), interrupt vector patterns, and trial disassembly. ARM often shows 0xEAxxxxxx branches or AArch64 STP/LDP prologues. MIPS has a distinctive delay-slot style. RISC-V shows auipc pairs. The endian lab matters: the same ARM image can be little-endian or, rarely, big-endian.',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Architecture triage',
        code: `readelf -h bin/busybox
# Class, Data (endian), Machine, Entry
# If there is no ELF header:
python3 - <<'PY'
from pathlib import Path
b = Path('bootloader.bin').read_bytes()[:64]
print(b.hex())
PY
# Trial disassembly with the suspected ISA:
#   capstone / objdump -D -b binary -m arm -EL bootloader.bin | head
#   then try aarch64, mips, rwx, and the opposite endianness`,
      },
      {
        type: 'table',
        headers: ['Clue', 'Likely architecture'],
        rows: [
          ['ELF e_machine 40', 'ARM 32-bit'],
          ['ELF e_machine 183', 'AArch64'],
          ['ELF e_machine 8', 'MIPS'],
          ['ELF e_machine 243', 'RISC-V'],
          ['ELF e_machine 3 / 62', 'x86 / x86-64'],
          ['U-Boot banner with "ARM"', 'Confirm with the actual image; banners can be copied'],
          ['Linux kernel Image magic', 'ARM64 kernel Image header at offset 0x38 "ARM\\x64"'],
        ],
      },
      {
        type: 'p',
        text: 'Load address is the other silent killer. A raw bootloader often runs at a fixed physical address such as 0x08000000 or 0x80000000. If you load it at 0, every absolute pointer is wrong. Recover the load address from the vector table, from a linker map if you have one, or from pointers that land inside the image only when the base is correct.',
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Emulation comes after identification',
        text: 'QEMU can run many IoT userlands once you know architecture, endianness, and ABI. Firmadyne-style full-system emulation is a later step. First get a correct disassembly of the boot path and the web server binary.',
      },
      {
        type: 'p',
        text: 'Practice the byte-level skills in the hex, endian, strings, and ELF parser labs. Firmware work is those skills applied to a blob that did not arrive as a friendly executable.',
      },
    ],
    quiz: [
      {
        id: 'fw-q1',
        prompt: 'What should you do before disassembling a raw firmware blob?',
        choices: [
          'Assume x86-64 because the analysis laptop is x86-64',
          'Identify architecture, endianness, and likely load address',
          'Run binwalk -e and ignore every non-ELF hit',
          'Connect 5 V UART immediately',
        ],
        answer: 1,
        explain: 'Wrong ISA, endianness, or base address makes every later listing untrustworthy.',
      },
      {
        id: 'fw-q2',
        prompt: 'Which UART setting is the usual first guess on modern IoT boards?',
        choices: ['9600 7E1', '115200 8N1', '4800 8O2', '1,000,000 5N1'],
        answer: 1,
        explain: '115200 baud, 8 data bits, no parity, 1 stop bit is the common default. Confirm from the boot log.',
      },
      {
        id: 'fw-q3',
        prompt: 'binwalk reports a SquashFS magic at some offset. What is the sound next step?',
        choices: [
          'Treat the hit as proven and stop',
          'Validate the SquashFS header fields and try to extract or mount the filesystem',
          'Disassemble the magic bytes as ARM',
          'Upload the image to a public paste site',
        ],
        answer: 1,
        explain: 'Signature hits can be false positives. Header validation and a successful extract confirm the filesystem.',
      },
      {
        id: 'fw-q4',
        prompt: 'ELF e_machine 243 indicates which architecture?',
        choices: ['MIPS', 'AArch64', 'RISC-V', 'PowerPC'],
        answer: 2,
        explain: 'EM_RISCV is 243. MIPS is 8 and AArch64 is 183.',
      },
      {
        id: 'fw-q5',
        prompt: 'Why leave UART VCC disconnected during a first console attach?',
        choices: [
          'VCC is unused on all boards',
          'The board should stay on its own supply; feeding VCC from the adapter can damage hardware',
          'VCC disables the bootloader',
          'binwalk requires an unpowered board',
        ],
        answer: 1,
        explain: 'The USB-UART adapter is a signal interface. Powering the board from it is unnecessary for a first console session and can be harmful.',
      },
    ],
  },
  {
    slug: 'file-formats',
    title: 'Structured Reverse Engineering of Unknown File Formats',
    level: 'advanced',
    track: 'Formats',
    minutes: 40,
    summary:
      'Treat an unknown file as a structured object: magic, endianness, length fields, offsets, counts, and checksums. Build a parser that round-trips, and reject hypotheses that cannot explain every byte.',
    objectives: [
      'Identify magic, version, and endianness from a hex dump',
      'Recover length-prefixed records, offset tables, and counted arrays',
      'Validate checksums and distinguish them from random trailers',
      'Write a parser that consumes the file without leftover unexplained regions',
    ],
    labIds: ['hex', 'endian', 'strings', 'numbers'],
    blocks: [
      {
        type: 'p',
        text: 'Unknown file formats appear in game assets, IoT configs, malware configs, and proprietary logs. The method is the same every time. Dump the bytes. Find the magic. Decide endianness. Propose fields. Write a parser. If the parser leaves unexplained bytes or overruns the file, the hypothesis is wrong. Tools such as ImHex, Kaitai Struct, and 010 Editor templates help you write the hypothesis down. They do not replace the reasoning.',
      },
      {
        type: 'h',
        text: 'First measurements',
      },
      {
        type: 'ol',
        items: [
          'Hash the file and record its size. Size is a constraint: every field must fit.',
          'Print a hex dump of the first 256 bytes and the last 64 bytes.',
          'Run strings and note whether strings are ASCII, UTF-16, or length-prefixed.',
          'Compute entropy for the whole file and for 256-byte windows.',
          'Compare several files of the same type. Bytes that never change are often magic, version, or flags. Bytes that change with content are often lengths, offsets, or payload.',
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Hex dump of a teaching container',
        code: `00000000  52 46 47 45 01 00 00 00  03 00 00 00 20 00 00 00  |RFGE........ ...|
00000010  2c 00 00 00 38 00 00 00  05 00 00 00 68 65 6c 6c  |,...8.......hell|
00000020  6f 00 00 00 05 00 00 00  77 6f 72 6c 64 00 00 00  |o.......world...|
00000030  04 00 00 00 74 65 73 74  8b 1a 2c 3d              |....test..,=|

Hypothesis:
  0x00  magic "RFGE"
  0x04  version u32le = 1
  0x08  record_count u32le = 3
  0x0C  offset table: 3 * u32le
  then records: u32le length + bytes + padding to 4
  trailer: u32le checksum`,
      },
      {
        type: 'h',
        text: 'Magic, version, and endianness',
      },
      {
        type: 'p',
        text: 'Magic is a constant that identifies the format. It may be ASCII (RFGE, PNG, ELF) or a binary constant (Mach-O 0xFEEDFACF). Version fields tell you which layout follows. Endianness is decided by reading a known multi-byte field both ways and seeing which interpretation yields plausible lengths and offsets. If a length field reads as 3 little-endian and as 50 million big-endian, the file is little-endian. The endian lab drills this until it is reflex.',
      },
      {
        type: 'table',
        headers: ['Pattern', 'How to confirm'],
        rows: [
          ['ASCII magic', 'Same bytes in every sample; printable'],
          ['u16/u32 length', 'Value equals the following payload size'],
          ['Offset table', 'Values point inside the file and increase'],
          ['Count', 'Matches the number of records you can walk'],
          ['Flags', 'Small integer; bits correlate with optional sections'],
          ['Timestamp', 'Looks like Unix time or FILETIME in a plausible range'],
          ['Checksum', 'Recomputing it matches the stored trailer'],
        ],
      },
      {
        type: 'h',
        text: 'Length fields and offsets',
      },
      {
        type: 'p',
        text: 'Length-prefixed records are the most common unknown-format pattern. Read a length, read that many bytes, repeat. Watch for padding: many formats align records to 4 or 8 bytes. Offset tables are the other common pattern: a header points at chunks elsewhere in the file. Convert offsets to file positions carefully; some formats store offsets from the start of the file, others from the end of the header, and some store RVAs relative to a load address.',
      },
      {
        type: 'code',
        lang: 'python',
        caption: 'A parser that fails loudly when the hypothesis is wrong',
        code: `import struct

def parse_rfge(data: bytes):
    if data[:4] != b'RFGE':
        raise ValueError('bad magic')
    version, count = struct.unpack_from('<II', data, 4)
    if version != 1:
        raise ValueError(f'unsupported version {version}')
    offsets = [struct.unpack_from('<I', data, 12 + 4*i)[0] for i in range(count)]
    records = []
    for off in offsets:
        if off + 4 > len(data):
            raise ValueError('offset past end')
        (n,) = struct.unpack_from('<I', data, off)
        payload = data[off+4:off+4+n]
        if len(payload) != n:
            raise ValueError('truncated record')
        records.append(payload)
    return records`,
      },
      {
        type: 'h',
        text: 'Checksums',
      },
      {
        type: 'p',
        text: 'A checksum or CRC protects integrity. Common choices are CRC-32 (ISO HDLC / zlib), Adler-32, a simple sum of bytes, or a custom XOR. To identify a checksum, recompute candidates over the bytes that should be covered and compare with the stored value. Coverage matters: some formats checksum the payload only, others checksum the header too, and some store the checksum with the field itself zeroed during computation.',
      },
      {
        type: 'code',
        lang: 'python',
        caption: 'Trying common checksums against a trailer',
        code: `import zlib, struct
payload, stored = data[:-4], struct.unpack_from('<I', data, len(data)-4)[0]
print('crc32', zlib.crc32(payload) & 0xffffffff, 'stored', stored)
print('adler', zlib.adler32(payload) & 0xffffffff)
print('sum8 ', sum(payload) & 0xffffffff)`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Diff two files that differ by one field',
        text: 'If you can generate or collect two samples that differ in one known way — one extra record, a renamed string, a toggled flag — the differing bytes reveal the field. This is the fastest way to confirm a length or count.',
      },
      {
        type: 'h',
        text: 'Writing the format down',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Kaitai-style sketch of the teaching container',
        code: `meta:
  id: rfge
  endian: le
seq:
  - id: magic
    contents: RFGE
  - id: version
    type: u4
  - id: count
    type: u4
  - id: offsets
    type: u4
    repeat: expr
    repeat-expr: count
# records live at offsets; a second pass reads them`,
      },
      {
        type: 'p',
        text: 'A finished parser should consume the file, reject truncated input, and round-trip: parse, serialize, and compare bytes, or at least compare the semantic records. If two different layouts both parse, collect more samples. Ambiguity is a signal that you need another file, not that both layouts are acceptable.',
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Do not execute a parser on untrusted files without bounds checks',
        text: 'Format parsers are a classic source of memory-safety bugs. Every length and offset from the file is attacker-controlled. Check that offset + size fits in the buffer before you slice. The same discipline appears later in the vulnerability-research lesson.',
      },
      {
        type: 'p',
        text: 'Use the hex, endian, strings, and numbers labs as the gym for this lesson. Every field you propose should be readable in a dump without a GUI.',
      },
    ],
    quiz: [
      {
        id: 'fmt-q1',
        prompt: 'A length field reads as 0x00000005 little-endian and as 0x05000000 big-endian. The following payload is 5 bytes. Which endianness is plausible?',
        choices: ['Big-endian', 'Little-endian', 'Either, equally', 'Neither; lengths cannot be 5'],
        answer: 1,
        explain: 'The little-endian reading matches the payload size. The big-endian reading is far larger than the file.',
      },
      {
        id: 'fmt-q2',
        prompt: 'What is the strongest confirmation that a trailer field is a CRC-32?',
        choices: [
          'The trailer is four bytes long',
          'Recomputing CRC-32 over the covered bytes matches the stored value on several samples',
          'The file entropy is high',
          'strings prints CRC in the dump',
        ],
        answer: 1,
        explain: 'Length alone is not proof. A matching recomputation across samples is the confirmation.',
      },
      {
        id: 'fmt-q3',
        prompt: 'An offset table contains values that increase and land inside the file. What do those values most likely represent?',
        choices: [
          'Random padding',
          'File offsets of records or chunks',
          'ASCII magic',
          'CPU opcodes',
        ],
        answer: 1,
        explain: 'Monotonic in-range offsets are the classic shape of a chunk table.',
      },
      {
        id: 'fmt-q4',
        prompt: 'Why must a parser bounds-check every length taken from the file?',
        choices: [
          'Because hex dumps cannot show lengths',
          'Because lengths and offsets from an untrusted file can point past the buffer',
          'Because Kaitai refuses unchecked parsers',
          'Because endianness changes after a failed check',
        ],
        answer: 1,
        explain: 'Untrusted length fields are a memory-safety hazard. Check before you slice or allocate.',
      },
      {
        id: 'fmt-q5',
        prompt: 'Two candidate layouts both parse one sample. What should you do next?',
        choices: [
          'Pick the layout with more fields',
          'Collect or generate additional samples and keep the layout that explains all of them',
          'Assume the file is encrypted',
          'Stop and publish the first layout',
        ],
        answer: 1,
        explain: 'One sample can under-constrain a format. Additional samples that differ in known ways resolve ambiguity.',
      },
    ],
  },
  {
    slug: 'protocol-re',
    title: 'Protocol Reverse Engineering: PCAPs, TLV, and State Machines',
    level: 'advanced',
    track: 'Protocols',
    minutes: 45,
    summary:
      'Read packet captures, recover framing and TLV layouts, recognize protobuf and gRPC on the wire, and reconstruct the state machine that the client and server actually implement.',
    objectives: [
      'Extract a conversation from a PCAP and separate framing from payload',
      'Recover TLV and length-prefixed message layouts',
      'Recognize protobuf wire types and gRPC over HTTP/2',
      'Build a state machine from observed message sequences and error paths',
    ],
    labIds: ['hex', 'endian', 'strings', 'numbers'],
    blocks: [
      {
        type: 'p',
        text: 'Protocol reverse engineering asks what bytes two programs exchange and what those bytes mean. You capture traffic on a network you operate, or you read a PCAP from a lab exercise. Then you recover framing, field layout, and the state machine. The same structured-format skills from the previous lesson apply, with the extra constraint that messages arrive in order and that either side may reject a message.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Capture only traffic you are allowed to see',
        text: 'Sniff networks you own, lab networks, or engagements with written authorization. Intercepting third-party traffic can be illegal even when the protocol is undocumented. Store PCAPs as sensitive data: they often contain tokens and personal information.',
      },
      {
        type: 'h',
        text: 'From PCAP to conversation',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Isolate one TCP conversation',
        code: `tcpdump -i lo -w lab.pcap port 9000
tshark -r lab.pcap -q -z conv,tcp
tshark -r lab.pcap -Y 'tcp.stream eq 0' -T fields -e frame.number -e ip.src -e tcp.payload
# Follow TCP stream in Wireshark and export the raw bytes`,
      },
      {
        type: 'p',
        text: 'Start with one stream. Note who speaks first, whether messages are text or binary, and whether a length appears at the start of each message. Text protocols often use delimiters such as CRLF. Binary protocols often use a fixed header plus a length. If TCP segmentation splits a message, reassemble the stream before you parse.',
      },
      {
        type: 'h',
        text: 'Framing and TLV',
      },
      {
        type: 'p',
        text: 'TLV means type, length, value. The type tells you how to interpret the value. The length tells you how many bytes the value occupies. Nested TLV is common: a value can itself be a sequence of TLV records. Variants include LT (length then type), fixed-width types, and length fields that count only the value or the whole record. Write down which one the capture supports.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'A teaching TLV message',
        code: `01 00 05 68 65 6c 6c 6f     type=1 length=5 value="hello"
02 00 04 00 00 00 2a        type=2 length=4 value=u32be 42
00 00 00                    type=0 end

Parser rule: read type u8, length u16be, then length bytes.
If type==0, stop. If length overruns the buffer, reject.`,
      },
      {
        type: 'table',
        headers: ['Framing style', 'How you recognize it'],
        rows: [
          ['Delimiter', 'Repeated CRLF or 0x00 between messages'],
          ['Fixed header + length', 'Same first N bytes; a field matches remaining size'],
          ['TLV stream', 'Repeating type/length/value until an end marker or count'],
          ['Counted array', 'A count followed by that many records'],
          ['HTTP', 'Start line, headers, blank line, optional body'],
          ['HTTP/2', 'Binary frames with length, type, flags, stream id'],
        ],
      },
      {
        type: 'h',
        text: 'Protobuf and gRPC recognition',
      },
      {
        type: 'p',
        text: 'Protocol Buffers encode each field as a key followed by a value. The key is a varint: (field_number << 3) | wire_type. Wire type 0 is varint, 1 is 64-bit, 2 is length-delimited, 5 is 32-bit. Length-delimited values cover strings, bytes, and nested messages. You can often recover field numbers and wire types without the .proto file. Field names require the binary, the .proto, or a lot of semantic inference.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Protobuf bytes for field 1, string "hi"',
        code: `0a 02 68 69
# 0a = (1 << 3) | 2   field 1, length-delimited
# 02 = length 2
# 68 69 = "hi"

protoc --decode_raw < payload.bin    # recovers field numbers and wire types`,
      },
      {
        type: 'p',
        text: 'gRPC runs on HTTP/2. Look for the content-type application/grpc or application/grpc+proto, the :path /package.Service/Method, and length-prefixed messages inside DATA frames. Each gRPC message has a 1-byte compressed flag and a 4-byte big-endian length, then the protobuf payload. Trailers carry grpc-status. If you see HTTP/2 plus that 5-byte prefix, you are almost certainly looking at gRPC.',
      },
      {
        type: 'table',
        headers: ['Observation', 'Conclusion'],
        rows: [
          ['HTTP/2, content-type application/grpc', 'gRPC'],
          ['5-byte prefix: flag + big-endian length', 'gRPC message framing'],
          ['Keys that decode as (field<<3)|wire_type', 'Protobuf payload'],
          ['protoc --decode_raw succeeds', 'Protobuf-like encoding'],
          ['JSON over HTTP/1.1', 'Not protobuf; parse as text'],
        ],
      },
      {
        type: 'h',
        text: 'State machines',
      },
      {
        type: 'p',
        text: 'A protocol is a state machine. After a handshake, only some messages are legal. Reconstruct states from the capture: START, after HELLO, after AUTH, READY, ERROR. For each state, list the messages that appear and the messages that cause a disconnect. Error replies are as informative as success replies. The crackme-maze lab is a tiny version of the same skill: recover the accepting path of a state machine from its transition rules.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Recovered state machine for a teaching service',
        code: `START  --HELLO-->  GREETED
GREETED --AUTH ok--> READY
GREETED --AUTH fail--> ERROR
READY  --GET--> READY
READY  --QUIT--> CLOSED
any    --malformed--> ERROR

Illegal in START: GET, QUIT
Illegal in READY: AUTH`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Change one field and recapture',
        text: 'If you control a lab client, send two requests that differ in one field. The bytes that change in the capture are that field. This is the protocol version of the file-format diff trick.',
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Reassembly and encryption',
        text: 'TLS hides the payload. Recover keys from a lab client you control (SSLKEYLOGFILE) rather than trying to break TLS. Also reassemble TCP before parsing; a length field split across segments will fool a naive parser.',
      },
      {
        type: 'p',
        text: 'Practice the byte reading in the hex, endian, strings, and numbers labs. Protocol work is those skills plus ordering and state.',
      },
    ],
    quiz: [
      {
        id: 'proto-q1',
        prompt: 'What does TLV stand for?',
        choices: ['Time, length, version', 'Type, length, value', 'Tag, list, vector', 'Trailer, length, verify'],
        answer: 1,
        explain: 'TLV is type, length, value: a tag, a size, and a payload of that size.',
      },
      {
        id: 'proto-q2',
        prompt: 'A protobuf key byte 0x0A means what?',
        choices: [
          'Field 1, wire type 2 (length-delimited)',
          'Field 2, wire type 1',
          'A gRPC compressed flag',
          'An HTTP/2 SETTINGS frame',
        ],
        answer: 0,
        explain: '0x0A = 10 = (1 << 3) | 2, so field number 1 and wire type 2.',
      },
      {
        id: 'proto-q3',
        prompt: 'Which observation strongly suggests gRPC?',
        choices: [
          'A PE file with UPX sections',
          'HTTP/2 with content-type application/grpc and 5-byte message prefixes',
          'A Mach-O fat header',
          'UART traffic at 115200 8N1',
        ],
        answer: 1,
        explain: 'gRPC uses HTTP/2 and prefixes each message with a compressed flag and a 4-byte big-endian length.',
      },
      {
        id: 'proto-q4',
        prompt: 'Why reassemble a TCP stream before parsing a length-prefixed protocol?',
        choices: [
          'TCP reassembly decrypts TLS',
          'A single message may be split across segments, so a per-packet parser sees truncated lengths',
          'Wireshark cannot display TCP',
          'Protobuf requires UDP',
        ],
        answer: 1,
        explain: 'Framing lives in the byte stream. Segmentation is a transport artifact.',
      },
      {
        id: 'proto-q5',
        prompt: 'What is the purpose of recovering a protocol state machine?',
        choices: [
          'To compute Shannon entropy',
          'To know which messages are legal in each phase and how errors change state',
          'To replace the need for a PCAP',
          'To demangle Rust symbols',
        ],
        answer: 1,
        explain: 'The state machine is the protocol’s control flow. It explains order, errors, and illegal transitions.',
      },
    ],
  },
  {
    slug: 'vuln-research',
    title: 'Vulnerability Research: Bug Classes, Crash Triage, and Sanitizers',
    level: 'advanced',
    track: 'Vulnerability Research',
    minutes: 45,
    summary:
      'Learn the native-code bug classes that matter for defenders, triage crashes from signals and sanitizer reports, and keep the work focused on finding and fixing defects in software you are authorized to test.',
    objectives: [
      'Classify common native bug classes from a crash or a sanitizer report',
      'Triage a crash: signal, faulting address, registers, stack, and reproducibility',
      'Use ASan, UBSan, and related sanitizers as oracles during testing',
      'Write a defensive finding: root cause, impact, and a fix, without turning the report into an exploit recipe',
    ],
    labIds: ['stack', 'x86-stepper', 'calling-conv', 'decompile'],
    blocks: [
      {
        type: 'p',
        text: 'Vulnerability research, done defensively, is the search for defects that violate memory safety, type safety, or trust boundaries. The output is a root cause, a reproduction on a lab build, and a fix. This lesson covers bug classes, crash triage, and sanitizers. It does not teach weaponization, shellcode, or attacks against third-party production systems.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Authorized testing only',
        text: 'Test software you own, lab targets, CTF challenges, or products covered by a bug-bounty or written authorization. Follow disclosure rules. A crash in a lab binary is a finding; using that crash against a system you do not operate is a different act.',
      },
      {
        type: 'h',
        text: 'Bug classes in native code',
      },
      {
        type: 'table',
        headers: ['Class', 'What goes wrong', 'Typical sanitizer or signal'],
        rows: [
          ['Stack buffer overflow', 'Write past a stack array into saved registers or nearby locals', 'ASan stack-buffer-overflow; SIGSEGV'],
          ['Heap buffer overflow', 'Write past a heap allocation', 'ASan heap-buffer-overflow'],
          ['Use after free', 'Access memory after free', 'ASan heap-use-after-free'],
          ['Double free', 'Free the same allocation twice', 'ASan attempting double-free'],
          ['Out-of-bounds read', 'Read past an object; may leak data or crash', 'ASan; sometimes silent'],
          ['Integer overflow', 'Size calculation wraps, then a small allocation is overflowed', 'UBSan; later ASan'],
          ['Format string bug', 'User data used as a printf format', 'Crash or leak; compiler warnings'],
          ['Type confusion', 'Object used as the wrong type', 'Crash; CFI logs'],
          ['Uninitialized read', 'Use of a value that was never written', 'MSan; sometimes UBSan'],
          ['Race / TOCTOU', 'Check and use see different state', 'TSan; flaky crashes'],
        ],
      },
      {
        type: 'diagram',
        id: 'stack-frame',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'A teaching bug: length is trusted without a bounds check',
        code: `void copy_name(const char *src, size_t n) {
    char name[16];
    memcpy(name, src, n);   /* bug: n may exceed sizeof name */
    name[15] = 0;
}`,
      },
      {
        type: 'p',
        text: 'The defensive reading of that function is immediate: n is attacker-controlled, name is 16 bytes, and memcpy does not know the destination size. The fix is to reject n >= sizeof name or to copy at most sizeof name - 1 bytes. You do not need an exploit to know the function is wrong. Sanitizers exist to make that fact loud.',
      },
      {
        type: 'h',
        text: 'Crash triage',
      },
      {
        type: 'p',
        text: 'A crash is a measurement. Record the signal, the faulting instruction, the faulting address, the register state, the stack trace, and the input that caused it. Reproduce it twice. If it does not reproduce, you do not yet have a finding. Distinguish a null dereference (fault address near zero) from a wild pointer (fault address looks like ASCII or a freed heap pattern).',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Triage note for a lab crash',
        code: `input     sha256:...  file crash-017.bin
signal    SIGSEGV
rip       0x5555555551a2  copy_name+0x22
fault     0x00007fffffffe000   (near stack guard / unmapped)
insn      mov [rdi+rcx], al
regs      rcx=0x40  rdi=stack buffer
trace     copy_name <- parse_record <- main
repro     yes, 2/2
class     stack buffer overflow (candidate)
next      rebuild with ASan and confirm`,
      },
      {
        type: 'ol',
        items: [
          'Minimize the input until the crash still reproduces.',
          'Rebuild the lab target with symbols and sanitizers.',
          'Confirm the bug class from the sanitizer report, not from guesswork.',
          'Read the source or the decompiler at the faulting line and identify the missing check.',
          'Write the fix and a regression test that uses the minimized input.',
        ],
      },
      {
        type: 'h',
        text: 'Sanitizers',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Build a lab target with AddressSanitizer and UndefinedBehaviorSanitizer',
        code: `cc -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer \\
   -o lab_parser lab_parser.c
./lab_parser crash-017.bin
# ASan prints the overflow, the allocation site, and the free site if relevant`,
      },
      {
        type: 'table',
        headers: ['Tool', 'Finds'],
        rows: [
          ['ASan', 'Overflows, use-after-free, double-free, some stack bugs'],
          ['UBSan', 'Undefined behavior: overflow, shift, alignment, null'],
          ['MSan', 'Uninitialized reads (Clang, instrumented libraries)'],
          ['TSan', 'Data races'],
          ['LSan', 'Leaks, often bundled with ASan'],
          ['Valgrind Memcheck', 'Similar memory errors without recompilation, slower'],
        ],
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Sanitizers are oracles, not proofs of exploitability',
        text: 'An ASan report proves a memory-safety bug on that build. It does not by itself prove that the bug is reachable in production, or that it has a particular security impact. Impact analysis is a separate, careful step: what data is corrupted, which privilege boundary is crossed, and whether the bug is reachable from an untrusted input.',
      },
      {
        type: 'h',
        text: 'Writing the finding',
      },
      {
        type: 'ul',
        items: [
          'Title: function and bug class.',
          'Affected versions and how you built the lab target.',
          'Root cause: the missing check or the lifetime error.',
          'Reproduction: minimized input and steps, on the lab build.',
          'Impact: crash, data leak, or integrity violation, stated conservatively.',
          'Fix: the bounds check, the ownership change, or the lock.',
          'Regression test: the minimized input must no longer crash.',
        ],
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Keep reports defensive',
        text: 'A good report shows the bug and the fix. It does not include a weaponized payload, a ROP chain, or instructions for attacking a live third-party service. CTF write-ups stay inside the CTF rules of the event.',
      },
      {
        type: 'p',
        text: 'Use the stack and calling-convention labs to read frames and saved registers. Use the x86 stepper to watch a bounds check succeed or fail. Use the decompile lab to recover the missing check from compiler output. Those skills are the daily work of crash triage.',
      },
    ],
    quiz: [
      {
        id: 'vr-q1',
        prompt: 'ASan reports heap-use-after-free. What class of bug is that?',
        choices: [
          'A missing digital signature',
          'A use of memory after it was freed',
          'A YARA false positive',
          'An endianness mismatch',
        ],
        answer: 1,
        explain: 'Use-after-free means a pointer was used after the allocator released the object.',
      },
      {
        id: 'vr-q2',
        prompt: 'What is the first requirement before a crash becomes a finding?',
        choices: [
          'The crash must be weaponized',
          'The crash must reproduce with a recorded input and environment',
          'The crash must occur only on the analyst’s laptop',
          'The crash must disable ASLR',
        ],
        answer: 1,
        explain: 'Reproducibility is the gate. Without it you cannot confirm the bug or the fix.',
      },
      {
        id: 'vr-q3',
        prompt: 'memcpy(name, src, n) into a 16-byte stack buffer, with n taken from the file, is primarily which bug class?',
        choices: [
          'Use after free',
          'Stack buffer overflow if n can exceed 16',
          'A format string bug',
          'A data race',
        ],
        answer: 1,
        explain: 'An unchecked length into a fixed stack buffer is a stack buffer overflow.',
      },
      {
        id: 'vr-q4',
        prompt: 'Which sanitizer is the usual choice for detecting undefined integer overflow?',
        choices: ['ASan only', 'UBSan', 'YARA', 'Detect It Easy'],
        answer: 1,
        explain: 'UndefinedBehaviorSanitizer reports signed overflow and related undefined operations. ASan focuses on memory errors.',
      },
      {
        id: 'vr-q5',
        prompt: 'What belongs in a defensive vulnerability report?',
        choices: [
          'A ROP chain for a production service',
          'Root cause, lab reproduction, impact, fix, and a regression test',
          'The analyst’s private SSH keys',
          'A packed copy of the vendor’s installer',
        ],
        answer: 1,
        explain: 'Defensive reports explain the defect and the fix. Weaponized material is out of scope.',
      },
    ],
  },
  {
    slug: 'binary-exploitation',
    title: 'Binary Exploitation Concepts: Mitigations and Crash Triage',
    level: 'advanced',
    track: 'Binary Exploitation',
    minutes: 45,
    summary:
      'Understand stack and heap memory at a CTF-intro level, learn how NX, ASLR, canaries, and RELRO change what a crash means, and practice defensive triage on intentionally vulnerable teaching binaries.',
    objectives: [
      'Describe stack and heap layout well enough to read a crash in a teaching binary',
      'Explain NX, ASLR, stack canaries, RELRO, and PIE as mitigations',
      'Triage a CTF crash: where it faulted, which mitigation fired, and which bug class is likely',
      'Stay inside CTF and lab rules: intentionally vulnerable targets, no recipes against real software',
    ],
    labIds: ['stack', 'x86-stepper', 'calling-conv', 'patching'],
    blocks: [
      {
        type: 'p',
        text: 'Binary exploitation as a learning subject studies how memory-safety bugs interact with CPU and OS mitigations. In this academy the subject is framed as CTF and defensive engineering. You will learn layout, mitigations, and crash triage. You will not receive recipes for exploiting real software, writing shellcode, or building attack chains against production systems. Intentionally vulnerable teaching binaries and CTF challenges exist so you can see mitigations fail or hold without touching anyone else’s systems.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'CTF and lab targets only',
        text: 'Practice on challenges designed for this purpose: course VMs, pwn.college, and similar CTF platforms, plus binaries you compile yourself with sanitizers off for observation. Do not apply these notes to software or services you are not authorized to test.',
      },
      {
        type: 'h',
        text: 'Stack and heap, as a reader of crashes',
      },
      {
        type: 'diagram',
        id: 'process-memory',
      },
      {
        type: 'p',
        text: 'A process image has a stack that grows toward lower addresses on x86 and ARM, a heap managed by the allocator, memory-mapped libraries, and the program’s own code and data. A stack frame holds locals, saved registers, and the return address. A heap chunk holds user data plus allocator metadata. Memory-safety bugs corrupt one of those regions. Crash triage asks which region was touched and which mitigation noticed.',
      },
      {
        type: 'diagram',
        id: 'stack-frame',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'Teaching binary shape used in intro CTFs',
        code: `void vuln(void) {
    char buf[32];
    gets(buf);          /* intentionally unsafe; CTF teaching only */
}

int main(void) {
    vuln();
    return 0;
}`,
      },
      {
        type: 'p',
        text: 'gets and strcpy are teaching fossils: they do not take a destination size. In a CTF binary they exist so you can observe a crash. In production code they are defects. The defensive action is to replace them with bounded APIs and to compile with stack protection. The stack lab shows how a frame is laid out so you can read a debugger’s backtrace after the crash.',
      },
      {
        type: 'h',
        text: 'Mitigations',
      },
      {
        type: 'table',
        headers: ['Mitigation', 'What it does', 'What a crash may look like'],
        rows: [
          ['NX / DEP / W^X', 'Stack and heap are not executable', 'Fault if execution jumps into data'],
          ['ASLR', 'Randomizes stack, heap, libraries, and often the image base', 'Addresses change every run'],
          ['PIE', 'The main image is loaded at a random base', 'Code addresses change with ASLR'],
          ['Stack canary', 'A secret value before the saved return address; checked on return', 'Abort with "*** stack smashing detected ***"'],
          ['RELRO', 'Hardens the GOT; full RELRO makes it read-only after relocation', 'Writes to the GOT fault'],
          ['FORTIFY', 'Compiler checks some libc calls when sizes are known', 'Abort on detected overflow'],
          ['CFI / CET / PAC', 'Restricts indirect calls and returns', 'Fault on unexpected control transfer'],
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Inspect mitigations on a teaching ELF',
        code: `checksec --file=./lab_vuln          # or:
readelf -l ./lab_vuln | grep GNU_STACK
readelf -d ./lab_vuln | grep -E 'BIND_NOW|FLAGS'
# GNU_STACK RWE means executable stack (NX off)
# BIND_NOW + a read-only GOT indicates full RELRO
cat /proc/sys/kernel/randomize_va_space   # 0 off, 1 conservative, 2 full`,
      },
      {
        type: 'h',
        text: 'How mitigations change triage',
      },
      {
        type: 'ul',
        items: [
          'If the process aborts with a stack-smashing message, a canary check fired. The bug is likely a stack overflow that reached the canary.',
          'If the fault address is the saved return address and NX is on, the crash may be an attempt to execute non-executable memory, or simply a corrupted return to an unmapped page.',
          'If addresses change every run, ASLR is active. Record addresses from one run; do not expect them to match the next.',
          'If a write to the GOT faults, full RELRO may be on. That is the mitigation working.',
          'If ASan reports an overflow on a sanitizer build, you have a cleaner oracle than a raw SIGSEGV.',
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'CTF crash triage card',
        code: `binary     lab_vuln  (intentionally vulnerable teaching ELF)
mitigations NX=on canary=on PIE=on RELRO=full ASLR=on
input      AAAA... (length 80)
result     *** stack smashing detected ***
class      stack overflow reaching the canary
note       canary stopped a corrupted return; fix is a bounds check
next       rebuild with ASan; confirm overflow; patch the source`,
      },
      {
        type: 'h',
        text: 'Heap, at the conceptual level',
      },
      {
        type: 'p',
        text: 'The heap allocator hands out chunks and tracks free chunks in bins or freelists. Heap overflows corrupt adjacent objects or metadata. Use-after-free reuses a dangling pointer. Double free confuses the allocator. From a defensive and CTF-intro view, the important skills are: recognize the bug class from ASan or from allocator abort messages, reproduce it, and fix the lifetime or bounds error. Allocator internals differ across glibc, musl, jemalloc, and Windows; read the abort message and the sanitizer report rather than assuming one layout.',
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'What this lesson will not provide',
        text: 'No shellcode, no ROP chain construction, no ret2libc walkthrough, no heap-feng-shui recipe, and no steps for attacking real software. Those topics appear in specialized CTF courses that stay inside challenge environments. Here the goal is to read mitigations and crashes like a defender.',
      },
      {
        type: 'h',
        text: 'A safe practice loop',
      },
      {
        type: 'ol',
        items: [
          'Compile a teaching binary with different mitigation flags and record checksec output.',
          'Feed it an oversized input in a lab VM and capture the crash or abort.',
          'Classify the result: canary abort, SIGSEGV, ASan report, or clean rejection.',
          'Patch the source with a bounds check and confirm the same input is rejected cleanly.',
          'Write a short triage note. That note is the deliverable.',
        ],
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Mitigations are defense in depth',
        text: 'NX, ASLR, canaries, and RELRO each raise the cost of memory corruption. They do not replace bounds checks. The correct fix for an overflow is still the missing check, not a hope that a canary will always fire.',
      },
      {
        type: 'p',
        text: 'Use the stack and calling-convention labs to read frames. Use the x86 stepper to watch a canary-style check. Use the patching lab to practice changing a teaching binary’s control flow in a CTF setting. Keep every exercise on intentionally vulnerable targets.',
      },
    ],
    quiz: [
      {
        id: 'bx-q1',
        prompt: 'What does NX/DEP enforce?',
        choices: [
          'All files must be signed',
          'Data regions such as the stack and heap are not executable',
          'The GOT is always writable',
          'ASLR is disabled',
        ],
        answer: 1,
        explain: 'NX marks data pages non-executable so a jump into stack or heap data faults.',
      },
      {
        id: 'bx-q2',
        prompt: 'A teaching binary aborts with "*** stack smashing detected ***". What most likely happened?',
        choices: [
          'The PE checksum failed',
          'A stack canary check detected corruption',
          'YARA matched the input',
          'The UART baud rate was wrong',
        ],
        answer: 1,
        explain: 'That message is the classic glibc response to a failed stack-canary check.',
      },
      {
        id: 'bx-q3',
        prompt: 'Why do addresses change between runs when ASLR is enabled?',
        choices: [
          'The compiler reorders functions randomly on each run',
          'The loader randomizes stack, libraries, and often the image base',
          'YARA relocates sections',
          'The canary is stored in the PE header',
        ],
        answer: 1,
        explain: 'ASLR randomizes memory layout. PIE extends that randomization to the main executable.',
      },
      {
        id: 'bx-q4',
        prompt: 'What is the correct fix for an unchecked stack copy in production code?',
        choices: [
          'Disable ASLR',
          'Add a bounds check or use a bounded API',
          'Make the stack executable',
          'Remove the canary so crashes are quieter',
        ],
        answer: 1,
        explain: 'Mitigations are backup. The defect is the missing bounds check.',
      },
      {
        id: 'bx-q5',
        prompt: 'Where should you practice binary-exploitation concepts from this lesson?',
        choices: [
          'On any internet-facing service you can reach',
          'On intentionally vulnerable CTF or course binaries in a lab',
          'On a coworker’s laptop without asking',
          'On production firmware of a device you do not own',
        ],
        answer: 1,
        explain: 'This academy frames exploitation as CTF and lab work on targets designed for practice.',
      },
    ],
  },
]
