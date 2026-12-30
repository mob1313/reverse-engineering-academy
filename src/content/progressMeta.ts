import type { Level } from '../types'

export const lessonSlugsByLevel: Record<Level, string[]> = {
  "beginner": [
    "what-is-re",
    "ethics-and-law",
    "number-systems",
    "memory-model",
    "cpu-and-execution",
    "compilers-linkers-loaders",
    "lab-setup",
    "first-look",
    "intro-x86"
  ],
  "intermediate": [
    "x64-assembly",
    "calling-conventions",
    "arm-aarch64",
    "pe-format",
    "elf-format",
    "macho-format",
    "static-analysis",
    "dynamic-analysis",
    "ghidra",
    "disassemblers",
    "debugging-tools",
    "decompilation",
    "patching",
    "dotnet-java",
    "python-bytecode"
  ],
  "advanced": [
    "riscv",
    "anti-analysis",
    "packers",
    "obfuscation",
    "vm-obfuscators",
    "malware-triage",
    "android-re",
    "ios-re",
    "go-rust",
    "firmware-iot",
    "file-formats",
    "protocol-re",
    "vuln-research",
    "binary-exploitation"
  ],
  "expert": [
    "symbolic-execution",
    "fuzzing",
    "binary-diffing",
    "automation",
    "ai-assisted-re",
    "writing-tools",
    "career-practice"
  ]
}

export const allLessonSlugs = Object.values(lessonSlugsByLevel).flat()

export const allLabIds = [
  "numbers",
  "endian",
  "hex",
  "strings",
  "x86-stepper",
  "arm-stepper",
  "stack",
  "calling-conv",
  "pe-parser",
  "elf-parser",
  "crackme-xor",
  "crackme-serial",
  "crackme-maze",
  "crackme-patch",
  "decompile",
  "match-c",
  "patching",
  "obfuscation",
  "yara",
  "smali"
]
