# REFORGE Academy

A complete, browser-based reverse engineering curriculum from first principles to expert analysis.

## What is included

- 45 lessons across Beginner, Intermediate, Advanced, and Expert
- 20 interactive labs: x86-64 and AArch64 steppers, hex editor, PE/ELF parsers, crackmes, decompilation drills, YARA, and smali
- Quizzes after every lesson
- Glossary, cheat sheets, and curated resources current as of late 2026
- Progress, XP, and badges stored in `localStorage`

All crackmes and sample binaries are self-authored teaching artifacts. Practice only on software you own or are authorized to analyze.

## Run

```bash
npm install
npm run dev
```

## Test

```bash
npm test
npm run build
```

## Curriculum map

1. **Beginner** — what RE is, ethics, number systems, memory, CPUs, compilers/linkers/loaders, lab setup, triage, intro x86
2. **Intermediate** — x64, calling conventions, AArch64, PE/ELF/Mach-O, static and dynamic analysis, Ghidra, IDA/Binary Ninja/radare2, debuggers, decompilation, patching, .NET/Java, Python bytecode
3. **Advanced** — RISC-V, anti-analysis, packers, obfuscation, VM protectors, malware triage, Android, iOS, Go/Rust, firmware, file formats, protocols, vulnerability research, CTF exploitation intro
4. **Expert** — symbolic execution, fuzzing, binary diffing, automation, AI-assisted RE, writing tools, career and practice
