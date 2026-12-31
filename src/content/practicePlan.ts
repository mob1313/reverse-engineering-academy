import type { Level } from '../types'

export type PlanResource = { label: string; url: string }

export type PlanWeek = {
  week: number
  quarter: 1 | 2 | 3 | 4
  level: Level
  title: string
  focus: string
  siteLessons: string[]
  siteLabs: string[]
  outsideResources: PlanResource[]
  milestone: string
}

export const practicePlan: PlanWeek[] = [
  {
    "week": 1,
    "quarter": 1,
    "level": "beginner",
    "title": "Orientation, Ethics & Binary Mindset",
    "focus": "Understand what RE is, legal boundaries, and set up an isolated lab VM.",
    "siteLessons": [
      "what-is-re",
      "ethics-and-law",
      "lab-setup"
    ],
    "siteLabs": [
      "numbers"
    ],
    "outsideResources": [
      {
        "label": "Beginners.re Book",
        "url": "https://beginners.re"
      },
      {
        "label": "OpenSecurityTraining2",
        "url": "https://ost2.fyi"
      }
    ],
    "milestone": "Snapshot a clean Linux analysis VM and complete Number Systems Workbench."
  },
  {
    "week": 2,
    "quarter": 1,
    "level": "beginner",
    "title": "Bits, Hex, Two’s Complement & Endianness",
    "focus": "Build fluency reading raw hex dumps and little-endian integers.",
    "siteLessons": [
      "number-systems",
      "memory-model"
    ],
    "siteLabs": [
      "endian",
      "hex"
    ],
    "outsideResources": [
      {
        "label": "pwn.college Fundamentals",
        "url": "https://pwn.college"
      }
    ],
    "milestone": "Convert 32-bit hex values and patch bytes in the Hex Viewer lab without a calculator."
  },
  {
    "week": 3,
    "quarter": 1,
    "level": "beginner",
    "title": "CPU Execution & Build Pipeline",
    "focus": "Connect C source code to preprocessed, compiled, assembled, and linked machine code.",
    "siteLessons": [
      "cpu-and-execution",
      "compilers-linkers-loaders"
    ],
    "siteLabs": [
      "strings"
    ],
    "outsideResources": [
      {
        "label": "OST2 Architecture 1001",
        "url": "https://ost2.fyi"
      }
    ],
    "milestone": "Compile a 20-line C program with -O0 and -O2 and compare objdump output."
  },
  {
    "week": 4,
    "quarter": 1,
    "level": "beginner",
    "title": "First Triage & Intro x86",
    "focus": "Run static triage (file, strings, entropy) and step your first x86 instructions.",
    "siteLessons": [
      "first-look",
      "intro-x86"
    ],
    "siteLabs": [
      "x86-stepper"
    ],
    "outsideResources": [
      {
        "label": "OverTheWire Wargames",
        "url": "https://overthewire.org/wargames/"
      }
    ],
    "milestone": "Single-step the x86-64 stepper to completion and document every flag change."
  },
  {
    "week": 5,
    "quarter": 1,
    "level": "beginner",
    "title": "Your First Crackmes",
    "focus": "Apply x86 reading skills to self-authored and beginner external crackmes.",
    "siteLessons": [
      "intro-x86"
    ],
    "siteLabs": [
      "crackme-xor"
    ],
    "outsideResources": [
      {
        "label": "crackmes.one (Difficulty 1)",
        "url": "https://crackmes.one"
      },
      {
        "label": "picoCTF Archive (GitHub)",
        "url": "https://github.com/picoCTF"
      }
    ],
    "milestone": "Solve Gatekeeper XOR + 3 level-1 crackmes from crackmes.one."
  },
  {
    "week": 6,
    "quarter": 1,
    "level": "beginner",
    "title": "Beginner Capstone Week",
    "focus": "Synthesize weeks 1–5 into a complete triage & keygen report.",
    "siteLessons": [
      "first-look",
      "intro-x86"
    ],
    "siteLabs": [
      "hex",
      "crackme-xor"
    ],
    "outsideResources": [
      {
        "label": "Beginners.re Exercises",
        "url": "https://beginners.re"
      }
    ],
    "milestone": "Complete the Beginner Capstone (Binary Triage & Keygen Report)."
  },
  {
    "week": 7,
    "quarter": 1,
    "level": "intermediate",
    "title": "x86-64 Deep Dive & Stack Frames",
    "focus": "Master RIP-relative addressing, prologue/epilogue idioms, and local variable layouts.",
    "siteLessons": [
      "x64-assembly",
      "calling-conventions"
    ],
    "siteLabs": [
      "stack",
      "calling-conv"
    ],
    "outsideResources": [
      {
        "label": "OST2 x86-64 Assembly",
        "url": "https://ost2.fyi"
      }
    ],
    "milestone": "Complete Stack Frame Visualizer and Calling Convention Drill at 100%."
  },
  {
    "week": 8,
    "quarter": 1,
    "level": "intermediate",
    "title": "AArch64 Assembly Fluency",
    "focus": "Read ARM64 listings, condition flags (NZCV), and AAPCS64 register conventions.",
    "siteLessons": [
      "arm-aarch64"
    ],
    "siteLabs": [
      "arm-stepper"
    ],
    "outsideResources": [
      {
        "label": "pwn.college Computing 101",
        "url": "https://pwn.college"
      }
    ],
    "milestone": "Complete the AArch64 Stepper lab and cross-compile/read an ARM64 C function."
  },
  {
    "week": 9,
    "quarter": 1,
    "level": "intermediate",
    "title": "PE32+ Executable Format",
    "focus": "Parse DOS headers, COFF, Optional Header, sections, and Import Address Tables.",
    "siteLessons": [
      "pe-format"
    ],
    "siteLabs": [
      "pe-parser"
    ],
    "outsideResources": [
      {
        "label": "LIEF Format Docs",
        "url": "https://lief.re"
      }
    ],
    "milestone": "Complete PE Header Parser and write a 15-line Python LIEF script listing imports."
  },
  {
    "week": 10,
    "quarter": 1,
    "level": "intermediate",
    "title": "ELF64 & Mach-O Formats",
    "focus": "Compare ELF program/section headers, PLT/GOT, and Apple Mach-O load commands.",
    "siteLessons": [
      "elf-format",
      "macho-format"
    ],
    "siteLabs": [
      "elf-parser"
    ],
    "outsideResources": [
      {
        "label": "LIEF ELF/Mach-O Docs",
        "url": "https://lief.re"
      }
    ],
    "milestone": "Complete ELF Header Parser and map PLT->GOT resolution in a test binary."
  },
  {
    "week": 11,
    "quarter": 1,
    "level": "intermediate",
    "title": "Static vs Dynamic Analysis Loop",
    "focus": "Combine reading disassembly with setting surgical debugger breakpoints.",
    "siteLessons": [
      "static-analysis",
      "dynamic-analysis"
    ],
    "siteLabs": [
      "crackme-serial"
    ],
    "outsideResources": [
      {
        "label": "pwn.college Reverse Engineering",
        "url": "https://pwn.college"
      }
    ],
    "milestone": "Solve Serial Checksum algebraically and verify intermediate values in GDB."
  },
  {
    "week": 12,
    "quarter": 1,
    "level": "intermediate",
    "title": "Ghidra 12.2 Mastery",
    "focus": "Use Ghidra’s decompiler, Data Type Manager, XREFs, and struct recovery.",
    "siteLessons": [
      "ghidra",
      "decompilation"
    ],
    "siteLabs": [
      "decompile",
      "match-c"
    ],
    "outsideResources": [
      {
        "label": "Ghidra Official Site",
        "url": "https://ghidra-sre.org"
      }
    ],
    "milestone": "Recover clean C structs for a stripped binary in Ghidra."
  },
  {
    "week": 13,
    "quarter": 1,
    "level": "intermediate",
    "title": "Q1 Review & Crackme Sprint",
    "focus": "Consolidate Q1 skills across 5 fresh binaries without peeking at solutions.",
    "siteLessons": [
      "disassemblers"
    ],
    "siteLabs": [
      "crackme-maze"
    ],
    "outsideResources": [
      {
        "label": "crackmes.one (Difficulty 2)",
        "url": "https://crackmes.one"
      }
    ],
    "milestone": "Solve State Machine + 5 difficulty-2 crackmes and write short notes for each."
  },
  {
    "week": 14,
    "quarter": 2,
    "level": "intermediate",
    "title": "Debuggers: GDB, LLDB, x64dbg",
    "focus": "Master watchpoints, conditional breakpoints, and memory dumping.",
    "siteLessons": [
      "debugging-tools"
    ],
    "siteLabs": [
      "crackme-patch"
    ],
    "outsideResources": [
      {
        "label": "OST2 Debuggers",
        "url": "https://ost2.fyi"
      }
    ],
    "milestone": "Use hardware watchpoints to find where a license flag is mutated in memory."
  },
  {
    "week": 15,
    "quarter": 2,
    "level": "intermediate",
    "title": "Binary Patching & Control Flow Edits",
    "focus": "Patch instructions safely, preserve stack balance, and test patched outputs.",
    "siteLessons": [
      "patching"
    ],
    "siteLabs": [
      "patching"
    ],
    "outsideResources": [
      {
        "label": "crackmes.one Patching",
        "url": "https://crackmes.one"
      }
    ],
    "milestone": "Complete Byte Patching Range and patch two local test binaries cleanly."
  },
  {
    "week": 16,
    "quarter": 2,
    "level": "intermediate",
    "title": "Managed Runtimes: .NET & Java",
    "focus": "Decompile CIL/MSIL and JVM bytecode with dnSpyEx/ILSpy and jadx.",
    "siteLessons": [
      "dotnet-java"
    ],
    "siteLabs": [
      "smali"
    ],
    "outsideResources": [
      {
        "label": "Flare-On Archive",
        "url": "https://flare-on.com"
      }
    ],
    "milestone": "Decompile a .NET or Java crackme from a past Flare-On challenge."
  },
  {
    "week": 17,
    "quarter": 2,
    "level": "intermediate",
    "title": "Python Bytecode & Packaged Scripts",
    "focus": "Unpack PyInstaller bundles and read Python 3.12/3.13 bytecode with dis.",
    "siteLessons": [
      "python-bytecode"
    ],
    "siteLabs": [
      "strings"
    ],
    "outsideResources": [
      {
        "label": "Flare-On Archive",
        "url": "https://flare-on.com"
      }
    ],
    "milestone": "Extract and reverse a PyInstaller-packed teaching challenge."
  },
  {
    "week": 18,
    "quarter": 2,
    "level": "intermediate",
    "title": "Intermediate Capstone Week",
    "focus": "Execute the full Intermediate Capstone from triage to struct recovery and patch.",
    "siteLessons": [
      "decompilation",
      "patching"
    ],
    "siteLabs": [
      "pe-parser",
      "yara"
    ],
    "outsideResources": [
      {
        "label": "YARA Documentation",
        "url": "https://yara.readthedocs.io/en/stable/"
      }
    ],
    "milestone": "Complete the Intermediate Capstone (Protocol & Binary Patch Audit)."
  },
  {
    "week": 19,
    "quarter": 2,
    "level": "advanced",
    "title": "RISC-V & Embedded ISAs",
    "focus": "Transfer assembly reading skills to RV64GC and MSP430 embedded targets.",
    "siteLessons": [
      "riscv"
    ],
    "siteLabs": [
      "arm-stepper"
    ],
    "outsideResources": [
      {
        "label": "Microcorruption Embedded CTF",
        "url": "https://microcorruption.com"
      }
    ],
    "milestone": "Clear the first 5 levels of Microcorruption."
  },
  {
    "week": 20,
    "quarter": 2,
    "level": "advanced",
    "title": "Anti-Debugging & Anti-VM Techniques",
    "focus": "Spot PEB checks, timing traps, ptrace self-attach, and exception tricks.",
    "siteLessons": [
      "anti-analysis"
    ],
    "siteLabs": [
      "obfuscation"
    ],
    "outsideResources": [
      {
        "label": "MalwareUnicorn RE101",
        "url": "https://malwareunicorn.org"
      }
    ],
    "milestone": "Catalog 6 anti-debug checks and practice bypassing them cleanly in a debugger."
  },
  {
    "week": 21,
    "quarter": 2,
    "level": "advanced",
    "title": "Packers & Manual Unpacking",
    "focus": "Understand UPX, custom stubs, entropy spikes, OEP finding, and IAT reconstruction.",
    "siteLessons": [
      "packers"
    ],
    "siteLabs": [
      "strings",
      "pe-parser"
    ],
    "outsideResources": [
      {
        "label": "MalwareUnicorn RE102",
        "url": "https://malwareunicorn.org"
      }
    ],
    "milestone": "Pack a self-compiled binary with UPX and manually unpack it to OEP in a debugger."
  },
  {
    "week": 22,
    "quarter": 2,
    "level": "advanced",
    "title": "Code Obfuscation & Control-Flow Flattening",
    "focus": "Recognize opaque predicates, bogus control flow, and string encryption.",
    "siteLessons": [
      "obfuscation"
    ],
    "siteLabs": [
      "obfuscation"
    ],
    "outsideResources": [
      {
        "label": "pwn.college Program Security",
        "url": "https://pwn.college"
      }
    ],
    "milestone": "Complete Opaque Predicate Puzzle and simplify a flattened function in Ghidra."
  },
  {
    "week": 23,
    "quarter": 2,
    "level": "advanced",
    "title": "VM-Based Obfuscators",
    "focus": "Identify virtual instruction pointers, handler tables, and bytecode fetch-decode loops.",
    "siteLessons": [
      "vm-obfuscators"
    ],
    "siteLabs": [
      "crackme-maze"
    ],
    "outsideResources": [
      {
        "label": "Flare-On Archive",
        "url": "https://flare-on.com"
      }
    ],
    "milestone": "Write a 40-line Python disassembler for a tiny custom bytecode VM."
  },
  {
    "week": 24,
    "quarter": 2,
    "level": "advanced",
    "title": "Safe Malware Triage & YARA 4.6",
    "focus": "Triage samples safely in isolated VMs and author high-signal YARA rules.",
    "siteLessons": [
      "malware-triage"
    ],
    "siteLabs": [
      "yara"
    ],
    "outsideResources": [
      {
        "label": "YARA Documentation",
        "url": "https://yara.readthedocs.io/en/stable/"
      }
    ],
    "milestone": "Write 3 YARA rules with zero false positives against /usr/bin."
  },
  {
    "week": 25,
    "quarter": 2,
    "level": "advanced",
    "title": "OS Mitigations & Hardening",
    "focus": "Master ASLR, RELRO, canaries, Intel CET, ARM64 PAC/MTE, and sandboxes.",
    "siteLessons": [
      "os-mitigations"
    ],
    "siteLabs": [
      "elf-parser",
      "stack"
    ],
    "outsideResources": [
      {
        "label": "ROP Emporium",
        "url": "https://ropemporium.com"
      }
    ],
    "milestone": "Audit mitigation flags across 10 system binaries and complete 2 ROP Emporium challenges."
  },
  {
    "week": 26,
    "quarter": 2,
    "level": "advanced",
    "title": "Q2 CTF Weekend & Retrospective",
    "focus": "Compete in a weekend CTF reversing category and publish two writeups.",
    "siteLessons": [
      "binary-exploitation"
    ],
    "siteLabs": [
      "yara",
      "obfuscation"
    ],
    "outsideResources": [
      {
        "label": "CTFtime Upcoming Events",
        "url": "https://ctftime.org"
      }
    ],
    "milestone": "Solve at least 3 RE challenges in a live or archived CTF and publish clean notes."
  },
  {
    "week": 27,
    "quarter": 3,
    "level": "advanced",
    "title": "Android RE: DEX, Smali & Native JNI",
    "focus": "Unpack APKs, read Smali, and trace Java-to-JNI native library calls.",
    "siteLessons": [
      "android-re"
    ],
    "siteLabs": [
      "smali"
    ],
    "outsideResources": [
      {
        "label": "Frida Official Docs",
        "url": "https://frida.re"
      }
    ],
    "milestone": "Complete the Smali lab and trace a JNI method in an open-source sample APK."
  },
  {
    "week": 28,
    "quarter": 3,
    "level": "advanced",
    "title": "iOS, Swift & Objective-C RE",
    "focus": "Navigate Mach-O __objc_* and __swift5_* sections, objc_msgSend, and swiftcc.",
    "siteLessons": [
      "ios-re",
      "swift-objc-re"
    ],
    "siteLabs": [
      "arm-stepper"
    ],
    "outsideResources": [
      {
        "label": "Frida ObjC API",
        "url": "https://frida.re"
      }
    ],
    "milestone": "Demangle Swift symbols and map an Objective-C class hierarchy from a Mach-O binary."
  },
  {
    "week": 29,
    "quarter": 3,
    "level": "advanced",
    "title": "Go & Rust Binary Reversing",
    "focus": "Deal with pclntab, Go calling conventions, Rust monomorphization, and slice layouts.",
    "siteLessons": [
      "go-rust"
    ],
    "siteLabs": [
      "elf-parser"
    ],
    "outsideResources": [
      {
        "label": "Ghidra Official Site",
        "url": "https://ghidra-sre.org"
      }
    ],
    "milestone": "Compile small Go and Rust binaries, strip them, and recover user functions in Ghidra."
  },
  {
    "week": 30,
    "quarter": 3,
    "level": "advanced",
    "title": "WebAssembly Bytecode & Linear Memory",
    "focus": "Disassemble .wasm sections, trace stack operations, and extract Data segments.",
    "siteLessons": [
      "webassembly-re"
    ],
    "siteLabs": [
      "wasm-reader"
    ],
    "outsideResources": [
      {
        "label": "WebAssembly Core Spec",
        "url": "https://webassembly.github.io/spec/core/"
      }
    ],
    "milestone": "Complete the WebAssembly Bytecode Reader lab and reverse a C-to-Wasm crackme."
  },
  {
    "week": 31,
    "quarter": 3,
    "level": "advanced",
    "title": "Custom File Formats & Parsers",
    "focus": "Reverse undocumented binary containers, TLV structures, and checksums.",
    "siteLessons": [
      "file-formats"
    ],
    "siteLabs": [
      "hex"
    ],
    "outsideResources": [
      {
        "label": "Beginners.re",
        "url": "https://beginners.re"
      }
    ],
    "milestone": "Write a Python parser for a custom binary file format recovered from a sample."
  },
  {
    "week": 32,
    "quarter": 3,
    "level": "advanced",
    "title": "Network Protocol Reverse Engineering",
    "focus": "Combine packet captures with binary analysis to recover framing and encryption.",
    "siteLessons": [
      "protocol-re"
    ],
    "siteLabs": [
      "decompile"
    ],
    "outsideResources": [
      {
        "label": "Frida Network Hooking",
        "url": "https://frida.re"
      }
    ],
    "milestone": "Hook SSL_write / send on a test app with Frida to inspect plaintext messages."
  },
  {
    "week": 33,
    "quarter": 3,
    "level": "advanced",
    "title": "Embedded Firmware Extraction",
    "focus": "Identify bootloaders, kernels, SquashFS/UBIFS, and entropy regions in flash images.",
    "siteLessons": [
      "firmware-iot"
    ],
    "siteLabs": [
      "uart-boot",
      "strings"
    ],
    "outsideResources": [
      {
        "label": "QEMU Documentation",
        "url": "https://www.qemu.org"
      }
    ],
    "milestone": "Complete the UART Boot Log lab and carve a sample firmware image."
  },
  {
    "week": 34,
    "quarter": 3,
    "level": "advanced",
    "title": "Firmware Emulation with QEMU",
    "focus": "Run ARM/MIPS user-mode binaries in chroot and debug with gdb-multiarch.",
    "siteLessons": [
      "firmware-emulation"
    ],
    "siteLabs": [
      "arm-stepper"
    ],
    "outsideResources": [
      {
        "label": "QEMU Documentation",
        "url": "https://www.qemu.org"
      }
    ],
    "milestone": "Boot a cross-compiled ARM Linux binary under qemu-arm-static and attach GDB."
  },
  {
    "week": 35,
    "quarter": 3,
    "level": "advanced",
    "title": "Scripted Emulation with Qiling & Unicorn",
    "focus": "Hook missing NVRAM APIs, syscalls, and crypto functions in Python.",
    "siteLessons": [
      "firmware-emulation"
    ],
    "siteLabs": [
      "uart-boot"
    ],
    "outsideResources": [
      {
        "label": "Qiling Framework",
        "url": "https://qiling.io"
      },
      {
        "label": "Unicorn Engine",
        "url": "https://www.unicorn-engine.org"
      }
    ],
    "milestone": "Write a Qiling script that hooks a target function and logs decrypted buffers."
  },
  {
    "week": 36,
    "quarter": 3,
    "level": "advanced",
    "title": "Vulnerability Research Methodology",
    "focus": "Hunt integer overflows, type confusion, UAF, and parser boundary bugs systematically.",
    "siteLessons": [
      "vuln-research"
    ],
    "siteLabs": [
      "stack"
    ],
    "outsideResources": [
      {
        "label": "Google Project Zero Blog",
        "url": "https://googleprojectzero.blogspot.com"
      },
      {
        "label": "Exploit Education",
        "url": "https://exploit.education"
      }
    ],
    "milestone": "Read 3 Project Zero root-cause analyses and summarize the exact bug primitives."
  },
  {
    "week": 37,
    "quarter": 3,
    "level": "advanced",
    "title": "Memory Corruption & Mitigation Labs",
    "focus": "Understand how bugs interact with ASLR, canaries, and heap allocators.",
    "siteLessons": [
      "binary-exploitation",
      "os-mitigations"
    ],
    "siteLabs": [
      "stack",
      "elf-parser"
    ],
    "outsideResources": [
      {
        "label": "pwn.college",
        "url": "https://pwn.college"
      },
      {
        "label": "Exploit Education",
        "url": "https://exploit.education"
      }
    ],
    "milestone": "Complete 4 structured exercises on Exploit Education or pwn.college."
  },
  {
    "week": 38,
    "quarter": 3,
    "level": "advanced",
    "title": "Advanced Capstone Week (Part 1)",
    "focus": "Extract, triage, and emulate your Advanced Capstone target.",
    "siteLessons": [
      "firmware-emulation",
      "webassembly-re"
    ],
    "siteLabs": [
      "wasm-reader",
      "uart-boot"
    ],
    "outsideResources": [
      {
        "label": "Qiling Framework",
        "url": "https://qiling.io"
      }
    ],
    "milestone": "Deliver working emulation harness and mitigation inventory."
  },
  {
    "week": 39,
    "quarter": 3,
    "level": "advanced",
    "title": "Advanced Capstone Week (Part 2)",
    "focus": "Finish deobfuscation, defensive triage report, and Q3 review.",
    "siteLessons": [
      "obfuscation",
      "vuln-research"
    ],
    "siteLabs": [
      "obfuscation"
    ],
    "outsideResources": [
      {
        "label": "Flare-On Archive",
        "url": "https://flare-on.com"
      }
    ],
    "milestone": "Complete the Advanced Capstone (Obfuscated Cross-Platform & Firmware Investigation)."
  },
  {
    "week": 40,
    "quarter": 4,
    "level": "expert",
    "title": "Windows Kernel & Driver RE (Part 1)",
    "focus": "Master DriverEntry, DEVICE_OBJECT, IRPs, and CTL_CODE bitfields.",
    "siteLessons": [
      "windows-kernel-re"
    ],
    "siteLabs": [
      "ioctl-dispatch",
      "pe-parser"
    ],
    "outsideResources": [
      {
        "label": "Microsoft Windows Driver Docs",
        "url": "https://learn.microsoft.com/en-us/windows-hardware/drivers/"
      }
    ],
    "milestone": "Complete the Windows Driver IOCTL & IRP Dispatch lab."
  },
  {
    "week": 41,
    "quarter": 4,
    "level": "expert",
    "title": "Windows Kernel & Driver RE (Part 2)",
    "focus": "Audit METHOD_NEITHER, MDL handling, device ACLs, and WinDbg KDNET workflows.",
    "siteLessons": [
      "windows-kernel-re"
    ],
    "siteLabs": [
      "ioctl-dispatch"
    ],
    "outsideResources": [
      {
        "label": "Microsoft Windows Driver Docs",
        "url": "https://learn.microsoft.com/en-us/windows-hardware/drivers/"
      },
      {
        "label": "OST2 Architecture",
        "url": "https://ost2.fyi"
      }
    ],
    "milestone": "Map every IOCTL and access requirement of an open-source WDK sample driver."
  },
  {
    "week": 42,
    "quarter": 4,
    "level": "expert",
    "title": "Linux Kernel & LKM RE",
    "focus": "Dissect .ko modules, file_operations, copy_from_user, and QEMU+GDB kernel debugging.",
    "siteLessons": [
      "linux-kernel-re"
    ],
    "siteLabs": [
      "elf-parser"
    ],
    "outsideResources": [
      {
        "label": "Linux Kernel Documentation",
        "url": "https://docs.kernel.org/"
      }
    ],
    "milestone": "Boot a minimal Linux kernel in QEMU with GDB attached and trace a sample .ko ioctl."
  },
  {
    "week": 43,
    "quarter": 4,
    "level": "expert",
    "title": "Hypervisors, VT-x & VBS/HVCI",
    "focus": "Study VMCS/VMEXIT dispatch, EPT paging, and Windows VTL0/VTL1 isolation.",
    "siteLessons": [
      "hypervisor-re"
    ],
    "siteLabs": [
      "x86-stepper"
    ],
    "outsideResources": [
      {
        "label": "Google Project Zero Blog",
        "url": "https://googleprojectzero.blogspot.com"
      }
    ],
    "milestone": "Trace a VMEXIT dispatcher listing and map 5 key VMCS field encodings."
  },
  {
    "week": 44,
    "quarter": 4,
    "level": "expert",
    "title": "Game Security & Anti-Cheat Architecture",
    "focus": "Study client-trust threat models, kernel callbacks, and server-authoritative design.",
    "siteLessons": [
      "game-anticheat-re"
    ],
    "siteLabs": [
      "ioctl-dispatch"
    ],
    "outsideResources": [
      {
        "label": "Microsoft Driver Docs",
        "url": "https://learn.microsoft.com/en-us/windows-hardware/drivers/"
      }
    ],
    "milestone": "Design a defensive integrity & server-validation spec for a multiplayer game."
  },
  {
    "week": 45,
    "quarter": 4,
    "level": "expert",
    "title": "Hardware RE: UART, JTAG/SWD & Flash",
    "focus": "Master PCB reconnaissance, serial consoles, flashrom, and fault/side-channel theory.",
    "siteLessons": [
      "hardware-attacks"
    ],
    "siteLabs": [
      "uart-boot",
      "hex"
    ],
    "outsideResources": [
      {
        "label": "Microcorruption Embedded CTF",
        "url": "https://microcorruption.com"
      }
    ],
    "milestone": "Document a safe PCB/SPI flash extraction checklist and finish 5 more Microcorruption levels."
  },
  {
    "week": 46,
    "quarter": 4,
    "level": "expert",
    "title": "Symbolic Execution with angr 10.x",
    "focus": "Solve constrained paths with claripy, avoid path explosion, and combine with concrete hooks.",
    "siteLessons": [
      "symbolic-execution"
    ],
    "siteLabs": [
      "crackme-maze",
      "crackme-serial"
    ],
    "outsideResources": [
      {
        "label": "angr Documentation",
        "url": "https://docs.angr.io"
      }
    ],
    "milestone": "Write an angr script that solves a multi-constraint crackme automatically."
  },
  {
    "week": 47,
    "quarter": 4,
    "level": "expert",
    "title": "Coverage-Guided Fuzzing",
    "focus": "Build AFL++/libFuzzer harnesses, minimize corpora, and triage ASan/UBSan crashes.",
    "siteLessons": [
      "fuzzing"
    ],
    "siteLabs": [
      "strings"
    ],
    "outsideResources": [
      {
        "label": "Google Project Zero Blog",
        "url": "https://googleprojectzero.blogspot.com"
      }
    ],
    "milestone": "Fuzz a small open-source C parser with ASan for 1 hour and measure edge coverage."
  },
  {
    "week": 48,
    "quarter": 4,
    "level": "expert",
    "title": "Binary Diffing & Patch Analysis",
    "focus": "Diff patched vs unpatched binaries to locate silent security fixes quickly.",
    "siteLessons": [
      "binary-diffing"
    ],
    "siteLabs": [
      "decompile"
    ],
    "outsideResources": [
      {
        "label": "Ghidra Version Tracking",
        "url": "https://ghidra-sre.org"
      }
    ],
    "milestone": "Diff two versions of an open-source library and identify the exact patched check."
  },
  {
    "week": 49,
    "quarter": 4,
    "level": "expert",
    "title": "Automation & AI-Assisted RE",
    "focus": "Script headless Ghidra/Binary Ninja pipelines and verify LLM-assisted decompilation critically.",
    "siteLessons": [
      "automation",
      "ai-assisted-re"
    ],
    "siteLabs": [
      "match-c"
    ],
    "outsideResources": [
      {
        "label": "Capstone Disassembly Engine",
        "url": "https://www.capstone-engine.org"
      }
    ],
    "milestone": "Run a headless Ghidra script across 10 binaries to extract dangerous API calls."
  },
  {
    "week": 50,
    "quarter": 4,
    "level": "expert",
    "title": "Writing Your Own RE Tools",
    "focus": "Build custom disassemblers, unpackers, or binary analyzers with Capstone, LIEF, and Unicorn.",
    "siteLessons": [
      "writing-tools"
    ],
    "siteLabs": [
      "pe-parser",
      "elf-parser"
    ],
    "outsideResources": [
      {
        "label": "Capstone Engine",
        "url": "https://www.capstone-engine.org"
      },
      {
        "label": "LIEF",
        "url": "https://lief.re"
      },
      {
        "label": "Unicorn Engine",
        "url": "https://www.unicorn-engine.org"
      }
    ],
    "milestone": "Publish a clean CLI RE helper tool with tests on your GitHub."
  },
  {
    "week": 51,
    "quarter": 4,
    "level": "expert",
    "title": "Expert Capstone Week (Part 1)",
    "focus": "Build your reusable RE tool and map the full kernel or parser attack surface.",
    "siteLessons": [
      "windows-kernel-re",
      "linux-kernel-re"
    ],
    "siteLabs": [
      "ioctl-dispatch"
    ],
    "outsideResources": [
      {
        "label": "angr Documentation",
        "url": "https://docs.angr.io"
      }
    ],
    "milestone": "Complete tool implementation and attack-surface map for the Expert Capstone."
  },
  {
    "week": 52,
    "quarter": 4,
    "level": "expert",
    "title": "Expert Capstone (Part 2) & Career Portfolio",
    "focus": "Finalize your root-cause writeup, publish portfolio artifacts, and plan ongoing research.",
    "siteLessons": [
      "career-practice"
    ],
    "siteLabs": [
      "yara",
      "wasm-reader"
    ],
    "outsideResources": [
      {
        "label": "CTFtime",
        "url": "https://ctftime.org"
      },
      {
        "label": "Flare-On Archive",
        "url": "https://flare-on.com"
      }
    ],
    "milestone": "Complete the Expert Capstone and publish a portfolio of 3+ original RE writeups/tools."
  }
]
