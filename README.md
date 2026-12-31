# REFORGE Academy

A complete, browser-based reverse engineering curriculum from first principles to expert analysis.

Live site (GitHub Pages): [https://mob1313.github.io/reverse-engineering-academy/](https://mob1313.github.io/reverse-engineering-academy/)

## What is included

- 54 lessons across Beginner, Intermediate, Advanced, and Expert (including Windows & Linux kernel driver RE, hypervisors, anti-cheat architecture, hardware UART/JTAG/flash & fault/side-channel intro, WebAssembly, Swift/Objective-C, OS mitigations, and QEMU/Qiling firmware emulation)
- 23 interactive labs: x86-64 and AArch64 steppers, stack-frame visualizer, hex editing, PE/ELF parsers, crackmes, decompilation drills, YARA, smali, WebAssembly bytecode reader, Windows IOCTL/IRP decoder, and UART boot-log console
- 4 level capstone projects (Beginner, Intermediate, Advanced, Expert) with deliverables, 100-point rubrics, hints, and revealable reference solutions
- 52-week mastery practice plan pairing site lessons and labs with verified free outside resources
- Quizzes after every lesson
- Glossary, cheat sheets, and curated resources current as of late 2026
- Progress, XP, and badges stored in `localStorage`

All crackmes and sample binaries are self-authored teaching artifacts. Practice only on software you own or are authorized to analyze.

Tool versions named in the lessons match the late-2026 landscape: Ghidra 12.2 (JDK 25), IDA 9.5, Binary Ninja 6.0, radare2 6.2.6, Cutter 2.5.0, Frida 17.32.x, YARA 4.6, and Detect It Easy 4.0.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://127.0.0.1:5173/`).

## Test and build

```bash
npm test
npm run build
npm run preview
```

`npm run build` typechecks, builds the static site into `dist/`, and copies `index.html` to `404.html` so client-side routes survive a refresh on GitHub Pages.

To reproduce the Pages build locally:

```bash
GITHUB_PAGES=1 npm run build
GITHUB_PAGES=1 npm run preview
```

Then open `http://127.0.0.1:4173/reverse-engineering-academy/`.

## Host on GitHub Pages

This project is meant to be served as a project site at:

`https://mob1313.github.io/reverse-engineering-academy/`

1. Create an empty GitHub repository named `reverse-engineering-academy` under the `mob1313` account.
2. Push this repository’s `main` branch to that GitHub remote. Do not add a second README on GitHub if it would create a conflicting first commit.
3. In the GitHub repository, open **Settings → Pages**.
4. Set **Source** to **GitHub Actions**.
5. Push to `main`, or run the **Deploy GitHub Pages** workflow manually.

The workflow in `.github/workflows/deploy.yml` installs dependencies, runs the engine tests, builds with base path `/reverse-engineering-academy/`, and deploys with the official `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages` actions.

GitHub Pages has no server rewrite rules. Deep links such as `/reverse-engineering-academy/learn/pe-format` are handled by `404.html`, which is a copy of the SPA shell. React Router then reads the path under the `/reverse-engineering-academy` basename.

## Curriculum map

1. **Beginner** — what RE is, ethics, number systems, memory, CPUs, compilers/linkers/loaders, lab setup, triage, intro x86
2. **Intermediate** — x64, calling conventions, AArch64, PE/ELF/Mach-O, static and dynamic analysis, Ghidra, IDA/Binary Ninja/radare2, debuggers, decompilation, patching, .NET/Java, Python bytecode
3. **Advanced** — RISC-V, anti-analysis, packers, obfuscation, VM protectors, malware triage, Android, iOS, Go/Rust, firmware, file formats, protocols, vulnerability research, CTF exploitation intro, OS mitigations, Swift/Objective-C, WebAssembly, QEMU/Qiling firmware emulation
4. **Expert** — symbolic execution, fuzzing, binary diffing, automation, AI-assisted RE, writing tools, career and practice, Windows kernel drivers, Linux kernel/LKMs, hypervisors & VT-x/VBS, game security & anti-cheat architecture, hardware RE (UART/JTAG/SWD/flash/glitching/CPA)
