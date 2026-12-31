import type { LabMeta } from '../types'

export const labs: LabMeta[] = [
  { id: 'numbers', title: 'Number Systems Workbench', level: 'beginner', minutes: 12, summary: 'Convert between binary, decimal, hex, and two’s complement while watching bit patterns change.', skills: ['hex', 'bits'], xp: 60 },
  { id: 'endian', title: 'Endianness Lab', level: 'beginner', minutes: 10, summary: 'Flip little-endian and big-endian layouts of the same integer and see why dumps look “backwards”.', skills: ['endian', 'memory'], xp: 60 },
  { id: 'hex', title: 'Hex Viewer & Editor', level: 'beginner', minutes: 15, summary: 'Inspect and patch a byte buffer, decode ASCII, and hunt for hidden strings.', skills: ['hex', 'patching'], xp: 80 },
  { id: 'strings', title: 'Strings & Entropy', level: 'beginner', minutes: 12, summary: 'Extract printable strings from a sample blob and estimate whether a region looks packed.', skills: ['triage'], xp: 70 },
  { id: 'x86-stepper', title: 'x86-64 Stepper', level: 'beginner', minutes: 20, summary: 'Assemble a teaching subset of x86-64 and single-step registers, flags, stack, and memory.', skills: ['assembly', 'debug'], xp: 100 },
  { id: 'arm-stepper', title: 'AArch64 Stepper', level: 'intermediate', minutes: 20, summary: 'Step a compact AArch64 program and watch x-registers, NZCV flags, and memory.', skills: ['ARM', 'assembly'], xp: 100 },
  { id: 'stack', title: 'Stack Frame Visualizer', level: 'intermediate', minutes: 15, summary: 'Push arguments, save rbp, and watch a frame appear and disappear.', skills: ['stack', 'ABI'], xp: 80 },
  { id: 'calling-conv', title: 'Calling Convention Drill', level: 'intermediate', minutes: 12, summary: 'Map C arguments onto System V, Microsoft x64, and AAPCS64 registers.', skills: ['ABI'], xp: 80 },
  { id: 'pe-parser', title: 'PE Header Parser', level: 'intermediate', minutes: 18, summary: 'Walk a teaching PE32+ image: MZ, e_lfanew, COFF, optional header, and sections.', skills: ['PE'], xp: 100 },
  { id: 'elf-parser', title: 'ELF Header Parser', level: 'intermediate', minutes: 18, summary: 'Parse a teaching ELF64 PIE: header, program headers, and interpreter strings.', skills: ['ELF'], xp: 100 },
  { id: 'crackme-xor', title: 'Crackme: Gatekeeper XOR', level: 'beginner', minutes: 15, summary: 'Reverse a XOR password check in a self-authored listing and recover the flag.', skills: ['crackme'], xp: 120 },
  { id: 'crackme-serial', title: 'Crackme: Serial Checksum', level: 'intermediate', minutes: 15, summary: 'Defeat a weak checksum serial with arithmetic, not brute force.', skills: ['crackme'], xp: 120 },
  { id: 'crackme-maze', title: 'Crackme: State Machine', level: 'intermediate', minutes: 15, summary: 'Trace an accepting path through a tiny finite-state checker.', skills: ['crackme'], xp: 120 },
  { id: 'crackme-patch', title: 'Crackme: Patch the Jump', level: 'intermediate', minutes: 12, summary: 'Identify the failing conditional jump and propose a safe teaching patch.', skills: ['patching'], xp: 120 },
  { id: 'decompile', title: 'Decompile the Snippet', level: 'intermediate', minutes: 15, summary: 'Read compiler-shaped assembly and recover the original C.', skills: ['decompile'], xp: 90 },
  { id: 'match-c', title: 'Match Assembly to C', level: 'intermediate', minutes: 12, summary: 'Pair short C functions with the assembly a compiler would emit.', skills: ['decompile'], xp: 90 },
  { id: 'patching', title: 'Byte Patching Range', level: 'intermediate', minutes: 12, summary: 'Patch a compare-and-jump sequence in a hex editor and explain the new control flow.', skills: ['patching'], xp: 90 },
  { id: 'obfuscation', title: 'Opaque Predicate Puzzle', level: 'advanced', minutes: 15, summary: 'Simplify a junk-filled condition and recover the real branch.', skills: ['obfuscation'], xp: 110 },
  { id: 'yara', title: 'Write a YARA Rule', level: 'advanced', minutes: 15, summary: 'Draft a YARA 4.6 rule that matches a teaching sample without flagging clean files.', skills: ['YARA', 'triage'], xp: 100 },
  { id: 'smali', title: 'Read Smali', level: 'advanced', minutes: 15, summary: 'Follow a tiny Android method in smali and recover the Java-level check.', skills: ['Android'], xp: 100 },
  { id: 'wasm-reader', title: 'WebAssembly Bytecode Reader', level: 'advanced', minutes: 15, summary: 'Inspect .wasm binary sections, trace stack-machine bytecode, and solve an exported check(i32).', skills: ['Wasm', 'bytecode'], xp: 110 },
  { id: 'ioctl-dispatch', title: 'Windows Driver IOCTL & IRP Dispatch', level: 'expert', minutes: 18, summary: 'Decode 32-bit CTL_CODE bitfields and diagnose a METHOD_NEITHER IRP_MJ_DEVICE_CONTROL vulnerability.', skills: ['Windows Kernel', 'IOCTL'], xp: 130 },
  { id: 'uart-boot', title: 'UART Baud-Rate & Boot Log', level: 'expert', minutes: 15, summary: 'Tune serial framing to lock onto an embedded U-Boot console and extract the SquashFS rootfs offset.', skills: ['Hardware', 'UART'], xp: 120 },
]

export function labById(id: string) {
  return labs.find((lab) => lab.id === id)
}
