import type { Lesson } from '../../types'

export const advancedExpansionLessons: Lesson[] = [
  {
    "slug": "os-mitigations",
    "title": "OS Security Mechanisms & Exploit Mitigations",
    "level": "advanced",
    "track": "Defenses & Platforms",
    "minutes": 28,
    "summary": "How modern operating systems and CPUs constrain memory corruption: ASLR/KASLR, W^X, stack canaries, CET/IBT, ARM64 PAC & MTE, and sandboxing.",
    "objectives": [
      "Identify active binary mitigations from ELF/PE headers and runtime process maps",
      "Explain how hardware-backed CFI (Intel CET, ARM PAC/BTI) restricts indirect control transfers",
      "Understand how OS sandboxes and privilege boundaries shape reverse engineering and defensive triage"
    ],
    "labIds": [
      "pe-parser",
      "elf-parser",
      "stack"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "Modern reverse engineering rarely happens against flat, unprotected 1990s binaries. Every mainstream OS combines compiler instrumentation, loader randomization, and CPU hardware enforcement to make accidental crashes harder to turn into code execution. Knowing these mitigations is essential both for reading compiler-generated prologues and for accurately triaging crash severity."
      },
      {
        "type": "h",
        "text": "Core mitigation layers"
      },
      {
        "type": "table",
        "headers": [
          "Mitigation",
          "Layer",
          "What you see in disassembly / headers"
        ],
        "rows": [
          [
            "NX / DEP / W^X",
            "CPU + OS",
            "Memory pages are writable OR executable, never both; GNU_STACK lacks RWE"
          ],
          [
            "ASLR / PIE / KASLR",
            "OS loader",
            "ET_DYN ELF or IMAGE_DLLCHARACTERISTICS_DYNAMIC_BASE; RIP-relative addressing"
          ],
          [
            "Stack canaries",
            "Compiler",
            "Load from fs:[0x28] (Linux) or __security_cookie (Windows) in prologue; xor+check before ret"
          ],
          [
            "RELRO (Full)",
            "Linker + Loader",
            "GOT resolved at startup and marked read-only via PT_GNU_RELRO + BIND_NOW"
          ],
          [
            "Intel CET (IBT + Shadow Stack)",
            "CPU + OS",
            "endbr64 landing pads at valid indirect branch targets; hardware shadow stack verifies ret"
          ],
          [
            "ARM64 PAC & BTI",
            "CPU + OS",
            "paciasp / autiasp sign and verify return addresses; bti c/j marks valid branch targets"
          ],
          [
            "ARM64 MTE",
            "CPU + OS",
            "4-bit memory tags in top address bits detect spatial and temporal heap errors"
          ],
          [
            "SMEP / SMAP / HVCI",
            "CPU + Kernel",
            "Kernel cannot execute or blindly dereference user pages; HVCI enforces W^X in kernel via EPT"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Reading mitigation instrumentation in disassembly"
      },
      {
        "type": "p",
        "text": "When you open a 2026 Linux or Windows binary in Ghidra 12.2 or Binary Ninja 6.0, compiler hardening is visible in nearly every non-leaf function. Recognizing these patterns immediately stops you from wasting time reversing boilerplate."
      },
      {
        "type": "code",
        "lang": "asm",
        "caption": "x86-64 function with Intel CET endbr64 + GCC stack protector",
        "code": "parse_header:\n  endbr64                         ; CET Indirect Branch Tracking landing pad\n  push    rbp\n  mov     rbp, rsp\n  sub     rsp, 0x30\n  mov     rax, QWORD PTR fs:[0x28] ; load per-thread stack canary\n  mov     QWORD PTR [rbp-0x8], rax\n  ; ... function body ...\n  mov     rax, QWORD PTR [rbp-0x8]\n  sub     rax, QWORD PTR fs:[0x28] ; verify canary before returning\n  jne     __stack_chk_fail\n  leave\n  ret"
      },
      {
        "type": "code",
        "lang": "asm",
        "caption": "AArch64 function with Pointer Authentication (PAC) + BTI",
        "code": "parse_packet:\n  paciasp                         ; implicit BTI c + sign LR (x30) with SP\n  stp     x29, x30, [sp, #-0x20]!\n  mov     x29, sp\n  ; ... function body ...\n  ldp     x29, x30, [sp], #0x20\n  autiasp                         ; verify signed LR; corrupts pointer on mismatch\n  ret"
      },
      {
        "type": "h",
        "text": "Checking mitigations during triage"
      },
      {
        "type": "code",
        "lang": "bash",
        "caption": "Inspecting ELF and PE security properties quickly",
        "code": "# Linux ELF: check PIE, RELRO, NX, Canary, CET/SHSTK\nreadelf -lW ./target | grep -E 'GNU_STACK|GNU_RELRO'\nreadelf -n ./target  | grep -A3 'GNU_PROPERTY_X86_FEATURE_1_AND'\n\n# Windows PE (python lief)\npython3 -c \"import lief; p=lief.PE.parse('target.exe'); print([c.name for c in p.optional_header.dll_characteristics_lists])\""
      },
      {
        "type": "callout",
        "kind": "note",
        "title": "Sandboxes as a second line of defense",
        "text": "Browsers, PDF readers, and mobile apps run untrusted parsers inside restricted processes (Linux seccomp-bpf + namespaces, Windows AppContainer + Win32k lockdown, macOS/iOS Seatbelt). When auditing a target, map both the parser binary and the IPC broker boundary."
      },
      {
        "type": "h",
        "text": "Hands-on exercises"
      },
      {
        "type": "ol",
        "items": [
          "Compile a small C file with gcc -fstack-protector-strong -fcf-protection=full -Wl,-z,relro,-z,now -fPIE -pie and compare its disassembly against -fno-stack-protector -no-pie.",
          "Use readelf -n on /bin/ls on a Linux system to confirm whether IBT and SHSTK flags are set.",
          "Inspect a Windows PE in the PE Header Parser lab and identify where DllCharacteristics lives inside the Optional Header."
        ]
      }
    ],
    "quiz": [
      {
        "id": "osm-1",
        "prompt": "What is the purpose of an endbr64 instruction at the start of an x86-64 function?",
        "choices": [
          "It clears the CPU branch predictor cache",
          "It marks a valid indirect jump or call target for Intel CET Indirect Branch Tracking",
          "It enables 64-bit addressing mode",
          "It zeroes the stack canary register"
        ],
        "answer": 1,
        "explain": "Under Intel CET IBT, an indirect call or jump that lands on anything other than endbr64 triggers a #CP control-protection fault."
      },
      {
        "id": "osm-2",
        "prompt": "On Linux x86-64, where does GCC typically read the thread-local stack canary value from?",
        "choices": [
          "gs:[0x0]",
          "fs:[0x28]",
          "cr3",
          "dr0"
        ],
        "answer": 1,
        "explain": "glibc stores the per-thread stack guard at offset 0x28 in the Thread Control Block referenced via the fs segment."
      },
      {
        "id": "osm-3",
        "prompt": "What does Full RELRO protect against?",
        "choices": [
          "Stack buffer overflows",
          "Runtime overwrites of Global Offset Table (GOT) entries",
          "Unaligned memory reads",
          "DMA attacks from PCIe devices"
        ],
        "answer": 1,
        "explain": "Full RELRO resolves all dynamic symbols at load time (BIND_NOW) and remaps the GOT read-only so pointers cannot be hijacked."
      }
    ]
  },
  {
    "slug": "swift-objc-re",
    "title": "Swift & Objective-C Reverse Engineering",
    "level": "advanced",
    "track": "Defenses & Platforms",
    "minutes": 30,
    "summary": "Navigate Apple Mach-O binaries written in Objective-C and Swift: objc_msgSend, runtime metadata sections, Swift name mangling, witness tables, and ARC.",
    "objectives": [
      "Read Objective-C message dispatch (objc_msgSend) and extract class/selector metadata from Mach-O sections",
      "Demangle Swift symbols and recognize calling conventions (swiftcc, x20 self register, error register)",
      "Trace Automatic Reference Counting (ARC) and protocol witness tables without losing the core logic"
    ],
    "labIds": [
      "arm-stepper",
      "calling-conv"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "macOS and iOS binaries are Mach-O files built around two rich runtimes: Objective-C and Swift. Unlike stripped C++ where class names and method signatures often vanish, Objective-C preserves method selectors and class layouts for dynamic dispatch, and Swift embeds reflection metadata and structured mangled symbols."
      },
      {
        "type": "h",
        "text": "Objective-C: dynamic dispatch via objc_msgSend"
      },
      {
        "type": "p",
        "text": "In Objective-C, calling [vault unlockWithKey:secret] compiles to a call to objc_msgSend(vault, @selector(unlockWithKey:), secret). On AArch64, x0 holds the receiver (self), x1 holds the selector string pointer (SEL), and x2..x7 hold the method arguments. Modern Apple toolchains also emit specialized stubs like objc_msgSend$unlockWithKey: to shrink code size and make static analysis even easier."
      },
      {
        "type": "table",
        "headers": [
          "Mach-O Section",
          "Contents"
        ],
        "rows": [
          [
            "__TEXT,__objc_methname",
            "Null-terminated selector names (e.g., initWithData:)"
          ],
          [
            "__DATA,__objc_classlist",
            "Array of pointers to class_t structures"
          ],
          [
            "__DATA,__objc_selrefs",
            "Selector references loaded into x1 before objc_msgSend"
          ],
          [
            "__TEXT,__swift5_types",
            "Relative pointers to Swift nominal type descriptors (structs, classes, enums)"
          ],
          [
            "__TEXT,__swift5_proto",
            "Protocol conformance descriptors linking types to witness tables"
          ],
          [
            "__TEXT,__swift5_reflstr",
            "Field names for Swift reflection and Mirror metadata"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Swift calling convention & name mangling"
      },
      {
        "type": "p",
        "text": "Swift uses its own ABI (swiftcc). On AArch64, x20 carries the self parameter for methods, x21 carries the thrown error pointer for throwing functions, and small structs/strings (up to 16 bytes) are passed and returned directly in registers. Mangled Swift 5/6 symbols start with $s (or _$s on Mach-O) and encode module, type, method name, and parameter types."
      },
      {
        "type": "code",
        "lang": "bash",
        "caption": "Demangling Swift symbols and inspecting Mach-O metadata",
        "code": "# Demangle a Swift symbol with Apple's toolchain\nswift demangle '$s7AppCore12LicenseCheckC6verifyySbSSF'\n# -> AppCore.LicenseCheck.verify(Swift.String) -> Swift.Bool\n\n# List Objective-C classes and Swift type sections from a Mach-O binary\notool -ov ./MyApp | head -n 40\nnm -gU ./MyApp | swift demangle | head -n 30"
      },
      {
        "type": "code",
        "lang": "asm",
        "caption": "AArch64 Objective-C stub call vs Swift ARC pattern",
        "code": "; Objective-C: [checker validateToken:token]\n  mov     x0, x19                    ; receiver (self)\n  mov     x2, x20                    ; first argument (token)\n  bl      _objc_msgSend$validateToken:\n\n; Swift ARC noise you can mentally fold when reading decompilation\n  mov     x0, x20\n  bl      _swift_retain              ; increment refcount\n  bl      $s4Auth9TokenGateC5checkSbyF\n  mov     x19, x0                    ; save Bool result\n  mov     x0, x20\n  bl      _swift_release             ; decrement refcount"
      },
      {
        "type": "callout",
        "kind": "tip",
        "title": "Tooling note (late 2026)",
        "text": "Ghidra 12.2, IDA 9.5, and Binary Ninja 6.0 all parse __objc_* and __swift5_* metadata automatically. In Ghidra, ensure the Objective-C and Swift analyzers are enabled at import time; in Frida 17.32, ObjC.classes lets you hook Objective-C methods by selector name in seconds."
      },
      {
        "type": "h",
        "text": "Hands-on exercises"
      },
      {
        "type": "ol",
        "items": [
          "Demangle three $s-prefixed symbols using swift demangle and map each component back to module, type, and signature.",
          "Trace which register holds self in an Objective-C method (x0) versus a Swift method (x20) on AArch64.",
          "Identify how a Swift throwing function signals failure via x21 rather than an integer return code."
        ]
      }
    ],
    "quiz": [
      {
        "id": "sw-1",
        "prompt": "In an AArch64 Objective-C call to objc_msgSend, what do registers x0 and x1 hold?",
        "choices": [
          "x0 = selector, x1 = receiver",
          "x0 = receiver (self), x1 = selector (SEL)",
          "x0 = class pointer, x1 = return buffer",
          "x0 = error pointer, x1 = self"
        ],
        "answer": 1,
        "explain": "objc_msgSend(id self, SEL _cmd, ...) always receives the object instance in x0 and the selector in x1."
      },
      {
        "id": "sw-2",
        "prompt": "Which register carries the implicit self parameter in Swift AArch64 (swiftcc) methods?",
        "choices": [
          "x0",
          "x8",
          "x20",
          "x29"
        ],
        "answer": 2,
        "explain": "Swift reserves x20 as the swiftself register on AArch64 so x0..x7 remain free for explicit arguments."
      },
      {
        "id": "sw-3",
        "prompt": "Where are Swift nominal type descriptors stored inside a Mach-O binary?",
        "choices": [
          "__TEXT,__swift5_types",
          "__DATA,__got",
          "__TEXT,__cstring",
          "__DATA,__bss"
        ],
        "answer": 0,
        "explain": "__TEXT,__swift5_types contains relative pointers to struct, class, and enum descriptors."
      }
    ]
  },
  {
    "slug": "webassembly-re",
    "title": "WebAssembly Reverse Engineering",
    "level": "advanced",
    "track": "Defenses & Platforms",
    "minutes": 25,
    "summary": "Dissect .wasm modules: binary section layout, stack-machine bytecode, linear memory, JS/WASI imports, and decompilation with wabt and Ghidra.",
    "objectives": [
      "Parse the WebAssembly binary header (00 61 73 6d) and standard section IDs",
      "Trace WebAssembly stack-machine instructions and linear memory loads/stores",
      "Convert .wasm to WAT and pseudo-C using wabt and debug modules in browser DevTools"
    ],
    "labIds": [
      "wasm-reader",
      "hex"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "WebAssembly (Wasm) is a portable, sandboxed binary instruction format used in browsers, serverless edge workers, plugins, and anti-bot checks. Instead of registers, Wasm uses a typed value stack, structured control flow (block/loop/if — no arbitrary goto), and an isolated byte array called linear memory."
      },
      {
        "type": "h",
        "text": "Binary module structure"
      },
      {
        "type": "p",
        "text": "Every valid Wasm binary starts with the 4-byte magic \\0asm (00 61 73 6d) followed by version 1 (01 00 00 00). After the header comes a sequence of typed sections, each encoded as: 1-byte section ID, LEB128 byte length, and section payload."
      },
      {
        "type": "table",
        "headers": [
          "Section ID",
          "Name",
          "What it holds"
        ],
        "rows": [
          [
            "0",
            "Custom",
            "Debug names (name section), source maps, compiler producer info"
          ],
          [
            "1",
            "Type",
            "Function type signatures (param types -> result types)"
          ],
          [
            "2",
            "Import",
            "Host JS or WASI functions, memories, and globals imported by the module"
          ],
          [
            "3",
            "Function",
            "Maps each defined function index to a Type section index"
          ],
          [
            "5",
            "Memory",
            "Initial and optional maximum size of linear memory (in 64 KiB pages)"
          ],
          [
            "7",
            "Export",
            "Named functions/memories exposed to JavaScript or the WASI host"
          ],
          [
            "10",
            "Code",
            "Actual function bodies: local declarations + bytecode instructions"
          ],
          [
            "11",
            "Data",
            "Static bytes copied into linear memory at startup (strings, lookup tables)"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Reading WAT and stack-machine bytecode"
      },
      {
        "type": "code",
        "lang": "bash",
        "caption": "Disassembling and decompiling a .wasm module with wabt",
        "code": "# Convert binary .wasm to readable WebAssembly Text (WAT)\nwasm2wat module.wasm -o module.wat\n\n# Produce C-like pseudo-code directly\nwasm-decompile module.wasm -o module.dcmp\n\n# Inspect section headers and exports\nwasm-objdump -h -x module.wasm"
      },
      {
        "type": "code",
        "lang": "asm",
        "caption": "Example WAT function checking a key byte",
        "code": "(func $check (export \"check\") (param $x i32) (result i32)\n  local.get $x          ;; push param 0 onto value stack\n  i32.const 0x2a        ;; push 0x2a\n  i32.xor               ;; pop two, push (x ^ 0x2a)\n  i32.const 0x73        ;; push expected result 0x73\n  i32.eq                ;; pop two, push 1 if equal else 0\n)"
      },
      {
        "type": "callout",
        "kind": "tip",
        "title": "Where strings and buffers live",
        "text": "C/Rust code compiled to Wasm via Emscripten or wasm32-unknown-unknown places its stack and heap inside linear memory (section 5) and initializes constant strings via the Data section (section 11). Always check Data segments first when hunting keys or URLs."
      },
      {
        "type": "h",
        "text": "Hands-on exercises"
      },
      {
        "type": "ol",
        "items": [
          "Complete the WebAssembly Bytecode Reader lab to inspect a raw .wasm hex dump and solve its check function.",
          "Run wasm-objdump -x on any small .wasm compiled from C or Rust and trace how exported function indices include imported functions first.",
          "Open Chrome/Firefox DevTools on a site using Wasm, set a breakpoint directly inside the WAT view, and inspect linear memory."
        ]
      }
    ],
    "quiz": [
      {
        "id": "wasm-1",
        "prompt": "What are the first 4 bytes (magic header) of every WebAssembly binary module?",
        "choices": [
          "7f 45 4c 46",
          "00 61 73 6d",
          "ca fe ba be",
          "4d 5a 90 00"
        ],
        "answer": 1,
        "explain": "00 61 73 6d is ASCII \"\\0asm\", followed by version 01 00 00 00."
      },
      {
        "id": "wasm-2",
        "prompt": "How are integers like section lengths and constants commonly encoded in Wasm binaries?",
        "choices": [
          "Big-endian 64-bit fixed words",
          "LEB128 variable-length encoding",
          "ASCII decimal strings",
          "BCD nibbles"
        ],
        "answer": 1,
        "explain": "Wasm uses unsigned and signed LEB128 (Little-Endian Base 128) to keep bytecode compact."
      },
      {
        "id": "wasm-3",
        "prompt": "Which Wasm section initializes static strings and constant tables in linear memory?",
        "choices": [
          "Type (ID 1)",
          "Import (ID 2)",
          "Data (ID 11)",
          "Export (ID 7)"
        ],
        "answer": 2,
        "explain": "The Data section (ID 11) specifies linear memory offsets and raw byte payloads copied in at instantiation."
      }
    ]
  },
  {
    "slug": "firmware-emulation",
    "title": "Firmware Emulation with QEMU & Qiling",
    "level": "advanced",
    "track": "Defenses & Platforms",
    "minutes": 28,
    "summary": "Run and debug foreign-architecture embedded binaries (ARM, MIPS, RISC-V) without physical hardware using QEMU user/system mode and Qiling.",
    "objectives": [
      "Choose between QEMU user-mode emulation, QEMU full-system emulation, and Qiling framework",
      "Attach GDB multiarch to an emulated firmware binary and inspect memory/registers",
      "Shim missing NVRAM keys, environment variables, and hardware peripherals that halt boot"
    ],
    "labIds": [
      "elf-parser",
      "arm-stepper",
      "uart-boot"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "Static disassembly of an extracted router or camera binary quickly hits a wall when configuration comes from NVRAM, crypto keys are derived at startup, or a web daemon parses complex HTTP requests. Emulation lets you execute ARM, MIPS, or RISC-V binaries on your x86-64 workstation and attach a debugger."
      },
      {
        "type": "h",
        "text": "Three emulation tiers"
      },
      {
        "type": "table",
        "headers": [
          "Approach",
          "Scope",
          "Best for",
          "Main friction"
        ],
        "rows": [
          [
            "QEMU user-mode",
            "Single ELF binary + chroot",
            "Fast triage of httpd/CLI binaries with GDB stub",
            "Translates Linux syscalls to host kernel; misses custom /dev ioctls"
          ],
          [
            "QEMU full-system",
            "Kernel + rootfs + virtual board",
            "Full router/IoT images, init scripts, kernel drivers",
            "Needs matching kernel/DTB; missing SoC MMIO can stall boot"
          ],
          [
            "Qiling (Unicorn-based)",
            "CPU + OS syscall/API layer in Python",
            "Scripted hooking, faking NVRAM/files, fuzzing single functions",
            "Not a full OS; complex multi-threaded daemons need tuning"
          ]
        ]
      },
      {
        "type": "h",
        "text": "QEMU user-mode + GDB multiarch workflow"
      },
      {
        "type": "code",
        "lang": "bash",
        "caption": "Run an extracted ARM32 router binary in chroot with a GDB stub",
        "code": "# Copy static QEMU into the extracted squashfs root\ncp /usr/bin/qemu-arm-static ./squashfs-root/\n\n# Start binary paused on TCP port 1234 for gdb-multiarch\nsudo chroot ./squashfs-root /qemu-arm-static -g 1234 -E REQUEST_METHOD=GET /usr/sbin/httpd\n\n# In a second terminal:\ngdb-multiarch -q ./squashfs-root/usr/sbin/httpd \\\n  -ex \"set architecture arm\" \\\n  -ex \"target remote 127.0.0.1:1234\" \\\n  -ex \"b main\" -ex \"c\""
      },
      {
        "type": "h",
        "text": "Hooking missing NVRAM calls in Qiling"
      },
      {
        "type": "p",
        "text": "Embedded daemons frequently crash or exit immediately when nvram_get(\"lan_ipaddr\") fails because there is no physical flash partition. In Qiling, you intercept that symbol or file open in Python and return a synthetic value."
      },
      {
        "type": "code",
        "lang": "python",
        "caption": "Qiling script shimming nvram_get for an ARM Linux rootfs",
        "code": "from qiling import Qiling\n\nFAKE_NVRAM = {\n    b\"lan_ipaddr\": b\"192.168.1.1\",\n    b\"http_enable\": b\"1\",\n}\n\ndef hook_nvram_get(ql: Qiling):\n    key_ptr = ql.arch.regs.r0\n    key = ql.os.utils.read_cstring(key_ptr).encode()\n    val = FAKE_NVRAM.get(key, b\"\")\n    buf = ql.os.heap.alloc(len(val) + 1)\n    ql.mem.write(buf, val + b\"\\x00\")\n    ql.arch.regs.r0 = buf\n\nql = Qiling([\"./squashfs-root/usr/sbin/httpd\"], \"./squashfs-root\")\nql.os.set_api(\"nvram_get\", hook_nvram_get)\nql.run()"
      },
      {
        "type": "callout",
        "kind": "note",
        "title": "Dealing with missing hardware peripherals",
        "text": "When full-system emulation hangs polling a status register (e.g., an undocumented watchdog or Wi-Fi ASIC MMIO address), trace the stuck PC in QEMU (-d in_asm,nochain or GDB), identify the polling loop, and either patch the check or register a minimal MMIO stub."
      },
      {
        "type": "h",
        "text": "Hands-on exercises"
      },
      {
        "type": "ol",
        "items": [
          "Cross-compile a small C program for aarch64-linux-gnu and run it under qemu-aarch64-static with -strace to watch syscall translation.",
          "Attach gdb-multiarch via -g 1234 and inspect the entry point before libc initializes.",
          "Complete the UART Boot Log lab to see how embedded rootfs partitions and boot arguments are discovered before emulation."
        ]
      }
    ],
    "quiz": [
      {
        "id": "femu-1",
        "prompt": "What flag makes qemu-arm-static pause at startup and wait for a GDB connection on port 1234?",
        "choices": [
          "-d 1234",
          "-g 1234",
          "-s 1234",
          "-p 1234"
        ],
        "answer": 1,
        "explain": "In QEMU user-mode, -g <port> opens a GDB stub and halts execution until the debugger attaches."
      },
      {
        "id": "femu-2",
        "prompt": "Why do extracted router binaries often exit immediately under plain QEMU user-mode?",
        "choices": [
          "QEMU cannot emulate ARM instructions",
          "They query missing NVRAM keys, /dev hardware nodes, or environment variables",
          "Squashfs binaries have no entry point",
          "Linux forbids chroot execution"
        ],
        "answer": 1,
        "explain": "Embedded daemons expect board-specific NVRAM, procfs/devfs nodes, or CGI environment variables that must be shimmed."
      },
      {
        "id": "femu-3",
        "prompt": "What is the main advantage of Qiling over QEMU user-mode for targeted analysis?",
        "choices": [
          "Qiling runs faster than native x86-64 hardware",
          "Qiling exposes Python hooks for APIs, syscalls, memory, and instructions directly in-process",
          "Qiling replaces the need for a rootfs",
          "Qiling only supports Windows PE files"
        ],
        "answer": 1,
        "explain": "Built on Unicorn, Qiling lets analysts hook functions like nvram_get or crypto routines directly in Python."
      }
    ]
  }
]

export const expertExpansionLessons: Lesson[] = [
  {
    "slug": "windows-kernel-re",
    "title": "Windows Internals & Kernel Driver RE",
    "level": "expert",
    "track": "Systems & Hardware RE",
    "minutes": 35,
    "summary": "Analyze Windows .sys drivers: WDM/KMDF architecture, DriverEntry, IRP_MJ_DEVICE_CONTROL, IOCTL decoding, WinDbg KDNET, and driver bug classes.",
    "objectives": [
      "Trace DriverEntry, DEVICE_OBJECT creation, symbolic links, and MajorFunction dispatch tables",
      "Decode 32-bit Windows IOCTL codes into DeviceType, Function, Method, and Access fields",
      "Spot classic kernel driver vulnerabilities (METHOD_NEITHER missing ProbeForRead, unchecked physical memory maps)"
    ],
    "labIds": [
      "ioctl-dispatch",
      "pe-parser"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "Windows kernel drivers (.sys files) are PE32+ binaries that execute in Ring 0 with full access to physical memory, hardware I/O ports, and kernel structures. Because user-mode applications talk to drivers through CreateFile and DeviceIoControl, reverse engineering a driver means mapping its exposed attack surface and validating how it handles untrusted user buffers."
      },
      {
        "type": "h",
        "text": "DriverEntry and the IRP dispatch table"
      },
      {
        "type": "p",
        "text": "Every WDM driver begins at DriverEntry(PDRIVER_OBJECT DriverObject, PUNICODE_STRING RegistryPath). Inside DriverEntry, the driver typically creates a named device (IoCreateDevice), exposes it to user mode via a symbolic link (IoCreateSymbolicLink -> \\??\\MyDevice), and populates DriverObject->MajorFunction[] callbacks — especially IRP_MJ_CREATE (0x00), IRP_MJ_CLOSE (0x02), and IRP_MJ_DEVICE_CONTROL (0x0E)."
      },
      {
        "type": "table",
        "headers": [
          "IOCTL Transfer Method",
          "Bits [1:0]",
          "How I/O Manager passes buffers",
          "Audit focus"
        ],
        "rows": [
          [
            "METHOD_BUFFERED",
            "0",
            "Copies user input into SystemBuffer in non-paged pool",
            "Check InputBufferLength / OutputBufferLength before indexing"
          ],
          [
            "METHOD_IN_DIRECT",
            "1",
            "Input in SystemBuffer; output locked via MDL (MdlAddress)",
            "Verify MDL size and avoid double-fetch on mapped user pages"
          ],
          [
            "METHOD_OUT_DIRECT",
            "2",
            "Input in SystemBuffer; output buffer locked via MDL",
            "Same as IN_DIRECT; validate lengths"
          ],
          [
            "METHOD_NEITHER",
            "3",
            "Passes raw user pointers Type3InputBuffer / UserBuffer directly",
            "Must wrap access in __try/__except with ProbeForRead / ProbeForWrite"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Decoding CTL_CODE bitfields"
      },
      {
        "type": "code",
        "lang": "c",
        "caption": "Windows CTL_CODE macro layout (32 bits)",
        "code": "// Bits 31..16 : DeviceType (e.g., 0x0022 = FILE_DEVICE_UNKNOWN)\n// Bits 15..14 : Required Access (0=ANY, 1=READ, 2=WRITE, 3=READ|WRITE)\n// Bits 13..2  : Function code (0x800..0xFFF vendor-defined)\n// Bits  1..0  : Transfer Method (0..3)\n\n#define CTL_CODE(DeviceType, Function, Method, Access) \\\n  (((DeviceType) << 16) | ((Access) << 14) | ((Function) << 2) | (Method))\n\n// Example: 0x00222017\n// DeviceType = 0x0022, Access = 0 (FILE_ANY_ACCESS),\n// Function   = 0x805,  Method = 3 (METHOD_NEITHER)"
      },
      {
        "type": "h",
        "text": "Kernel debugging with WinDbg & KDNET"
      },
      {
        "type": "code",
        "lang": "bash",
        "caption": "Essential WinDbg kernel inspection commands",
        "code": "!drvobj \\Driver\\SampleDrv 2      # Dump MajorFunction dispatch table\n!devobj ffffc2018a40e060         # Inspect DEVICE_OBJECT and flags\nlm m SampleDrv                   # Show driver base address and symbol status\nbp SampleDrv+0x1420              # Break on IRP_MJ_DEVICE_CONTROL handler\n!irp @rdx                        # Inspect current IRP and IO_STACK_LOCATION"
      },
      {
        "type": "callout",
        "kind": "legal",
        "title": "Defensive driver auditing & HVCI",
        "text": "Windows 11 enforces Driver Signature Enforcement (DSE), Kernel Patch Protection (PatchGuard), and Hypervisor-Protected Code Integrity (HVCI). Security researchers audit signed third-party drivers responsibly to eliminate arbitrary physical-memory or MSR write primitives (often called BYOVD bugs) before they can be abused."
      },
      {
        "type": "h",
        "text": "Hands-on exercises"
      },
      {
        "type": "ol",
        "items": [
          "Complete the Windows Driver IOCTL & IRP Dispatch lab to decode a real CTL_CODE and diagnose a METHOD_NEITHER flaw.",
          "In Ghidra 12.2 or IDA 9.5, load an open-source WDK sample driver, locate DriverEntry, and label MajorFunction[0x0e].",
          "Check a driver’s device ACL (IoCreateDeviceSecure SDDL string) to see whether unprivileged users can open a handle."
        ]
      }
    ],
    "quiz": [
      {
        "id": "wkr-1",
        "prompt": "Which MajorFunction index handles DeviceIoControl requests from user mode?",
        "choices": [
          "IRP_MJ_CREATE (0x00)",
          "IRP_MJ_READ (0x03)",
          "IRP_MJ_DEVICE_CONTROL (0x0E)",
          "IRP_MJ_CLEANUP (0x12)"
        ],
        "answer": 2,
        "explain": "DeviceIoControl dispatches an IRP with MajorFunction == IRP_MJ_DEVICE_CONTROL (0x0E)."
      },
      {
        "id": "wkr-2",
        "prompt": "Which IOCTL transfer method passes raw user-mode pointers directly and requires ProbeForRead/ProbeForWrite inside __try/__except?",
        "choices": [
          "METHOD_BUFFERED (0)",
          "METHOD_IN_DIRECT (1)",
          "METHOD_OUT_DIRECT (2)",
          "METHOD_NEITHER (3)"
        ],
        "answer": 3,
        "explain": "METHOD_NEITHER (low 2 bits == 3) does not copy or lock user buffers; dereferencing them unchecked can crash or compromise the kernel."
      },
      {
        "id": "wkr-3",
        "prompt": "In the 32-bit CTL_CODE layout, which bits encode the Transfer Method?",
        "choices": [
          "Bits 31..16",
          "Bits 15..14",
          "Bits 13..2",
          "Bits 1..0"
        ],
        "answer": 3,
        "explain": "The lowest two bits (code & 0x3) always specify the buffer transfer method."
      }
    ]
  },
  {
    "slug": "linux-kernel-re",
    "title": "Linux Kernel & LKM Reverse Engineering",
    "level": "expert",
    "track": "Systems & Hardware RE",
    "minutes": 34,
    "summary": "Dissect Linux Loadable Kernel Modules (.ko), file_operations/ioctl handlers, kallsyms, kprobes/eBPF tracing, and QEMU+GDB kernel debugging.",
    "objectives": [
      "Understand .ko relocatable ELF structure, init_module/cleanup_module, and struct file_operations",
      "Debug a Linux kernel and custom module inside QEMU with GDB and vmlinux symbols",
      "Trace kernel execution dynamically using ftrace, kprobes, and bpftrace"
    ],
    "labIds": [
      "elf-parser",
      "stack"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "Linux Loadable Kernel Modules (.ko files) are relocatable ELF objects (ET_REL) linked into the running kernel address space at load time by insmod or modprobe. Because modules register callbacks directly with kernel subsystems — character devices, netfilter hooks, procfs/sysfs entries — reversing a .ko is largely a matter of finding its registration calls and tracing the callback structures."
      },
      {
        "type": "h",
        "text": "Key entry points in a .ko module"
      },
      {
        "type": "table",
        "headers": [
          "Symbol / Section",
          "Role"
        ],
        "rows": [
          [
            ".modinfo",
            "Metadata strings: vermagic, license, author, depends, srcversion"
          ],
          [
            "init_module / .init.text",
            "Module initialization; registers misc_register / register_chrdev / proc_create"
          ],
          [
            "cleanup_module / .exit.text",
            "Teardown routine called on rmmod"
          ],
          [
            "struct file_operations",
            "Function pointer table: open, read, write, unlocked_ioctl, mmap, release"
          ],
          [
            "copy_from_user / copy_to_user",
            "Safe boundary transfers between user pointers and kernel memory (SMAP-safe)"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Booting a debuggable kernel in QEMU + GDB"
      },
      {
        "type": "code",
        "lang": "bash",
        "caption": "Launch a minimal Linux kernel in QEMU paused for GDB",
        "code": "# Boot bzImage with KASLR disabled (-append nokaslr) and GDB stub (-s -S)\nqemu-system-x86_64 \\\n  -kernel ./bzImage \\\n  -initrd ./rootfs.cpio.gz \\\n  -append \"console=ttyS0 nokaslr quiet\" \\\n  -nographic -s -S\n\n# Attach GDB with unstripped vmlinux symbols\ngdb ./vmlinux -ex \"target remote :1234\" -ex \"b start_kernel\" -ex \"c\"\n\n# After loading sample.ko inside the guest, get its .text address:\n# guest# cat /sys/module/sample/sections/.text\n# gdb>   add-symbol-file ./sample.ko 0xffffffffc0002000"
      },
      {
        "type": "h",
        "text": "Dynamic kernel visibility with ftrace & eBPF"
      },
      {
        "type": "p",
        "text": "On live test VMs where halting the whole kernel in GDB is impractical, Linux gives you first-class dynamic instrumentation. ftrace records function call graphs with negligible overhead, and bpftrace attaches kprobes to any non-inlined kernel symbol."
      },
      {
        "type": "code",
        "lang": "bash",
        "caption": "Tracing ioctl calls into a target kernel module with bpftrace",
        "code": "# Watch every call to sample_ioctl and print caller process + cmd argument\nsudo bpftrace -e 'kprobe:sample_ioctl {\n  printf(\"comm=%s pid=%d cmd=0x%lx arg=0x%lx\\n\", comm, pid, arg1, arg2);\n}'"
      },
      {
        "type": "callout",
        "kind": "note",
        "title": "Kernel hardening awareness",
        "text": "Modern Linux kernels (6.12+) commonly run with KASLR, SMEP, SMAP, KPTI, hardened usercopy, and Clang KCFI (FineIBT on x86-64). Always inspect /proc/cmdline and /boot/config-* so you know which protections are active in your lab VM."
      },
      {
        "type": "h",
        "text": "Hands-on exercises"
      },
      {
        "type": "ol",
        "items": [
          "Run readelf -h and modinfo on any .ko file under /lib/modules to confirm its ELF type is REL (Relocatable file).",
          "Open a small .ko in Ghidra 12.2, locate init_module, and follow the struct file_operations pointer to find unlocked_ioctl.",
          "Audit a teaching char-device module for missing bounds checks on copy_from_user lengths."
        ]
      }
    ],
    "quiz": [
      {
        "id": "lkr-1",
        "prompt": "What ELF file type is a Linux Loadable Kernel Module (.ko)?",
        "choices": [
          "ET_EXEC",
          "ET_DYN",
          "ET_REL (Relocatable)",
          "ET_CORE"
        ],
        "answer": 2,
        "explain": "Kernel modules are ET_REL object files relocated by the kernel module loader against exported kernel symbols."
      },
      {
        "id": "lkr-2",
        "prompt": "Which field of struct file_operations handles ioctl() calls from user-space processes?",
        "choices": [
          "read_iter",
          "unlocked_ioctl",
          "poll",
          "fsync"
        ],
        "answer": 1,
        "explain": "Modern Linux drivers register their ioctl handler in the unlocked_ioctl (and optionally compat_ioctl) field."
      },
      {
        "id": "lkr-3",
        "prompt": "Why must Linux drivers use copy_from_user() instead of dereferencing a user pointer directly?",
        "choices": [
          "User memory is big-endian",
          "SMAP blocks direct kernel dereference of user pages, and user pointers may be unmapped or malicious",
          "copy_from_user compresses the buffer",
          "Direct dereferencing only works in C++"
        ],
        "answer": 1,
        "explain": "copy_from_user validates address ranges, temporarily toggles SMAP (stac/clac), and safely handles page faults."
      }
    ]
  },
  {
    "slug": "hypervisor-re",
    "title": "Hypervisor & Virtualization RE",
    "level": "expert",
    "track": "Systems & Hardware RE",
    "minutes": 32,
    "summary": "Understand hardware virtualization internals (Intel VT-x VMCS/VMEXIT, AMD-V SVM, EPT/NPT) and how analysts inspect thin hypervisors and VBS/HVCI.",
    "objectives": [
      "Explain VMX root vs non-root operation, VMCS fields, and why specific instructions trigger VMEXITs",
      "Describe how Extended Page Tables (EPT) separate guest physical addresses from host physical addresses",
      "Understand Windows VBS/HVCI Virtual Trust Levels (VTL0 vs VTL1) and hypervisor introspection concepts"
    ],
    "labIds": [
      "x86-stepper",
      "pe-parser"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "Hardware virtualization adds a privilege layer beneath Ring 0 — often informally called Ring -1. Modern OS security (Windows VBS/HVCI, macOS Hypervisor.framework), cloud isolation, and advanced analysis sandboxes all rely on Intel VT-x or AMD-V. Reverse engineering virtualization code requires knowing how the CPU switches between guest and host."
      },
      {
        "type": "h",
        "text": "Intel VT-x vs AMD-V architecture"
      },
      {
        "type": "table",
        "headers": [
          "Concept",
          "Intel VT-x",
          "AMD-V (SVM)"
        ],
        "rows": [
          [
            "Control structure",
            "VMCS (opaque; accessed via vmread/vmwrite)",
            "VMCB (4 KiB plain memory struct)"
          ],
          [
            "Enter guest",
            "vmlaunch / vmresume",
            "vmrun"
          ],
          [
            "Trap to hypervisor",
            "VMEXIT (reason in VM_EXIT_REASON)",
            "VMEXIT (code in VMCB exitcode)"
          ],
          [
            "Second-level paging",
            "EPT (Extended Page Tables)",
            "NPT / RVI (Nested Page Tables)"
          ],
          [
            "Hypercall instruction",
            "vmcall",
            "vmmcall"
          ]
        ]
      },
      {
        "type": "h",
        "text": "How a VMEXIT handler looks in disassembly"
      },
      {
        "type": "p",
        "text": "When a guest executes an intercepted instruction (CPUID, RDMSR, CR3 access, EPT violation, or VMCALL), the CPU saves guest state into the VMCS and jumps to the host RIP registered in HOST_RIP. The hypervisor saves general-purpose registers, reads VM_EXIT_REASON (field 0x4402) via vmread, dispatches a C handler, advances guest RIP, and executes vmresume."
      },
      {
        "type": "code",
        "lang": "asm",
        "caption": "Recognizing Intel VT-x VMCS inspection in disassembly",
        "code": "vmexit_entry:\n  push    rax\n  push    rcx\n  push    rdx\n  ; ... save remaining guest GPRs into guest_regs struct ...\n  mov     eax, 0x4402          ; VMCS field: VM_EXIT_REASON\n  vmread  rcx, rax             ; rcx = exit reason (e.g., 10 = CPUID, 48 = EPT violation)\n  mov     eax, 0x681e          ; VMCS field: GUEST_RIP\n  vmread  rdx, rax\n  call    handle_vmexit        ; C dispatcher\n  ; ... restore guest GPRs ...\n  vmresume                     ; return to VMX non-root guest"
      },
      {
        "type": "h",
        "text": "EPT splitting & Windows VBS/VTLs"
      },
      {
        "type": "p",
        "text": "EPT maps Guest Physical Addresses (GPA) to Host Physical Addresses (HPA) with independent Read, Write, and Execute permissions. Security hypervisors use EPT execute-only pages for stealthy memory introspection, and Windows Virtualization-Based Security (VBS) uses EPT to isolate VTL1 (Secure Kernel / HVCI) so even a compromised VTL0 Ring-0 kernel cannot modify code-integrity policies or steal LSA secrets."
      },
      {
        "type": "callout",
        "kind": "note",
        "title": "Recognizing hypervisor code statically",
        "text": "In Ghidra or IDA, search for vmxon, vmptrld, vmread, vmwrite, vmlaunch, or invvpid (Intel), or vmrun/vmload/vmsave (AMD). Mapping the constants passed to vmread/vmwrite against Intel SDM Appendix B immediately reveals what the hypervisor intercepts."
      },
      {
        "type": "h",
        "text": "Hands-on exercises"
      },
      {
        "type": "ol",
        "items": [
          "Look up VMCS field encodings 0x4402 (VM_EXIT_REASON), 0x681e (GUEST_RIP), and 0x201a (EPT_POINTER) in the Intel SDM.",
          "Trace how an EPT violation (exit reason 48) lets a hypervisor distinguish data reads from instruction fetches on the same page.",
          "Check msinfo32 on a Windows 11 system to observe Virtualization-based security and HVCI status."
        ]
      }
    ],
    "quiz": [
      {
        "id": "hyp-1",
        "prompt": "Which Intel VT-x instruction reads a field such as VM_EXIT_REASON from the active VMCS?",
        "choices": [
          "rdmsr",
          "vmread",
          "mov cr0",
          "cpuid"
        ],
        "answer": 1,
        "explain": "Intel VMCS memory is architecturally opaque; hypervisors must use vmread and vmwrite to access fields."
      },
      {
        "id": "hyp-2",
        "prompt": "What does EPT (Extended Page Tables) translate?",
        "choices": [
          "Virtual addresses directly to disk sectors",
          "Guest Physical Addresses (GPA) to Host Physical Addresses (HPA)",
          "IPv4 addresses to MAC addresses",
          "Syscall numbers to function pointers"
        ],
        "answer": 1,
        "explain": "EPT provides second-level address translation from guest physical frames to host physical RAM with separate R/W/X bits."
      },
      {
        "id": "hyp-3",
        "prompt": "In Windows VBS, what is the relationship between VTL0 and VTL1?",
        "choices": [
          "VTL0 is more privileged than VTL1",
          "VTL1 is a higher-trust isolated world (Secure Kernel) protected from VTL0 by the hypervisor",
          "VTL1 is user mode and VTL0 is kernel mode",
          "They are two CPU cache levels"
        ],
        "answer": 1,
        "explain": "Higher Virtual Trust Levels (VTL1) are isolated by Hyper-V EPT rules so even Ring 0 in VTL0 cannot tamper with VTL1 memory."
      }
    ]
  },
  {
    "slug": "game-anticheat-re",
    "title": "Game Security & Anti-Cheat Architecture",
    "level": "expert",
    "track": "Systems & Hardware RE",
    "minutes": 28,
    "summary": "Defensive study of client-side integrity: how modern user-mode and kernel-mode anti-cheat systems monitor processes, handles, stacks, and telemetry.",
    "objectives": [
      "Understand the fundamental client-trust problem in multiplayer game security",
      "Explain how kernel anti-cheat telemetry works (handle callbacks, stack walking, image load notifications)",
      "Evaluate why server-side authority and statistical/behavioral validation remain essential"
    ],
    "labIds": [
      "ioctl-dispatch",
      "obfuscation"
    ],
    "blocks": [
      {
        "type": "callout",
        "kind": "legal",
        "title": "Defensive & educational scope",
        "text": "This lesson studies anti-cheat engineering from a systems-security and defensive architecture perspective. Never tamper with online games, violate Terms of Service, or bypass protections on software you do not own."
      },
      {
        "type": "p",
        "text": "Multiplayer games face one of the hardest threat models in computer security: the untrusted client. A player owns the hardware, OS, and network connection, yet the game studio wants fair competition. Modern anti-cheat engineering blends server-side validation with client-side integrity telemetry."
      },
      {
        "type": "h",
        "text": "Layered defensive architecture"
      },
      {
        "type": "table",
        "headers": [
          "Layer",
          "Mechanism",
          "What it detects or prevents"
        ],
        "rows": [
          [
            "Server authority",
            "Server simulates movement, hitboxes, visibility (fog-of-war)",
            "Eliminates whole classes of speed, teleport, and state-forgery bugs"
          ],
          [
            "Handle protection",
            "Kernel ObRegisterCallbacks strips PROCESS_VM_READ / WRITE",
            "Blocks external user-mode processes from reading/writing game memory"
          ],
          [
            "Image & driver checks",
            "PsSetLoadImageNotifyRoutine + Authenticode + HVCI checks",
            "Flags unsigned drivers, manual-mapped DLLs, and known vulnerable drivers"
          ],
          [
            "Call-stack auditing",
            "Periodic NMI/APC stack walks checking return addresses",
            "Detects threads executing from unbacked (non-image) memory regions"
          ],
          [
            "Integrity & obfuscation",
            "Code-section hashing, VM-virtualized checks, heartbeat attestation",
            "Raises the cost of static patching and detects desynchronized clients"
          ]
        ]
      },
      {
        "type": "h",
        "text": "Why kernel telemetry exists — and its trade-offs"
      },
      {
        "type": "p",
        "text": "Pure user-mode anti-cheats run at the same privilege level as any third-party tool, making API hooks trivial to spoof. Kernel drivers gain authoritative visibility via documented Windows callbacks (ObRegisterCallbacks, PsSetCreateProcessNotifyRoutine, PsSetLoadImageNotifyRoutine) and can verify system boot state (Secure Boot, TPM attestation, DSE/HVCI). The trade-off is high engineering risk: any bug in a Ring-0 driver affects system stability and security."
      },
      {
        "type": "code",
        "lang": "c",
        "caption": "Conceptual ObRegisterCallbacks pre-operation filter (defensive kernel API)",
        "code": "OB_PREOP_CALLBACK_STATUS OnPreOpenProcess(\n    PVOID RegistrationContext,\n    POB_PRE_OPERATION_INFORMATION Info)\n{\n    if (Info->Object == g_ProtectedGameProcess && !IsAllowedCaller(PsGetCurrentProcess())) {\n        // Strip memory read/write rights from unauthorized user-mode handles\n        Info->Parameters->CreateHandleInformation.DesiredAccess &=\n            ~(PROCESS_VM_READ | PROCESS_VM_WRITE | PROCESS_VM_OPERATION);\n    }\n    return OB_PREOP_SUCCESS;\n}"
      },
      {
        "type": "h",
        "text": "Server-side validation is irreplaceable"
      },
      {
        "type": "p",
        "text": "No client-side check can defeat every hardware or network adversary (such as external DMA or vision-based automation). Mature studios therefore treat client telemetry as a signal generator alongside server-side physics sanity checks, visibility culling, and replay/behavioral analytics."
      },
      {
        "type": "h",
        "text": "Hands-on exercises"
      },
      {
        "type": "ol",
        "items": [
          "Design a server-authoritative movement check for a 2D game: list three invariants the server must verify regardless of client packets.",
          "Review Microsoft’s documentation for ObRegisterCallbacks and list what altitude registration is required.",
          "Compare how stack-walking detects unbacked executable memory versus how YARA scans static signatures."
        ]
      }
    ],
    "quiz": [
      {
        "id": "gac-1",
        "prompt": "What Windows kernel API allows a defensive driver to strip PROCESS_VM_READ/WRITE from handles opened to a protected process?",
        "choices": [
          "CreateRemoteThread",
          "ObRegisterCallbacks",
          "VirtualAllocEx",
          "NtQuerySystemInformation"
        ],
        "answer": 1,
        "explain": "ObRegisterCallbacks registers pre/post callbacks on Object Manager handle creation and duplication."
      },
      {
        "id": "gac-2",
        "prompt": "Why is server-side authority considered essential even when a game uses a kernel anti-cheat?",
        "choices": [
          "Kernel drivers cannot run on Windows 11",
          "The client machine is ultimately untrusted, so the server must enforce game invariants and visibility",
          "Servers have faster GPUs",
          "User-mode code cannot use TCP"
        ],
        "answer": 1,
        "explain": "Client integrity raises the bar and provides telemetry, but only the server is outside the player’s physical control."
      },
      {
        "id": "gac-3",
        "prompt": "What anomaly does a kernel stack walk look for when auditing running threads?",
        "choices": [
          "Functions with more than two parameters",
          "Return addresses pointing into unbacked executable memory rather than signed loaded modules",
          "Threads using floating-point registers",
          "High stack alignment"
        ],
        "answer": 1,
        "explain": "Manually mapped code often lacks a backing file/module entry, leaving suspicious return addresses on the call stack."
      }
    ]
  },
  {
    "slug": "hardware-attacks",
    "title": "Hardware RE: UART, JTAG/SWD, Flash & Fault/Side-Channel Intro",
    "level": "expert",
    "track": "Systems & Hardware RE",
    "minutes": 34,
    "summary": "Extract firmware and debug embedded targets directly from the PCB: UART serial consoles, JTAG/SWD, SPI flash dumping, and an introduction to glitching and power analysis.",
    "objectives": [
      "Identify UART, JTAG, and SWD headers on a PCB and determine voltage levels and baud rates safely",
      "Dump SPI NOR flash chips using flashrom and locate bootloader/kernel/rootfs partitions",
      "Explain the physical principles behind voltage fault injection (glitching) and power side-channel analysis (SPA/DPA/CPA)"
    ],
    "labIds": [
      "uart-boot",
      "hex",
      "strings"
    ],
    "blocks": [
      {
        "type": "p",
        "text": "When a vendor does not publish firmware downloads — or encrypts OTA updates — reverse engineering starts on the circuit board. Hardware RE bridges electronics and binary analysis: you identify the SoC and memory chips, tap debug interfaces, extract raw flash bytes, and hand the resulting image to Binwalk, Ghidra, and QEMU."
      },
      {
        "type": "h",
        "text": "Common PCB interfaces"
      },
      {
        "type": "table",
        "headers": [
          "Interface",
          "Typical pins",
          "Primary use in RE"
        ],
        "rows": [
          [
            "UART (Serial)",
            "GND, TX, RX (often 3.3V or 1.8V)",
            "Watch boot logs, interrupt U-Boot, access root console"
          ],
          [
            "JTAG",
            "TCK, TMS, TDI, TDO, TRST, GND",
            "Full CPU halt/step, memory dump, boundary scan via OpenOCD"
          ],
          [
            "SWD (ARM)",
            "SWDIO, SWCLK, GND, RST",
            "2-pin ARM Cortex-M debug interface (ST-Link, J-Link, CMSIS-DAP)"
          ],
          [
            "SPI Flash",
            "CS, CLK, MOSI (DI), MISO (DO), VCC, GND",
            "Dump full 8-pin SOIC NOR flash off-board or in-circuit with flashrom"
          ],
          [
            "eMMC / NAND",
            "CLK, CMD, D0..D7 or parallel bus",
            "Extract multi-GB Linux/Android partitions from routers and smart devices"
          ]
        ]
      },
      {
        "type": "h",
        "text": "UART triage and SPI flash dumping"
      },
      {
        "type": "p",
        "text": "Always measure pin voltages with a multimeter before connecting a USB-UART adapter (never feed 5V into a 1.8V or 3.3V SoC!). Once GND and TX are found, connect at common baud rates (115200 8N1 is the most frequent on Linux SoCs, 57600 or 38400 on older devices) or measure the narrowest bit pulse on a logic analyzer: baud ≈ 1 / pulse_width_seconds."
      },
      {
        "type": "code",
        "lang": "bash",
        "caption": "Reading a UART console and dumping SPI NOR flash with flashrom",
        "code": "# Connect to a 3.3V USB-UART adapter at 115200 8N1\npicocom -b 115200 /dev/ttyUSB0\n\n# Dump an 8-pin SPI flash twice with an FT232H/CH341A programmer and verify hashes\nflashrom -p ft2232_spi:type=232H -r dump1.bin\nflashrom -p ft2232_spi:type=232H -r dump2.bin\nsha256sum dump1.bin dump2.bin   # Identical hashes confirm a clean read\n\n# Carve partitions from the flash dump\nbinwalk -e dump1.bin"
      },
      {
        "type": "h",
        "text": "Intro to fault injection & side-channel analysis"
      },
      {
        "type": "p",
        "text": "When JTAG/SWD is locked by fuses and flash is encrypted or on-die, hardware researchers study physical leakage and fault models on authorized test targets:"
      },
      {
        "type": "ul",
        "items": [
          "Voltage / clock / EM fault injection (glitching): briefly dipping Vcc or injecting an electromagnetic pulse at a precise nanosecond offset can cause a CPU to mis-fetch or skip a conditional branch (such as a secure-boot check or read-out protection check).",
          "Simple Power Analysis (SPA): visually inspecting a current trace on an oscilloscope to spot key-dependent branches (e.g., naive square-and-multiply RSA).",
          "Differential / Correlation Power Analysis (DPA/CPA): collecting thousands of power traces across known inputs and correlating instantaneous current draw (Hamming weight/distance) against key-byte hypotheses to recover symmetric keys.",
          "Hardware countermeasures: dual-rail logic, redundant security checks with random delays, voltage/glitch detectors, and masking/blinding of cryptographic state."
        ]
      },
      {
        "type": "callout",
        "kind": "warn",
        "title": "Safety & authorization",
        "text": "Only probe hardware you own or are explicitly authorized to test. Disconnect mains power before probing PCBs, verify logic voltage levels (1.8V vs 3.3V) before attaching tools, and back up flash dumps twice before ever writing."
      },
      {
        "type": "h",
        "text": "Hands-on exercises"
      },
      {
        "type": "ol",
        "items": [
          "Complete the UART Baud-Rate & Boot Log lab to tune serial framing and extract the MTD rootfs offset from a simulated router boot.",
          "Calculate the baud rate if a logic analyzer measures a minimum single-bit pulse width of 8.68 microseconds (1 / 8.68e-6 ≈ 115,207 -> 115200 baud).",
          "Review open-source educational power-analysis demos to see how CPA correlates power traces with AES S-box outputs."
        ]
      }
    ],
    "quiz": [
      {
        "id": "hw-1",
        "prompt": "Why should you dump an SPI flash chip twice and compare SHA-256 hashes?",
        "choices": [
          "SPI chips encrypt the first read",
          "Loose clip contacts or bus contention can flip bits silently; matching hashes verify a clean read",
          "flashrom requires two files to run",
          "The second read is always faster"
        ],
        "answer": 1,
        "explain": "In-circuit clips often suffer noise or contention; two identical hashes give confidence the image is not corrupted."
      },
      {
        "id": "hw-2",
        "prompt": "A logic analyzer measures a shortest UART bit pulse of ~8.68 µs. What standard baud rate is the device using?",
        "choices": [
          "9600",
          "38400",
          "57600",
          "115200"
        ],
        "answer": 3,
        "explain": "1 / 0.00000868 s ≈ 115,207 bps, which matches standard 115200 baud."
      },
      {
        "id": "hw-3",
        "prompt": "What does Correlation Power Analysis (CPA) exploit to recover secret keys?",
        "choices": [
          "Default administrator passwords on UART",
          "Statistical correlation between a chip’s instantaneous power consumption and intermediate cryptographic bit transitions",
          "Unstripped ELF debug symbols",
          "Unencrypted Wi-Fi packets"
        ],
        "answer": 1,
        "explain": "CMOS switching power depends on Hamming weight/distance of data being processed, leaking key bits across many traces."
      }
    ]
  }
]
