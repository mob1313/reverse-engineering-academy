import type { Level } from '../types'

export type CapstoneRubricItem = { criterion: string; points: number }

export type Capstone = {
  id: string
  level: Level
  title: string
  subtitle: string
  estimatedHours: number
  xp: number
  brief: string
  scenario: string
  deliverables: string[]
  rubric: CapstoneRubricItem[]
  hints: string[]
  referenceSolution: string[]
}

export const capstones: Capstone[] = [
  {
    "id": "capstone-beginner",
    "level": "beginner",
    "title": "Binary Triage & Keygen Report",
    "subtitle": "Beginner Capstone · Foundations to First Crackme",
    "estimatedHours": 4,
    "xp": 200,
    "brief": "Perform a complete static triage of an unknown x86-64 ELF utility, map its memory layout and stack frames, reverse its XOR+checksum password check, and write a clean analysis report with a keygen.",
    "scenario": "Your team recovered a small internal license-check binary (vault_cli) from an archived build server with no source code. Before retiring the tool, you need to document its architecture, strings, sections, and exact password validation logic.",
    "deliverables": [
      "Triage sheet: file type, endianness, architecture, SHA-256, section table summary, and extracted strings.",
      "Annotated disassembly of main() and check_key() showing stack frame layout and register usage.",
      "A standalone Python keygen or mathematical derivation recovering a valid key without brute force.",
      "A 1-page defensive summary noting why client-side XOR/checksum validation is trivially reversible."
    ],
    "rubric": [
      {
        "criterion": "Accurate binary triage (file, readelf, strings, entropy)",
        "points": 20
      },
      {
        "criterion": "Correct identification of calling convention, locals, and branches",
        "points": 30
      },
      {
        "criterion": "Working mathematical inversion / keygen (not brute force)",
        "points": 30
      },
      {
        "criterion": "Clear, reproducible report with addresses and byte offsets",
        "points": 20
      }
    ],
    "hints": [
      "Start with file, strings -n 6, and readelf -S before opening a disassembler.",
      "Look for the comparison immediately preceding the \"Access granted\" / \"Access denied\" string cross-references.",
      "Remember XOR is its own inverse: if input[i] ^ key[i] == target[i], then input[i] = target[i] ^ key[i]."
    ],
    "referenceSolution": [
      "1. Triage: Run `file vault_cli`, `sha256sum vault_cli`, `readelf -S vault_cli`, and `strings -n 5 vault_cli`. Note ELF64 LSB x86-64, PIE enabled, and locate the success/failure strings in `.rodata`.",
      "2. Cross-reference: In Ghidra 12.2 (or objdump -d -M intel), jump to the XREF of \"Access granted\". Trace backward to the conditional jump (`jne fail`) and the preceding call to `check_key(rdi = argv[1])`.",
      "3. Logic recovery: Inside `check_key`, observe the length check (`cmp rax, 8`) followed by a loop XORing each byte with `0x37` (or a position-dependent key `0x37 + i`) and comparing against an 8-byte constant in `.rodata`.",
      "4. Inversion: Extract the 8 target bytes from `.rodata` and compute `bytes(b ^ (0x37 + i) for i, b in enumerate(target))` in Python to recover the exact key in O(n) time.",
      "5. Verification: Run `./vault_cli <recovered_key>` (or confirm against the Gatekeeper XOR / Serial Checksum labs) and document every address and byte offset in your report."
    ]
  },
  {
    "id": "capstone-intermediate",
    "level": "intermediate",
    "title": "Multi-Format Protocol & Binary Patch Audit",
    "subtitle": "Intermediate Capstone · PE/ELF, Decompilation & Dynamic Analysis",
    "estimatedHours": 8,
    "xp": 300,
    "brief": "Reverse a stripped PE32+ or ELF64 client binary that speaks a custom binary protocol, recover its struct definitions in Ghidra/Binary Ninja, verify behavior dynamically in a debugger, and craft a minimal, clean byte patch.",
    "scenario": "A legacy telemetry agent (agent_sync) communicates with an internal collector using an undocumented binary packet header and refuses to run in your test lab because of an expired build-date check. Document the wire format and produce a safe lab-only patch.",
    "deliverables": [
      "Recovered C struct definition for the custom packet header (magic, version, length, flags, CRC/checksum, payload).",
      "Ghidra/Binary Ninja database notes: renamed functions, applied struct types, and clean decompilation of the packet serializer.",
      "Dynamic verification log (GDB/x64dbg) showing a captured packet buffer in memory before send().",
      "Minimal byte patch (offset, original bytes, patched bytes, and rationale) plus a YARA 4.6 rule matching the unpatched binary."
    ],
    "rubric": [
      {
        "criterion": "Complete & accurate struct recovery (field sizes, endianness, alignment)",
        "points": 30
      },
      {
        "criterion": "Clean decompilation with custom types & function signatures applied",
        "points": 25
      },
      {
        "criterion": "Dynamic debugger proof confirming static hypotheses",
        "points": 25
      },
      {
        "criterion": "Exact, minimal byte patch + non-broad YARA rule",
        "points": 20
      }
    ],
    "hints": [
      "Find imports like send, WSASend, or write first, then walk callers backward to locate the packet builder.",
      "Define a struct in Ghidra’s Data Type Manager and apply it to the buffer pointer; decompiled pointer arithmetic immediately collapses into readable field names.",
      "For the date check, inspect whether inverting a single conditional jump (je <-> jne) or returning 1 from the check function is cleaner."
    ],
    "referenceSolution": [
      "1. Import triage: List imports (`dumpbin /imports` or `readelf -Ws`). Locate `connect`/`send` (or `WSASend`) and trace XREFs to `send_telemetry_frame()`.",
      "2. Struct recovery: Observe fixed writes to `buf+0x0` (uint32 magic `0x52464731`), `buf+0x4` (uint16 version), `buf+0x6` (uint16 payload_len in network byte order via `htons`), `buf+0x8` (uint32 checksum), and `buf+0xc` (payload bytes). Create `struct telemetry_hdr` in the Data Type Manager.",
      "3. Dynamic proof: Set a breakpoint on `send` in GDB/x64dbg, dump 32 bytes at the buffer argument (`x/32xb $rsi` on Linux or `db @rdx` on Windows), and verify every field matches your struct.",
      "4. Minimal patch: Locate `check_build_expiry()`, verify its caller tests `eax == 0`, and patch the function prologue to `mov eax, 1; ret` (`b8 01 00 00 00 c3`) or flip the caller’s `jnz` (`0x75`) to `jz` (`0x74`). Document file offset and RVA.",
      "5. Detection: Author a YARA 4.6 rule matching the protocol magic bytes combined with two unique telemetry strings, avoiding generic header-only rules."
    ]
  },
  {
    "id": "capstone-advanced",
    "level": "advanced",
    "title": "Obfuscated Cross-Platform & Firmware Investigation",
    "subtitle": "Advanced Capstone · Deobfuscation, Emulation & Mobile/Wasm",
    "estimatedHours": 12,
    "xp": 400,
    "brief": "Analyze a multi-component target combining an obfuscated native/Wasm module or extracted embedded firmware image: unpack or deobfuscate control flow, emulate it under QEMU/Qiling, and document its security posture and mitigations.",
    "scenario": "An IoT gateway firmware dump contains an ARM Linux web daemon and a companion WebAssembly authentication helper. You must extract the rootfs, emulate the daemon with shimmed NVRAM, reverse the Wasm token routine, and deliver a vulnerability & mitigation assessment.",
    "deliverables": [
      "Firmware extraction log (binwalk/unsquashfs, partition offsets, architecture, and mitigation checksec table).",
      "Working QEMU or Qiling emulation harness that boots the target binary with shimmed NVRAM/env values.",
      "Deobfuscated pseudocode of the authentication or command-dispatch routine (native or Wasm).",
      "Defensive triage report covering active mitigations (PIE, RELRO, NX, canary) and any unsafe input handling paths."
    ],
    "rubric": [
      {
        "criterion": "Accurate firmware extraction & binary mitigation inventory",
        "points": 20
      },
      {
        "criterion": "Reproducible QEMU/Qiling emulation harness with shims",
        "points": 30
      },
      {
        "criterion": "Complete deobfuscation / Wasm bytecode recovery",
        "points": 30
      },
      {
        "criterion": "Actionable defensive report with concrete remediation steps",
        "points": 20
      }
    ],
    "hints": [
      "Check the UART boot log or binwalk output for exact SquashFS offsets before carving.",
      "Use Qiling’s `ql.os.set_api` or an LD_PRELOAD shim library to supply missing `nvram_get` keys.",
      "For Wasm helpers, run `wasm2wat` and `wasm-decompile` and inspect the Data section (ID 11) for constant tables."
    ],
    "referenceSolution": [
      "1. Extraction: Carve the SquashFS partition with `binwalk -e firmware.bin`, identify target ABI (`file squashfs-root/usr/sbin/httpd` -> ARM32 EABI5), and record mitigations (`readelf -lW` / `readelf -d`).",
      "2. Emulation: Run under `qemu-arm-static -strace` to see which `/dev` nodes or `nvram_get` calls fail first. Write a small Qiling script (or `LD_PRELOAD` stub) returning valid LAN IP and auth flags until the daemon reaches its request parser.",
      "3. Wasm/logic recovery: Disassemble the companion `.wasm` with `wasm2wat`, trace the exported `verify` function’s stack operations and Data-section constants, and verify the recovered token algorithm in Python.",
      "4. Security audit: Trace untrusted HTTP header / query parameters into `strcpy`, `sprintf`, or `system` calls; document exact call chains, active mitigations, and recommended fixes (bounded `snprintf`, parameterized `execve`, enabling PIE/Full RELRO)."
    ]
  },
  {
    "id": "capstone-expert",
    "level": "expert",
    "title": "Automated Analysis Pipeline & Kernel/Systems Audit",
    "subtitle": "Expert Capstone · Kernel Drivers, Fuzzing, Symbolic Solving & Tooling",
    "estimatedHours": 20,
    "xp": 500,
    "brief": "Build a reusable reverse-engineering tool (Ghidra/Binary Ninja script or angr/Frida automation) and conduct a deep defensive audit of a kernel driver (Windows .sys or Linux .ko) or coverage-guided fuzzing campaign on a complex parser.",
    "scenario": "Your security engineering team needs repeatable automation rather than one-off manual reversing. Choose either (A) an authorized open-source Windows/Linux kernel driver audit with automated IOCTL/handler discovery, or (B) a coverage-guided fuzzing + symbolic-execution pipeline for a binary file-format parser.",
    "deliverables": [
      "Original analysis script or plugin (Ghidra 12.2 / Binary Ninja 6.0 / angr 10.x / Frida 17.32) with clear CLI/README.",
      "Complete attack-surface map: all IOCTL codes + transfer methods + ACLs (Track A) OR fuzzing harness + corpus + coverage metrics (Track B).",
      "Root-cause analysis of at least one real or self-authored bug class (e.g., METHOD_NEITHER validation gap, integer overflow, or parser crash) with patch diff.",
      "Executive + engineering writeup explaining detection, regression tests, and OS mitigation impact (HVCI/KASLR/SMEP/SMAP/CET)."
    ],
    "rubric": [
      {
        "criterion": "Quality, reliability, and reusability of original RE automation tool",
        "points": 30
      },
      {
        "criterion": "Depth & completeness of kernel/parser attack-surface mapping",
        "points": 25
      },
      {
        "criterion": "Rigorous root-cause analysis and verified defensive fix",
        "points": 25
      },
      {
        "criterion": "Publication-grade technical writeup & reproducibility",
        "points": 20
      }
    ],
    "hints": [
      "For Track A, script extraction of `CTL_CODE` constants from the `IRP_MJ_DEVICE_CONTROL` switch table and automatically decode DeviceType, Access, Function, and Method.",
      "For Track B, start with a small seed corpus, compile with AddressSanitizer (`-fsanitize=address,fuzzer`), and use `angr` only on isolated checksum/magic branches that stall the fuzzer.",
      "Always document exact tool versions, compiler flags, and VM/kernel configuration so another engineer can reproduce every result."
    ],
    "referenceSolution": [
      "1. Tooling (Track A example): Write a Ghidra 12.2 Python/Java script that locates `DriverEntry`, follows writes to `DriverObject + 0xE0` (`MajorFunction[IRP_MJ_DEVICE_CONTROL]`), extracts every `cmp`/`sub` immediate in the switch dispatcher, and prints a Markdown table of decoded `CTL_CODE` values highlighting any `METHOD_NEITHER` (bits 1..0 == 3) or `FILE_ANY_ACCESS` handlers.",
      "2. Dynamic verification: Boot a local test VM with WinDbg KDNET (Windows) or QEMU + GDB with `vmlinux` (Linux). Set breakpoints on the highest-risk IOCTL handlers and verify buffer length checks and `ProbeForRead`/`copy_from_user` calls.",
      "3. Tooling (Track B example): Build a libFuzzer/AFL++ harness over a target parser function, run with ASan/UBSan to collect coverage and unique crashes, and pair with an `angr` script to solve magic-header constraints that block deeper basic blocks.",
      "4. Remediation & writeup: Produce a minimal source patch adding bounds/probe checks, verify the crash or audit finding no longer reproduces, and publish the script + methodology report."
    ]
  }
]

export function capstoneByLevel(level: Level) {
  return capstones.find((c) => c.level === level)
}
