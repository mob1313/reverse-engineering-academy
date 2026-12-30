export type Resource = {
  title: string
  url: string
  kind: 'tool' | 'practice' | 'book' | 'course' | 'spec'
  blurb: string
}

export const resources: Resource[] = [
  {
    title: 'Ghidra',
    url: 'https://ghidra-sre.org',
    kind: 'tool',
    blurb:
      'NSA’s open-source reverse-engineering suite with disassembly, decompilation, P-code, and scripting. Ghidra 12.2 is the current public release (October 2026, JDK 25). A 12.2.1 change history dated December 2026 lists follow-up fixes; install that build if it is on the official releases page.',
  },
  {
    title: 'IDA Pro',
    url: 'https://hex-rays.com/ida-pro',
    kind: 'tool',
    blurb:
      'Hex-Rays disassembler and decompiler used throughout industry. IDA 9.5 (October 2026) adds Dalvik, TriCore, and Hexagon decompilers plus FLIRT 2.0 signatures.',
  },
  {
    title: 'Hex-Rays documentation',
    url: 'https://docs.hex-rays.com',
    kind: 'spec',
    blurb: 'Official IDA and decompiler manuals, SDK notes, and the IDA 9.5 release notes.',
  },
  {
    title: 'Binary Ninja',
    url: 'https://binary.ninja',
    kind: 'tool',
    blurb:
      'Interactive disassembler with LLIL/MLIL/HLIL and a Python API. Binary Ninja 6.0 “Krypton” shipped in September 2026, with a stability R2 in October.',
  },
  {
    title: 'Binary Ninja documentation',
    url: 'https://docs.binary.ninja',
    kind: 'spec',
    blurb: 'User guide and API docs for Binary Ninja analysis, ILs, and plugins.',
  },
  {
    title: 'radare2',
    url: 'https://rada.re',
    kind: 'tool',
    blurb:
      'Unix-friendly reverse-engineering framework with a command shell, debugger, and ESIL. radare2 6.2.6 “fcn.do” was released on 5 November 2026.',
  },
  {
    title: 'radare2 book',
    url: 'https://book.rada.re',
    kind: 'book',
    blurb: 'The official radare2 documentation covering analysis, debugging, and the r2 command language.',
  },
  {
    title: 'Cutter',
    url: 'https://cutter.re',
    kind: 'tool',
    blurb: 'Qt GUI for Rizin with graph views, decompiler widgets, and a debugger. Cutter 2.5.0 shipped on 30 June 2026 on Rizin 0.9.1.',
  },
  {
    title: 'Rizin',
    url: 'https://rizin.re',
    kind: 'tool',
    blurb: 'Fork of the radare2 analysis engine used by Cutter, with a cleaned-up API and packaging.',
  },
  {
    title: 'x64dbg',
    url: 'https://x64dbg.com',
    kind: 'tool',
    blurb: 'Open-source x64/x32 Windows debugger aimed at reverse engineering and malware analysis.',
  },
  {
    title: 'WinDbg documentation',
    url: 'https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/',
    kind: 'spec',
    blurb: 'Microsoft’s debugger docs for user-mode, kernel, and crash-dump analysis on Windows.',
  },
  {
    title: 'Frida',
    url: 'https://frida.re',
    kind: 'tool',
    blurb:
      'Dynamic instrumentation toolkit for injecting JavaScript into native processes on desktop and mobile. The 17.32.x line, including 17.32.3, shipped in December 2026.',
  },
  {
    title: 'Frida JavaScript API',
    url: 'https://frida.re/docs/javascript-api/',
    kind: 'spec',
    blurb: 'Reference for Interceptor, Stalker, Module, Memory, and the rest of the Frida JS runtime.',
  },
  {
    title: 'angr',
    url: 'https://angr.io',
    kind: 'tool',
    blurb: 'Python binary-analysis platform for CFG recovery, symbolic execution, and vulnerability discovery.',
  },
  {
    title: 'angr documentation',
    url: 'https://docs.angr.io',
    kind: 'spec',
    blurb: 'Guides and API notes for angr projects, simulation managers, and claripy constraints.',
  },
  {
    title: 'Unicorn Engine',
    url: 'https://www.unicorn-engine.org',
    kind: 'tool',
    blurb: 'Lightweight multi-architecture CPU emulator used to run shellcode, unpack stubs, and firmware snippets.',
  },
  {
    title: 'Capstone',
    url: 'https://www.capstone-engine.org',
    kind: 'tool',
    blurb: 'Disassembly framework with bindings for many languages; the usual engine behind custom RE tools.',
  },
  {
    title: 'YARA documentation',
    url: 'https://yara.readthedocs.io',
    kind: 'spec',
    blurb:
      'Language and module reference for writing YARA rules. YARA 4.6.0 was released on 27 October 2026.',
  },
  {
    title: 'YARA source',
    url: 'https://github.com/VirusTotal/yara',
    kind: 'tool',
    blurb: 'VirusTotal’s YARA matcher, CLI, and release artifacts, including the 4.6.0 Windows builds.',
  },
  {
    title: 'YARA-X',
    url: 'https://virustotal.github.io/yara-x/',
    kind: 'tool',
    blurb: 'Rust rewrite of YARA with a compatible rule language and a growing module set.',
  },
  {
    title: 'Detect It Easy',
    url: 'https://github.com/horsicq/Detect-It-Easy',
    kind: 'tool',
    blurb:
      'Packer, compiler, and protector identifier with a signature language. DIE 4.0 shipped in November 2026 with a custom DiE-JS engine.',
  },
  {
    title: 'LIEF',
    url: 'https://lief.re',
    kind: 'tool',
    blurb: 'Library to parse and modify PE, ELF, Mach-O, and Android formats from C++, Python, and Rust.',
  },
  {
    title: 'pwndbg',
    url: 'https://pwndbg.re',
    kind: 'tool',
    blurb: 'GDB plugin that adds context views, heap inspection, checksec, and exploit-development commands.',
  },
  {
    title: 'GEF',
    url: 'https://github.com/hugsy/gef',
    kind: 'tool',
    blurb: 'GDB Enhanced Features: a single-file GDB plugin for registers, memory, and architecture helpers.',
  },
  {
    title: 'pwntools',
    url: 'https://docs.pwntools.com',
    kind: 'tool',
    blurb: 'Python CTF library for tubes, packing, ELF parsing, ROP, and shellcraft.',
  },
  {
    title: 'QEMU',
    url: 'https://www.qemu.org',
    kind: 'tool',
    blurb: 'Full-system and user-mode emulator used to run foreign architectures and instrument firmware.',
  },
  {
    title: 'Compiler Explorer',
    url: 'https://godbolt.org',
    kind: 'tool',
    blurb: 'Interactive compiler output for many languages and ISAs; the fastest way to see how a construct lowers.',
  },
  {
    title: 'capa',
    url: 'https://github.com/mandiant/capa',
    kind: 'tool',
    blurb: 'Mandiant tool that identifies capabilities in executables from a rule set of API and code patterns.',
  },
  {
    title: 'FLOSS',
    url: 'https://github.com/mandiant/flare-floss',
    kind: 'tool',
    blurb: 'Extracts obfuscated, stack, and decoded strings from malware that a plain strings dump misses.',
  },
  {
    title: 'Volatility 3',
    url: 'https://github.com/volatilityfoundation/volatility3',
    kind: 'tool',
    blurb: 'Memory-forensics framework for extracting processes, modules, and artifacts from RAM dumps.',
  },
  {
    title: 'crackmes.one',
    url: 'https://crackmes.one',
    kind: 'practice',
    blurb: 'Community archive of reverse-engineering crackmes across difficulty levels and platforms.',
  },
  {
    title: 'pwn.college',
    url: 'https://pwn.college',
    kind: 'course',
    blurb: 'ASU’s dojo-style program covering architecture, reverse engineering, and binary exploitation.',
  },
  {
    title: 'Microcorruption',
    url: 'https://microcorruption.com',
    kind: 'practice',
    blurb: 'Browser CTF that teaches assembly and debugging on a fictional MSP430 lock architecture.',
  },
  {
    title: 'ROP Emporium',
    url: 'https://ropemporium.com',
    kind: 'practice',
    blurb: 'Graded return-oriented programming challenges for x86, x86-64, ARM, and MIPS.',
  },
  {
    title: 'pwnable.kr',
    url: 'https://pwnable.kr',
    kind: 'practice',
    blurb: 'Wargame of toddler-to-kernel exploitation tasks that force careful binary reading.',
  },
  {
    title: 'Exploit Education',
    url: 'https://exploit.education',
    kind: 'practice',
    blurb: 'Phoenix, Nebula, and Fusion VMs for Linux userland and exploit-mitigation practice.',
  },
  {
    title: 'OverTheWire',
    url: 'https://overthewire.org/wargames/',
    kind: 'practice',
    blurb: 'Wargames including Narnia and Behemoth for memory-corruption and reversing fundamentals.',
  },
  {
    title: 'CTFtime',
    url: 'https://ctftime.org',
    kind: 'practice',
    blurb: 'Calendar, team ratings, and write-up index for capture-the-flag events worldwide.',
  },
  {
    title: 'man7.org Linux man-pages',
    url: 'https://man7.org',
    kind: 'spec',
    blurb: 'Michael Kerrisk’s Linux man-pages, including elf(5), ld.so(8), ptrace(2), and the syscall ABI pages.',
  },
  {
    title: 'Linux Foundation reference specifications',
    url: 'https://refspecs.linuxbase.org',
    kind: 'spec',
    blurb: 'LSB, ELF, and related ABI documents, including the System V ABI PDFs used by Unix toolchains.',
  },
  {
    title: 'System V AMD64 ABI',
    url: 'https://gitlab.com/x86-psABIs/x86-64-ABI',
    kind: 'spec',
    blurb: 'Current psABI sources for the x86-64 System V calling convention, relocations, and object format.',
  },
  {
    title: 'Microsoft x64 calling convention',
    url: 'https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention',
    kind: 'spec',
    blurb: 'Official Microsoft documentation for x64 argument registers, home space, and preservation rules.',
  },
  {
    title: 'PE format',
    url: 'https://learn.microsoft.com/en-us/windows/win32/debug/pe-format',
    kind: 'spec',
    blurb: 'Microsoft’s Portable Executable and COFF specification, including data directories and relocations.',
  },
  {
    title: 'ELF specification',
    url: 'https://refspecs.linuxfoundation.org/elf/elf.pdf',
    kind: 'spec',
    blurb: 'Generic ELF gABI PDF covering headers, sections, segments, symbols, and relocations.',
  },
  {
    title: 'AAPCS64',
    url: 'https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst',
    kind: 'spec',
    blurb: 'Arm’s Procedure Call Standard for the 64-bit architecture: registers, stacks, and argument passing.',
  },
  {
    title: 'DWARF standard',
    url: 'https://dwarfstd.org',
    kind: 'spec',
    blurb: 'Official DWARF debugging-format specifications used by ELF toolchains and many decompilers.',
  },
  {
    title: 'GDB documentation',
    url: 'https://sourceware.org/gdb/current/onlinedocs/gdb.html/',
    kind: 'spec',
    blurb: 'Current GNU GDB manual for breakpoints, examine commands, Python scripting, and remote debugging.',
  },
  {
    title: 'x86 instruction reference',
    url: 'https://www.felixcloutier.com/x86/',
    kind: 'spec',
    blurb: 'Browsable Intel SDM instruction pages for looking up opcodes, flags, and operand encodings.',
  },
  {
    title: 'Practical Binary Analysis',
    url: 'https://practicalbinaryanalysis.com',
    kind: 'book',
    blurb: 'Dennis Andriesse’s book on binary formats, disassembly, instrumentation, and taint analysis.',
  },
  {
    title: 'Reverse Engineering for Beginners',
    url: 'https://beginners.re',
    kind: 'book',
    blurb: 'Dennis Yurichev’s free book of compiled C/C++ patterns across x86, ARM, MIPS, and more.',
  },
  {
    title: 'Practical Malware Analysis',
    url: 'https://nostarch.com/malware',
    kind: 'book',
    blurb: 'Sikorski and Honig’s lab-driven introduction to static and dynamic malware reverse engineering.',
  },
  {
    title: 'The Ghidra Book',
    url: 'https://nostarch.com/ghidrabook',
    kind: 'book',
    blurb: 'No Starch Press guide to Ghidra projects, analysis, decompilation, and scripting.',
  },
  {
    title: 'Reverse Engineering Stack Exchange',
    url: 'https://reverseengineering.stackexchange.com',
    kind: 'course',
    blurb: 'Q&A site for disassembly, unpacking, file formats, and tool-specific reverse-engineering problems.',
  },
  {
    title: 'Malware Unicorn workshops',
    url: 'https://www.malwareunicorn.org',
    kind: 'course',
    blurb: 'Free reverse-engineering and malware workshops with slides, VMs, and lab binaries.',
  },
  {
    title: 'MITRE ATT&CK',
    url: 'https://attack.mitre.org',
    kind: 'spec',
    blurb: 'Knowledge base of adversary tactics and techniques used to label malware behavior after reversing.',
  },
  {
    title: 'Sysinternals',
    url: 'https://learn.microsoft.com/en-us/sysinternals/',
    kind: 'tool',
    blurb: 'Process Monitor, Process Explorer, and related Windows utilities for dynamic triage before a debugger.',
  },
]
