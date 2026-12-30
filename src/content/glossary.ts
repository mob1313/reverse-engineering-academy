export type GlossaryEntry = { term: string; definition: string; related?: string[] }

export const glossary: GlossaryEntry[] = [
  {
    term: 'ABI',
    definition:
      'Application Binary Interface: the binary-level contract that specifies calling conventions, data layout, register usage, name mangling, and how object files and executables interact with the operating system and other modules. Compilers, linkers, loaders, and debuggers all rely on the same ABI so separately compiled code can call each other.',
    related: ['calling convention', 'System V AMD64 ABI', 'AAPCS64', 'name mangling'],
  },
  {
    term: 'AAPCS64',
    definition:
      'Procedure Call Standard for the Arm 64-bit Architecture. Integer and pointer arguments travel in X0–X7, floating-point and SIMD arguments in V0–V7, the return value in X0 (or V0), and the stack must be 16-byte aligned at public interfaces. X19–X28, X29 (FP), and SP are callee-saved.',
    related: ['ABI', 'AArch64', 'calling convention'],
  },
  {
    term: 'AArch64',
    definition:
      'The 64-bit execution state of the Armv8-A architecture and later. It provides 31 general-purpose 64-bit registers (X0–X30), a dedicated stack pointer, a program counter that is not a GPR, and 32 128-bit SIMD/FP registers. Instructions are fixed-width 32-bit encodings in A64.',
    related: ['AAPCS64', 'PAC', 'BTI', 'opcode'],
  },
  {
    term: 'anti-debug',
    definition:
      'Techniques a program uses to detect or hinder a debugger, such as checking PEB.BeingDebugged, timing RDTSC deltas, scanning for INT3 patches, or calling ptrace(PTRACE_TRACEME). Analysts typically patch the checks, hide the debugger, or run under an emulator that does not expose the same artifacts.',
    related: ['PEB', 'ptrace', 'breakpoint', 'dynamic analysis'],
  },
  {
    term: 'anti-disassembly',
    definition:
      'Obfuscation that makes a linear or recursive disassembler recover the wrong instruction stream. Common tricks include overlapping instructions, opaque predicates that hide the real successor, and junk bytes after unconditional jumps that a linear sweep still decodes.',
    related: ['disassembler', 'opaque predicate', 'CFG', 'obfuscation'],
  },
  {
    term: 'ASLR',
    definition:
      'Address Space Layout Randomization: the loader and kernel place the stack, heap, shared libraries, and (with PIE) the main executable at unpredictable bases on each run. ASLR raises the cost of returning to a fixed gadget address; information leaks and partial overwrites are the usual bypasses.',
    related: ['PIE', 'KASLR', 'NX', 'RELRO'],
  },
  {
    term: 'assembler',
    definition:
      'A tool that translates assembly mnemonics into machine code and object files. Reverse engineers use assemblers (and inline assemblers in debuggers) to patch instructions, write shellcode, and rebuild small stubs when the original source is unavailable.',
    related: ['opcode', 'mnemonic', 'disassembler', 'shellcode'],
  },
  {
    term: 'basic block',
    definition:
      'A maximal straight-line sequence of instructions with a single entry and a single exit. Control may enter only at the first instruction and leave only at the last, which is typically a branch, call, return, or the instruction immediately before another block’s entry.',
    related: ['CFG', 'dominator', 'IR'],
  },
  {
    term: 'breakpoint',
    definition:
      'A debugger stop point. Software breakpoints overwrite an instruction with a trap (INT3 / 0xCC on x86, BRK on AArch64). Hardware breakpoints use debug registers and can fire on execute, read, or write without modifying memory. Watchpoints are the data-oriented form of hardware breakpoints.',
    related: ['watchpoint', 'debugger', 'INT3', 'ptrace'],
  },
  {
    term: 'BSS',
    definition:
      'Block Started by Symbol: the uninitialized data region of a program. In ELF it is typically the .bss section (SHT_NOBITS), which occupies virtual memory at load time but no bytes in the file. Loaders zero this region before the program starts.',
    related: ['ELF', 'section', 'PE'],
  },
  {
    term: 'BSim',
    definition:
      'Ghidra’s Behavioral Similarity engine. It hashes decompiler-derived function features so analysts can match functions across binaries even after recompilation, useful for library identification and malware lineage when FLIRT-style byte signatures fail.',
    related: ['FLIRT', 'FID', 'decompiler', 'signature'],
  },
  {
    term: 'BTI',
    definition:
      'Branch Target Identification, an Armv8.5-A control-flow integrity feature. Indirect branches must land on a BTI landing-pad instruction (BTI c, BTI j, or BTI jc). A mismatched landing pad raises a Branch Target Exception, blocking many JOP/COP gadgets.',
    related: ['AArch64', 'CFI', 'PAC', 'CET'],
  },
  {
    term: 'calling convention',
    definition:
      'The rules for how a caller passes arguments, where the callee leaves the return value, which registers must be preserved, and how the stack is aligned and cleaned. Getting the convention wrong produces plausible-looking but incorrect decompilation and broken patches.',
    related: ['ABI', 'System V AMD64 ABI', 'Microsoft x64 calling convention', 'AAPCS64'],
  },
  {
    term: 'canary',
    definition:
      'A secret stack cookie placed between local buffers and saved control data. On function return the compiler-emitted check compares the cookie to a global value and aborts if they differ, detecting many contiguous stack overflows. Also called a stack canary, GS cookie, or stack protector value.',
    related: ['GS cookie', 'stack frame', 'NX', 'RELRO'],
  },
  {
    term: 'CET',
    definition:
      'Intel Control-flow Enforcement Technology. Indirect Branch Tracking (IBT) requires indirect branches to land on ENDBR32/ENDBR64. Shadow Stack (SHSTK) keeps a hardware copy of return addresses and faults on mismatch. Together they constrain ROP and many COP/JOP attacks.',
    related: ['shadow stack', 'CFI', 'ROP', 'BTI'],
  },
  {
    term: 'CFG',
    definition:
      'Control Flow Graph: a directed graph whose nodes are basic blocks and whose edges are possible control transfers (falls-through, branches, calls that return, and exception edges when modeled). CFG recovery is the backbone of function analysis, decompilation, and many obfuscation schemes.',
    related: ['basic block', 'dominator', 'CFG flattening', 'decompiler'],
  },
  {
    term: 'CFG flattening',
    definition:
      'An obfuscation that replaces structured control flow with a dispatcher loop and a state variable. Original blocks become switch cases; the dispatcher decides the next case. The CFG looks like a star or a single large loop, hiding the original branches until the state machine is recovered.',
    related: ['CFG', 'obfuscation', 'opaque predicate', 'MBA'],
  },
  {
    term: 'CFI',
    definition:
      'Control-Flow Integrity: a family of defenses that restrict indirect calls, jumps, and returns to a computed set of legal targets. Implementations include Windows Control Flow Guard, Clang CFI, Arm BTI/PAC, and Intel CET. CFI also names DWARF Call Frame Information used for unwinding.',
    related: ['Control Flow Guard', 'CET', 'BTI', 'PAC', 'unwind info'],
  },
  {
    term: 'code cave',
    definition:
      'A run of unused or padding bytes inside a mapped executable section, often alignment NOPs or leftover space between functions. Patchers place trampolines or extra logic in caves so they do not need to extend the image or add a new section.',
    related: ['trampoline', 'inline hook', 'section'],
  },
  {
    term: 'compiler',
    definition:
      'A translator from source language to assembly or machine code, usually via one or more intermediate representations. Compiler choices (optimization level, inlining, register allocation, exception model) dominate the shape of the binary a reverse engineer sees.',
    related: ['IR', 'ABI', 'decompiler', 'name mangling'],
  },
  {
    term: 'Control Flow Guard',
    definition:
      'Microsoft’s coarse-grained CFI for Windows. The compiler inserts checks before indirect calls; the loader builds a bitmap of valid call targets from the Guard CF function table in the load-config directory. A failed check terminates the process.',
    related: ['CFI', 'PE', 'CET'],
  },
  {
    term: 'copy relocation',
    definition:
      'An ELF dynamic relocation (for example R_X86_64_COPY) that tells the loader to copy a symbol’s initial bytes from a shared library into the executable’s BSS. It exists so non-PIC executables can take the address of a libc object such as stdout. Modern PIE builds prefer GOT indirection instead.',
    related: ['relocation', 'ELF', 'GOT', 'PIE'],
  },
  {
    term: 'cross-reference',
    definition:
      'A recorded relationship between two program locations, usually written xref. Code xrefs include calls and jumps; data xrefs include reads, writes, and address-taken uses. Xref lists are the fastest way to find every caller of a function or every user of a string.',
    related: ['xref', 'function', 'disassembler'],
  },
  {
    term: 'data flow',
    definition:
      'How values move through a program: definitions, uses, and the paths that connect them. Data-flow analyses such as reaching definitions, liveness, and constant propagation underpin decompiler variable recovery, dead-code elimination, and taint tracking.',
    related: ['SSA', 'IR', 'taint analysis', 'decompiler'],
  },
  {
    term: 'debugger',
    definition:
      'A tool that controls a live process or core dump: starting and stopping execution, inspecting registers and memory, setting breakpoints, and single-stepping. Examples include GDB, LLDB, WinDbg, and x64dbg. Dynamic analysis usually starts here.',
    related: ['breakpoint', 'watchpoint', 'dynamic analysis', 'ptrace'],
  },
  {
    term: 'decompiler',
    definition:
      'A tool that lifts machine code to a higher-level representation, typically C-like pseudocode. Internally it recovers the CFG, lifts to IR, converts to SSA, reconstructs types and variables, and structures control flow. Output is a hypothesis, not original source.',
    related: ['IR', 'SSA', 'CFG', 'type recovery', 'disassembler'],
  },
  {
    term: 'delay import',
    definition:
      'A PE import that is resolved on first call rather than at process start. The delay-load directory names the DLL and a thunk array; a helper stub loads the library and patches the IAT slot. Malware and large applications use delay loads to hide dependencies or speed startup.',
    related: ['IAT', 'PE', 'thunk', 'import'],
  },
  {
    term: 'demangling',
    definition:
      'Recovering a human-readable C++, Rust, Swift, or D signature from a mangled linker symbol. The mangled name encodes namespaces, templates, and parameter types. Tools such as c++filt, llvm-cxxfilt, and built-in decompiler demanglers reverse the encoding.',
    related: ['name mangling', 'ABI', 'RTTI'],
  },
  {
    term: 'DEP',
    definition:
      'Data Execution Prevention, the Windows name for marking data pages non-executable. It is the OS policy built on the hardware NX bit. With DEP enabled, injected stack or heap bytes cannot be executed unless the attacker first changes page permissions or reuses existing code.',
    related: ['NX', 'W^X', 'ROP', 'ASLR'],
  },
  {
    term: 'disassembler',
    definition:
      'A tool that decodes machine-code bytes into assembly mnemonics and operands. Recursive descent follows control flow from known entries; linear sweep decodes sequentially and is easier to confuse with data or anti-disassembly. Capstone is a widely used disassembly library.',
    related: ['opcode', 'mnemonic', 'CFG', 'anti-disassembly', 'decompiler'],
  },
  {
    term: 'DLL',
    definition:
      'Dynamic-Link Library: a PE module that exports functions and data for other modules to import. DLLs have a preferred image base, an export directory, and usually DllMain. On Unix the analogous artifacts are shared objects (.so) and Mach-O dylibs.',
    related: ['PE', 'IAT', 'export', 'import', 'loader'],
  },
  {
    term: 'dominator',
    definition:
      'In a CFG, node D dominates node N if every path from the entry to N goes through D. Immediate dominators form the dominator tree used to find natural loops, place SSA phi nodes, and structure decompiler output. Post-dominators play the same role from the exit.',
    related: ['CFG', 'SSA', 'phi node', 'basic block'],
  },
  {
    term: 'DWARF',
    definition:
      'A debugging-information format used with ELF (and sometimes other containers). Compilation units, DIEs, attributes, location lists, and line tables describe types, variables, inlined functions, and source mapping. .eh_frame unwind data is closely related but is a runtime exception format, not full DWARF debug info.',
    related: ['PDB', 'unwind info', 'type recovery', 'ELF'],
  },
  {
    term: 'dynamic analysis',
    definition:
      'Studying a program while it runs or while an emulator executes its instructions. Debuggers, tracers, sandboxes, DBI frameworks, and taint engines are dynamic tools. Dynamic analysis observes real values and unpacked code that static analysis may never see.',
    related: ['static analysis', 'debugger', 'instrumentation', 'emulator'],
  },
  {
    term: 'dynamic linker',
    definition:
      'The runtime loader that maps shared libraries, applies relocations, and resolves imported symbols. On Linux this is ld.so (PT_INTERP); on Windows, ntdll’s loader; on macOS, dyld. Lazy PLT binding, RELRO, and IFUNC resolvers all run inside this component.',
    related: ['loader', 'GOT', 'PLT', 'relocation', 'lazy binding'],
  },
  {
    term: 'ELF',
    definition:
      'Executable and Linkable Format, the standard object, executable, shared-library, and core-dump format on Linux and many Unix systems. An ELF file has a header, program headers for the loader, optional section headers for linkers and tools, and segments such as PT_LOAD and PT_DYNAMIC.',
    related: ['PE', 'Mach-O', 'GOT', 'PLT', 'relocation'],
  },
  {
    term: 'emulator',
    definition:
      'Software that executes guest instructions on a host without requiring the original CPU or full operating system. Unicorn emulates CPU and memory; QEMU can emulate a whole machine. Emulation is used for unpacking, shellcode analysis, and firmware bring-up.',
    related: ['dynamic analysis', 'shellcode', 'instrumentation'],
  },
  {
    term: 'endianness',
    definition:
      'The byte order of multi-byte integers in memory. Little-endian stores the least significant byte at the lowest address (x86, AArch64 in the usual configuration). Big-endian stores the most significant byte first. Misreading endianness produces nonsense immediates, pointers, and magic values.',
    related: ['opcode', 'PE', 'ELF'],
  },
  {
    term: 'entry point',
    definition:
      'The address where execution of a module begins. ELF records it in e_entry; PE in AddressOfEntryPoint; Mach-O in LC_MAIN or LC_UNIXTHREAD. For packed binaries the file entry is often the unpacker stub, and the original entry point (OEP) is recovered only after unpacking.',
    related: ['loader', 'packing', 'unpacking', 'stub'],
  },
  {
    term: 'entropy',
    definition:
      'A measure of byte-value randomness, usually Shannon entropy on a 0–8 scale for bytes. Packed, compressed, or encrypted regions often score above ~7.0, while ordinary code and text score lower. Entropy maps help locate overlays, packed sections, and embedded payloads.',
    related: ['packing', 'overlay', 'unpacking', 'signature'],
  },
  {
    term: 'epilogue',
    definition:
      'The instruction sequence that tears down a stack frame and returns: restoring callee-saved registers, releasing stack space, checking a canary, and executing RET (or the architecture’s return). Recognizing epilogues helps bound functions when symbols are missing.',
    related: ['prologue', 'stack frame', 'canary', 'function'],
  },
  {
    term: 'exception handling',
    definition:
      'The runtime machinery that transfers control when a fault or throw occurs. Windows uses SEH/VEH and PE exception directories; Itanium and many Unix ABIs use unwind tables and personality routines; C++ adds LSDA landing pads. Reverse engineers read these tables to recover try/catch structure.',
    related: ['SEH', 'unwind info', 'LSDA', 'DWARF'],
  },
  {
    term: 'export',
    definition:
      'A symbol a module publishes for other modules to import. PE exports live in the export directory (names, ordinals, and RVAs, including forwarders). ELF exports are dynamic symbols with default or protected visibility. Export tables are a primary source of recovered function names.',
    related: ['import', 'DLL', 'IAT', 'ELF'],
  },
  {
    term: 'FID',
    definition:
      'Function ID, Ghidra’s hash-based library-function identification. FID databases store hashes of function bodies and relationships so Ghidra can apply names and signatures to statically linked library code, complementary to FLIRT and BSim.',
    related: ['FLIRT', 'BSim', 'signature'],
  },
  {
    term: 'FLIRT',
    definition:
      'Fast Library Identification and Recognition Technology, IDA’s signature system for recognizing statically linked library functions from byte patterns and CRC metadata. FLAIR is the companion toolkit that builds .sig files from libraries. IDA 9.5 introduced FLIRT 2.0 with broader matching.',
    related: ['signature', 'FID', 'BSim', 'static analysis'],
  },
  {
    term: 'format string',
    definition:
      'A bug class and analysis pattern around printf-family functions. If attacker-controlled data is used as the format argument, specifiers such as %x, %s, and %n can leak or write memory. In reverse engineering, format strings also recover argument counts and types at call sites.',
    related: ['calling convention', 'xref'],
  },
  {
    term: 'function',
    definition:
      'A unit of code with a defined entry, a calling convention, and usually a return. Disassemblers recover functions from symbols, call targets, prologues, and exception metadata. Stripped binaries force heuristic function starts, which is why FID, FLIRT, and unwind data matter.',
    related: ['prologue', 'epilogue', 'calling convention', 'CFG'],
  },
  {
    term: 'fuzzing',
    definition:
      'Automated testing that feeds mutated or generated inputs to a program and watches for crashes, hangs, or sanitizer reports. Coverage-guided fuzzers such as AFL++ and libFuzzer are standard for finding memory-safety bugs that reverse engineering then triages.',
    related: ['dynamic analysis', 'crash dump'],
  },
  {
    term: 'GOT',
    definition:
      'Global Offset Table: an ELF data table of addresses used for position-independent access to globals and imported functions. Code loads a GOT slot (often RIP-relative) instead of embedding an absolute address. The .got.plt portion holds addresses filled in by PLT resolution.',
    related: ['PLT', 'GOT/PLT', 'PIC', 'relocation', 'lazy binding'],
  },
  {
    term: 'GOT/PLT',
    definition:
      'The paired ELF mechanism for calling shared-library functions. A call goes to a PLT stub, which jumps through a GOT slot. On first call the slot still points back into the PLT resolver; after lazy binding it holds the real function address. Full RELRO resolves everything at load time and makes the GOT read-only.',
    related: ['GOT', 'PLT', 'lazy binding', 'RELRO', 'IAT'],
  },
  {
    term: 'GS cookie',
    definition:
      'Microsoft’s /GS stack cookie. The compiler stores a cookie derived from __security_cookie in the frame and calls __security_check_cookie in the epilogue. The load-config directory records SecurityCookie. It is the Windows counterpart of a stack canary.',
    related: ['canary', 'PE', 'stack frame'],
  },
  {
    term: 'heap',
    definition:
      'Dynamically allocated process memory managed by an allocator (ptmalloc, jemalloc, Windows NT heap, and others). Heap metadata, freelists, and chunk headers are frequent reverse-engineering targets for use-after-free, overflow, and allocator-fingerprinting work.',
    related: ['stack', 'dynamic analysis'],
  },
  {
    term: 'IAT',
    definition:
      'Import Address Table: the PE table of resolved import addresses. At load time the Windows loader writes each imported function’s address into the IAT; calls typically go through a thunk that jumps or calls through that slot. The Import Lookup Table (INT) holds the names or ordinals used to fill the IAT.',
    related: ['PE', 'import', 'thunk', 'GOT', 'delay import'],
  },
  {
    term: 'IFUNC',
    definition:
      'GNU indirect function: a symbol whose resolver runs at relocation time and returns the real implementation address, often chosen by CPU feature (for example memcpy variants). In ELF this appears as STT_GNU_IFUNC and relocations such as R_X86_64_IRELATIVE. Disassemblers must not treat the resolver as the callee.',
    related: ['relocation', 'dynamic linker', 'ELF'],
  },
  {
    term: 'immediate',
    definition:
      'An operand encoded inside the instruction itself rather than in a register or memory, such as the 0x10 in add rax, 0x10. Immediate size and sign-extension rules are architecture-specific and matter when reconstructing constants and jump targets.',
    related: ['opcode', 'mnemonic', 'RIP-relative addressing'],
  },
  {
    term: 'import',
    definition:
      'A symbol a module consumes from another module. PE imports are listed per DLL in the import directory; ELF imports are undefined dynamic symbols resolved against DT_NEEDED libraries. Import lists quickly reveal networking, crypto, process, and UI capabilities.',
    related: ['export', 'IAT', 'GOT', 'DLL'],
  },
  {
    term: 'inline hook',
    definition:
      'A detour that overwrites the first bytes of a function with a jump to a trampoline or handler, then executes the stolen bytes and returns to the original body. Unlike IAT hooks, inline hooks work for internal functions and syscalls stubs, but they must preserve instruction boundaries.',
    related: ['trampoline', 'IAT', 'instrumentation', 'code cave'],
  },
  {
    term: 'instrumentation',
    definition:
      'Inserting probes into a program to observe or modify behavior. Static instrumentation rewrites the binary; dynamic binary instrumentation (Frida, DynamoRIO, Pin, QBDI) rewrites code at runtime. Coverage, taint, and API tracing are typical instrumentation products.',
    related: ['dynamic analysis', 'taint analysis', 'inline hook'],
  },
  {
    term: 'INT3',
    definition:
      'The x86 breakpoint instruction, opcode 0xCC. Debuggers replace the first byte of an instruction with 0xCC; when the CPU executes it, a #BP exception is delivered to the debugger, which restores the original byte. Scanning for unexpected 0xCC bytes is a classic anti-debug check.',
    related: ['breakpoint', 'opcode', 'anti-debug'],
  },
  {
    term: 'IR',
    definition:
      'Intermediate Representation: an architecture-neutral instruction language used between lifting and decompilation. Examples include Ghidra P-code, Binary Ninja LLIL/MLIL/HLIL, IDA microcode, RetDec LLVM IR, and angr VEX. Analyses such as SSA, constant folding, and type recovery run on IR.',
    related: ['P-code', 'microcode', 'SSA', 'decompiler'],
  },
  {
    term: 'jump table',
    definition:
      'A compiler-generated table used to implement dense switch statements or computed gotos. The code bounds-checks an index and jumps through table entries (absolute addresses, relative offsets, or RVAs). Recovering the table is required for a complete CFG of the switch.',
    related: ['CFG', 'basic block', 'RVA'],
  },
  {
    term: 'KASLR',
    definition:
      'Kernel Address Space Layout Randomization: the kernel image, modules, and often kernel heap and stacks are placed at randomized bases at boot. Kernel exploits need an infoleak or a side channel to defeat KASLR before they can target fixed gadgets or structures.',
    related: ['ASLR', 'PIE'],
  },
  {
    term: 'lazy binding',
    definition:
      'Deferring ELF symbol resolution until the first call through a PLT stub. The GOT slot initially points back into the PLT; the dynamic linker resolves the symbol, writes the real address, and jumps to it. LD_BIND_NOW or full RELRO forces eager binding.',
    related: ['PLT', 'GOT', 'RELRO', 'dynamic linker'],
  },
  {
    term: 'linker',
    definition:
      'The tool that combines object files and libraries into an executable or shared module, resolving symbols and emitting relocations. Static linking copies library code into the image; dynamic linking records imports for the loader. Linker scripts and default ABI rules decide section layout.',
    related: ['relocation', 'loader', 'ABI', 'ELF'],
  },
  {
    term: 'loader',
    definition:
      'The operating-system component that maps an executable and its libraries into a process, applies relocations, sets page permissions, and transfers control to the entry point. Understanding the loader explains ASLR slides, IAT/GOT contents, and TLS callbacks.',
    related: ['dynamic linker', 'entry point', 'ASLR', 'relocation'],
  },
  {
    term: 'LSDA',
    definition:
      'Language-Specific Data Area: the C++ (and similar) exception table referenced by DWARF/ARM unwind records. It lists call-site ranges, landing pads, and type-info pointers. Decompilers parse the LSDA to recover try/catch regions that never appear as ordinary branches.',
    related: ['exception handling', 'unwind info', 'DWARF'],
  },
  {
    term: 'Mach-O',
    definition:
      'The Mach object format used by macOS, iOS, and related Apple platforms. A Mach-O file starts with a magic (for example MH_MAGIC_64) followed by load commands such as LC_SEGMENT_64, LC_SYMTAB, LC_LOAD_DYLIB, and LC_MAIN. Universal (fat) binaries wrap multiple architecture slices.',
    related: ['ELF', 'PE', 'loader'],
  },
  {
    term: 'MBA',
    definition:
      'Mixed Boolean-Arithmetic: obfuscation that rewrites simple expressions using equivalent combinations of bitwise and arithmetic operators, for example replacing x + y with (x ^ y) + 2 * (x & y). MBA identities inflate IR and defeat naive pattern matching until they are simplified.',
    related: ['obfuscation', 'IR', 'opaque predicate'],
  },
  {
    term: 'microcode',
    definition:
      'IDA’s internal IR, produced by the processor module and consumed by the decompiler. Microcode exists at several maturity levels; plugins can inspect or transform it before C-like output is generated. Other tools use different IR names for the same role.',
    related: ['IR', 'decompiler', 'P-code'],
  },
  {
    term: 'mnemonic',
    definition:
      'The human-readable name of an instruction, such as MOV, ADD, or LDR. Assemblers map mnemonics plus operands to opcodes; disassemblers do the reverse. The same mnemonic can have many encodings depending on operand size and addressing mode.',
    related: ['opcode', 'assembler', 'disassembler'],
  },
  {
    term: 'name mangling',
    definition:
      'Encoding a rich language symbol into a linker-safe identifier. The Itanium C++ ABI produces names such as _ZN3Foo3barEi; Microsoft C++ uses a different scheme starting with ?. Mangling preserves overloads and templates so the linker can distinguish them.',
    related: ['demangling', 'ABI', 'RTTI'],
  },
  {
    term: 'NX',
    definition:
      'No-eXecute: a page-table bit (XD on Intel, XN on Arm) that prevents instruction fetch from a page. Combined with W^X policy, NX stops classic stack and heap shellcode. Exploitation then shifts to code reuse such as ROP.',
    related: ['DEP', 'W^X', 'ROP', 'ASLR'],
  },
  {
    term: 'obfuscation',
    definition:
      'Transformations that preserve behavior while making analysis harder: packing, string encryption, control-flow flattening, opaque predicates, MBA, virtualization, and anti-disassembly. Obfuscation raises cost; it rarely makes a determined analyst’s recovery impossible.',
    related: ['packing', 'CFG flattening', 'MBA', 'opaque predicate', 'anti-disassembly'],
  },
  {
    term: 'opcode',
    definition:
      'The numeric encoding of an instruction’s operation, sometimes including prefixes and opcode-extension bits. On x86, opcodes are variable length and may include REX/VEX/EVEX prefixes, ModR/M, and SIB. On AArch64, each opcode is a 32-bit word.',
    related: ['mnemonic', 'immediate', 'disassembler', 'assembler'],
  },
  {
    term: 'opaque predicate',
    definition:
      'A branch condition that is invariant at runtime (always true or always false) but difficult for an analyzer to prove. Compilers of obfuscators use opaque predicates to keep dead paths in the CFG, confusing both disassembly and decompilation.',
    related: ['obfuscation', 'CFG', 'anti-disassembly', 'MBA'],
  },
  {
    term: 'overlay',
    definition:
      'Bytes appended after the last mapped section of a PE, ELF, or similar file. Overlays are not loaded by the ordinary image mapping, so installers, packed payloads, and authenticode-unrelated blobs often live there. High entropy in an overlay is a common packing hint.',
    related: ['PE', 'entropy', 'packing'],
  },
  {
    term: 'P-code',
    definition:
      'Ghidra’s register-transfer IR. Each machine instruction lifts to one or more P-code operations over varnodes. The decompiler builds SSA on P-code, which is also the substrate for Ghidra’s symbolic analyses and SLEIGH processor specifications.',
    related: ['IR', 'SSA', 'decompiler', 'microcode'],
  },
  {
    term: 'packing',
    definition:
      'Compressing or encrypting a program’s original code and data, then wrapping it in a stub that restores the image at runtime. UPX is a benign packer; commercial protectors add anti-debug and virtualization. Packed files show few imports, high entropy, and an unusual entry point.',
    related: ['unpacking', 'entropy', 'stub', 'obfuscation'],
  },
  {
    term: 'PAC',
    definition:
      'Pointer Authentication Codes, an Armv8.3-A feature. Instructions such as PACIASP sign a pointer with a key and modifier; AUTIASP authenticates it. Failed authentication yields a poisoned pointer that faults on use, protecting return addresses and some function pointers.',
    related: ['AArch64', 'BTI', 'CFI', 'ROP'],
  },
  {
    term: 'PDB',
    definition:
      'Program Database, Microsoft’s debug-information container. A PDB stores types, symbols, source line maps, and sometimes inlining data for PE binaries. Even stripped executables may still have a matching PDB on a symbol server, which can restore names and types.',
    related: ['DWARF', 'PE', 'type recovery'],
  },
  {
    term: 'PE',
    definition:
      'Portable Executable, the Windows format for EXEs, DLLs, SYS drivers, and EFI images. A PE begins with an MZ DOS stub, a PE signature at e_lfanew, a COFF header, an optional header with data directories, and section headers. Imports, relocations, resources, and TLS all hang off those directories.',
    related: ['ELF', 'Mach-O', 'IAT', 'RVA', 'DLL'],
  },
  {
    term: 'PEB',
    definition:
      'Process Environment Block, a Windows user-mode structure reachable from the TEB. It holds the image base, loader data (InMemoryOrderModuleList), process parameters, and debug flags such as BeingDebugged and NtGlobalFlag. Malware and anti-debug checks read the PEB directly.',
    related: ['anti-debug', 'TLS', 'loader'],
  },
  {
    term: 'phi node',
    definition:
      'An SSA operator that selects a value based on which predecessor block was taken. After a branch join, x3 = phi(x1 from B1, x2 from B2) gives the merged variable a single definition. Decompilers later replace phi nodes with ordinary assignments or copies.',
    related: ['SSA', 'dominator', 'IR', 'CFG'],
  },
  {
    term: 'PIC',
    definition:
      'Position-Independent Code: code that runs correctly regardless of its load address, typically by using PC-relative addressing and GOT indirection instead of absolute addresses. Shared libraries are almost always PIC; PIE executables are PIC main programs.',
    related: ['PIE', 'GOT', 'RIP-relative addressing', 'relocation'],
  },
  {
    term: 'PIE',
    definition:
      'Position-Independent Executable: a main program built as ET_DYN so ASLR can slide its base. PIE binaries use the same PC-relative and GOT techniques as shared libraries. Non-PIE executables load at a fixed preferred base and are easier to exploit with hardcoded addresses.',
    related: ['PIC', 'ASLR', 'ELF', 'relocation'],
  },
  {
    term: 'PLT',
    definition:
      'Procedure Linkage Table: ELF stubs that implement calls to shared-library functions. Each imported function has a PLT entry that jumps through the GOT. The first PLT entry (PLT0) is the lazy resolver trampoline into the dynamic linker.',
    related: ['GOT', 'GOT/PLT', 'lazy binding', 'stub', 'thunk'],
  },
  {
    term: 'prologue',
    definition:
      'The instruction sequence that sets up a function frame: saving the return address or frame pointer, allocating locals, spilling callee-saved registers, and optionally planting a stack canary. Prologues are a primary heuristic for finding function starts in stripped code.',
    related: ['epilogue', 'stack frame', 'function', 'canary'],
  },
  {
    term: 'ptrace',
    definition:
      'The Unix system call debuggers use to attach to a process, read and write its memory, and intercept signals. A process may call ptrace(PTRACE_TRACEME) so a second debugger cannot attach, which is a common Linux anti-debug check.',
    related: ['debugger', 'anti-debug', 'breakpoint'],
  },
  {
    term: 'red zone',
    definition:
      'On the System V AMD64 ABI, the 128 bytes below RSP that a leaf function may use without adjusting the stack pointer. Signal handlers and the Microsoft x64 ABI do not honor a red zone, so kernel and Windows code must not assume those bytes survive.',
    related: ['System V AMD64 ABI', 'stack frame', 'calling convention'],
  },
  {
    term: 'relocation',
    definition:
      'A record that tells the linker or loader to patch an address or offset once the final layout is known. ELF uses REL/RELA entries (R_X86_64_JUMP_SLOT, R_AARCH64_RELATIVE, and others). PE uses base-relocation blocks so ASLR can slide the image. Without relocations, hardcoded addresses would break.',
    related: ['ASLR', 'PIE', 'GOT', 'loader', 'copy relocation'],
  },
  {
    term: 'RELRO',
    definition:
      'RELocation Read-Only: an ELF hardening that remaps the GOT and related dynamic data read-only after relocation. Partial RELRO protects .init_array and similar sections; full RELRO also resolves all symbols at load time and protects the GOT, blocking many GOT-overwrite attacks.',
    related: ['GOT', 'lazy binding', 'NX', 'canary'],
  },
  {
    term: 'RIP-relative addressing',
    definition:
      'x86-64 addressing that computes an effective address as RIP plus a displacement, for example lea rax, [rip+0x1234] or mov rax, [rip+got_slot]. It is the default way PIC/PIE code reaches globals, strings, and the GOT without absolute addresses.',
    related: ['PIC', 'PIE', 'GOT', 'x86-64'],
  },
  {
    term: 'ROP',
    definition:
      'Return-Oriented Programming: chaining short instruction sequences that end in RET (gadgets) by planting a fake stack of return addresses. ROP reuses existing executable code, so it works under NX. CET shadow stacks, PAC, and ASLR all exist in part to make ROP harder.',
    related: ['NX', 'CET', 'shadow stack', 'PAC', 'shellcode'],
  },
  {
    term: 'RTTI',
    definition:
      'Run-Time Type Information: compiler-emitted metadata that supports C++ dynamic_cast and typeid. On the Itanium ABI, a vtable slot points at a typeinfo object; on MSVC, RTTI complete-object locators sit before the vtable. Recovering RTTI rebuilds class names and hierarchies in stripped C++ binaries.',
    related: ['vtable', 'name mangling', 'type recovery'],
  },
  {
    term: 'RVA',
    definition:
      'Relative Virtual Address: an offset from a PE image’s loaded base. File tools convert among file offset, RVA, and VA using section headers. Data directories, import thunks, and exception tables store RVAs so the same file works after ASLR slides the image.',
    related: ['PE', 'relocation', 'ASLR'],
  },
  {
    term: 'section',
    definition:
      'A named contiguous region of an object file, such as .text, .data, .rodata, or .reloc. Linkers and reverse-engineering tools use sections for permissions, symbols, and debug info. ELF program headers, not sections, are what the kernel loader actually maps.',
    related: ['ELF', 'PE', 'BSS', 'overlay'],
  },
  {
    term: 'SEH',
    definition:
      'Structured Exception Handling, the Windows mechanism for hardware faults and software exceptions. x86 SEH historically walked a linked list of registration records on the stack; x64 SEH uses .pdata unwind info and a language-specific handler. SAFESEH and SEHOP harden the 32-bit form.',
    related: ['exception handling', 'unwind info', 'PE'],
  },
  {
    term: 'shadow stack',
    definition:
      'A second stack that stores return addresses separately from the ordinary call stack. On return, the CPU compares the two copies and faults on mismatch. Intel CET SHSTK is the mainstream hardware implementation; software shadow stacks exist as well.',
    related: ['CET', 'ROP', 'CFI'],
  },
  {
    term: 'shellcode',
    definition:
      'A compact, usually position-independent instruction sequence used as an exploit payload. Classic shellcode is injected into a writable-then-executable buffer; modern exploits more often use it as a final stage after ROP changes page permissions or after a loader maps it.',
    related: ['ROP', 'NX', 'PIC', 'assembler'],
  },
  {
    term: 'signature',
    definition:
      'A pattern used to recognize code, files, or behavior: FLIRT/FID function signatures, YARA rules, packer signatures in Detect It Easy, and antivirus byte or heuristic signatures. Good signatures balance uniqueness against resilience to recompilation and packing.',
    related: ['FLIRT', 'YARA', 'FID', 'entropy'],
  },
  {
    term: 'SMT',
    definition:
      'Satisfiability Modulo Theories: deciding whether a formula is satisfiable under theories such as bit-vectors and arrays. Reverse-engineering tools feed SMT solvers (Z3, Bitwuzla) path constraints from symbolic execution to recover keys, opaque predicates, and input conditions.',
    related: ['symbolic execution', 'opaque predicate', 'IR'],
  },
  {
    term: 'SSA',
    definition:
      'Static Single Assignment: an IR form in which every variable is assigned exactly once. Joins use phi nodes. SSA simplifies constant propagation, dead-code elimination, and decompiler expression recovery because each use has a unique definition.',
    related: ['phi node', 'IR', 'decompiler', 'data flow'],
  },
  {
    term: 'stack',
    definition:
      'A last-in, first-out memory region used for return addresses, saved registers, spilled arguments, and local variables. On x86-64 and AArch64 the stack grows toward lower addresses. Stack layout is ABI-defined and is the first thing a reverse engineer reconstructs for a function.',
    related: ['stack frame', 'heap', 'calling convention', 'canary'],
  },
  {
    term: 'stack frame',
    definition:
      'The stack region belonging to one function invocation. A typical frame holds saved RBP/X29, saved return state, callee-saved spills, locals, and outgoing argument space (including Microsoft x64 home space). Frame size and layout come from the prologue and unwind info.',
    related: ['stack', 'prologue', 'epilogue', 'unwind info', 'red zone'],
  },
  {
    term: 'static analysis',
    definition:
      'Examining a program without running it: parsing headers, disassembling, recovering CFGs, decompiling, matching signatures, and reading debug info. Static analysis scales to large binaries and malware that refuses to run, but it can miss packed or dynamically generated code.',
    related: ['dynamic analysis', 'disassembler', 'decompiler', 'CFG'],
  },
  {
    term: 'stub',
    definition:
      'A small piece of code that stands in for a fuller implementation. Examples include unpacker stubs at a packed file’s entry point, PLT stubs, delay-load stubs, and syscall stubs in ntdll. Analysts often reverse the stub first to find the real payload or target.',
    related: ['thunk', 'PLT', 'packing', 'entry point'],
  },
  {
    term: 'symbolic execution',
    definition:
      'Executing a program with symbolic rather than concrete inputs, collecting path constraints along each branch. An SMT solver then asks whether a path is feasible and which inputs reach a target. angr and Triton are common symbolic-execution frameworks for binaries.',
    related: ['SMT', 'IR', 'taint analysis', 'emulator'],
  },
  {
    term: 'syscall',
    definition:
      'The controlled transition from user mode to the kernel to request a service. Linux x86-64 uses SYSCALL with the number in RAX; AArch64 uses SVC #0 with the number in X8; Windows user code usually calls ntdll stubs that issue SYSCALL with the number in EAX. Tracing syscalls reveals file, network, and process behavior.',
    related: ['ABI', 'dynamic analysis', 'stub'],
  },
  {
    term: 'System V AMD64 ABI',
    definition:
      'The x86-64 calling convention used by Linux, BSD, macOS, and most Unix systems. Integer arguments go in RDI, RSI, RDX, RCX, R8, R9; further arguments go on the stack; the return value is in RAX (and RDX). There is a 128-byte red zone, and the stack must be 16-byte aligned before CALL.',
    related: ['ABI', 'calling convention', 'Microsoft x64 calling convention', 'red zone'],
  },
  {
    term: 'taint analysis',
    definition:
      'Tracking how marked input bytes influence registers, memory, and control flow. Dynamic taint analysis is used to find which input bytes reach a crash, a crypto key, or a comparison. Static taint on IR is coarser but does not require execution.',
    related: ['data flow', 'instrumentation', 'symbolic execution'],
  },
  {
    term: 'thunk',
    definition:
      'A short adapter function that adjusts calling convention, this-pointers, or addresses before transferring to the real target. Import thunks jump through the IAT; incremental-link thunks and C++ adjustor thunks are common in MSVC output. Thunks look like tiny functions with a single jump.',
    related: ['stub', 'IAT', 'PLT', 'vtable'],
  },
  {
    term: 'TLS',
    definition:
      'Thread-Local Storage: per-thread copies of variables. ELF uses PT_TLS and TLS relocations; PE uses the TLS directory and callbacks that run before the entry point. TLS callbacks are a classic Windows persistence and anti-debug surprise because they execute before main or DllMain in some load orders.',
    related: ['PE', 'ELF', 'loader', 'entry point'],
  },
  {
    term: 'trampoline',
    definition:
      'A small code sequence that saves state, jumps to a hook or far target, and later resumes original execution. Inline hooks copy stolen instructions into a trampoline so the original function can still run. PLT resolver stubs are another trampoline-like pattern.',
    related: ['inline hook', 'code cave', 'stub'],
  },
  {
    term: 'type recovery',
    definition:
      'Inferring variable and structure types from how a binary uses memory: pointer dereferences, field offsets, calling-convention slots, and RTTI. Debug info (DWARF, PDB) makes recovery exact; stripped binaries rely on heuristics inside the decompiler.',
    related: ['decompiler', 'DWARF', 'PDB', 'RTTI'],
  },
  {
    term: 'unpacking',
    definition:
      'Recovering the original image from a packed or protected binary. Approaches include dumping memory at the original entry point, emulating the stub, or using a debugger to break after the unpacker restores pages. The dumped image usually needs import reconstruction.',
    related: ['packing', 'stub', 'entry point', 'IAT'],
  },
  {
    term: 'unwind info',
    definition:
      'Metadata that describes how to walk the stack and restore registers for a frame. x64 PE uses .pdata/.xdata; ELF uses .eh_frame (CIE/FDE) or .ARM.exidx; Mach-O uses compact unwind plus DWARF. Debuggers, exception dispatch, and function-boundary recovery all consume unwind info.',
    related: ['exception handling', 'stack frame', 'SEH', 'DWARF', 'LSDA'],
  },
  {
    term: 'virtual dispatch',
    definition:
      'Calling a C++ virtual method by loading a function pointer from the object’s vtable and performing an indirect call. Decompilers try to recover the class type so the call can be shown as obj->method() rather than a raw pointer jump.',
    related: ['vtable', 'RTTI', 'thunk'],
  },
  {
    term: 'vtable',
    definition:
      'Virtual table: a per-class array of virtual-function pointers. Each polymorphic object stores a vptr to its class vtable (or to a subobject vtable under multiple inheritance). Finding vtables recovers class layout, RTTI, and virtual-call targets in C++ binaries.',
    related: ['virtual dispatch', 'RTTI', 'thunk'],
  },
  {
    term: 'watchpoint',
    definition:
      'A debugger trap that fires when a memory location is read or written, usually implemented with hardware debug registers. Watchpoints are the standard way to find which instruction updates a flag, a canary, or a decrypted buffer.',
    related: ['breakpoint', 'debugger'],
  },
  {
    term: 'W^X',
    definition:
      'Write XOR Execute: a policy that a page may be writable or executable, but not both at the same time. Combined with NX, W^X blocks the classic pattern of writing shellcode and jumping to it. JIT engines must explicitly flip page permissions.',
    related: ['NX', 'DEP', 'shellcode'],
  },
  {
    term: 'x86-64',
    definition:
      'The 64-bit extension of the x86 architecture, also called AMD64 or Intel 64. It adds RAX–R15, RIP-relative addressing, a larger virtual address space, and a revised calling convention. Most desktop and server reverse-engineering work still starts on this ISA.',
    related: ['System V AMD64 ABI', 'Microsoft x64 calling convention', 'RIP-relative addressing', 'opcode'],
  },
  {
    term: 'xref',
    definition:
      'Short for cross-reference. In a disassembler, “jump to xref” or the xref list shows every location that calls, jumps to, reads, or writes the current address or symbol. Xrefs turn an isolated function or string into a map of its role in the program.',
    related: ['cross-reference', 'function', 'disassembler'],
  },
  {
    term: 'YARA',
    definition:
      'A pattern-matching language and engine for identifying files and memory regions from textual or binary signatures. A rule names strings (text, hex, or regex) and a boolean condition that can also query modules such as pe, elf, and math. YARA 4.6 is the 2026 release line used for malware classification and hunting.',
    related: ['signature', 'entropy', 'PE', 'ELF'],
  },
  {
    term: 'Microsoft x64 calling convention',
    definition:
      'The Windows x64 ABI. The first four integer or pointer arguments go in RCX, RDX, R8, R9; the first four floating-point arguments go in XMM0–XMM3; further arguments go on the stack. The caller allocates 32 bytes of home space. The return value is in RAX or XMM0. RSI, RDI, and XMM6–XMM15 are callee-saved, unlike System V.',
    related: ['ABI', 'calling convention', 'System V AMD64 ABI', 'x86-64'],
  },
  {
    term: 'crash dump',
    definition:
      'A snapshot of process or kernel state written when a fault occurs: registers, stacks, loaded modules, and often a subset of memory. User-mode minidumps and Linux core files let analysts debug a failure after the fact, including fuzzer crashes.',
    related: ['debugger', 'fuzzing', 'unwind info'],
  },
  {
    term: 'home space',
    definition:
      'The 32-byte shadow area that a Microsoft x64 caller must reserve above the return address so the callee can spill RCX, RDX, R8, and R9. Even functions with fewer than four arguments still have this space allocated by the caller. System V AMD64 has no equivalent home space.',
    related: ['Microsoft x64 calling convention', 'stack frame', 'calling convention'],
  },
]
