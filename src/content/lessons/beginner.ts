import type { Lesson } from '../../types'

export const beginnerLessons: Lesson[] = [
  {
    slug: 'what-is-re',
    title: 'What Reverse Engineering Is',
    level: 'beginner',
    track: 'foundations',
    minutes: 18,
    summary:
      'Reverse engineering recovers how a program works from the artifacts you can inspect: binaries, bytecode, memory, and traces. This lesson frames the skill as analysis for interoperability, defense, vulnerability research, and CTF work, and separates static reading from dynamic observation.',
    objectives: [
      'Define reverse engineering as recovering behavior and structure from compiled or otherwise opaque artifacts.',
      'Name legitimate uses: interoperability, malware defense, vulnerability research, and authorized CTF or crackme practice.',
      'Distinguish static analysis from dynamic analysis and say when each is the better first move.',
      'Describe a repeatable analysis loop: identify, map, hypothesize, test, rename.',
      'State the practice boundary used in this academy: CTFs, crackmes, and binaries you own or are authorized to study.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Reverse engineering is the disciplined recovery of how a system behaves when you do not start from the original source. For software, that usually means a compiled binary, a bytecode module, firmware, a memory dump, or a network capture. You reconstruct data layouts, control flow, protocols, and intent well enough to explain the program, interoperate with it, defend against it, or find the bug that makes it unsafe.',
      },
      {
        type: 'p',
        text: 'The work is closer to reading a foreign machine than to guessing. Compilers, linkers, and CPUs leave structure behind: calling conventions, section names, import tables, string tables, and characteristic instruction sequences. Your job is to turn that structure into a model you can test. A useful model predicts what the next instruction, API call, or packet will do.',
      },
      { type: 'h', text: 'What you are actually recovering' },
      {
        type: 'ul',
        items: [
          'Control flow: which functions exist, how they call each other, and which branches decide success or failure.',
          'Data: constants, strings, structures, file formats, and how values move between registers, stack, and heap.',
          'Interfaces: system calls, library imports, device I/O, and on-wire or on-disk protocols.',
          'Intent: what the author wanted the program to do, including checks, parsers, and trust boundaries.',
        ],
      },
      {
        type: 'p',
        text: 'You rarely recover the original source text. Optimizing compilers discard names, inline helpers, and rewrite arithmetic. Two different C functions can compile to similar assembly. Reverse engineering succeeds when the recovered model is faithful to the machine, even if the reconstructed C is only an approximation.',
      },
      { type: 'h', text: 'Where the skill is used' },
      {
        type: 'table',
        headers: ['Use', 'Question you are answering', 'Typical artifacts'],
        rows: [
          [
            'Interoperability',
            'How does this format, protocol, or ABI work so a compatible tool can speak it?',
            'File headers, packet captures, exported APIs, your own test binaries',
          ],
          [
            'Malware defense',
            'What does this sample do, how does it persist, and which indicators should defenders hunt?',
            'Isolated lab samples, memory dumps, sandbox traces, YARA or capa hits',
          ],
          [
            'Vulnerability research',
            'Where does untrusted input reach a dangerous operation, and what invariant fails?',
            'Authorized targets, crash dumps, patched and unpatched builds you may study',
          ],
          [
            'CTF and crackmes',
            'What check must I satisfy, and which bytes or inputs make the program print the flag?',
            'Challenge binaries, self-authored crackmes, teaching listings in this academy',
          ],
        ],
      },
      {
        type: 'p',
        text: 'Those uses share a method and diverge on authorization. Interoperability work studies a format so two programs can exchange data. Defense work studies a hostile sample so an organization can detect and contain it. Vulnerability research studies a product under a bug-bounty policy, a coordinated-disclosure agreement, or ownership. CTF and crackme work studies binaries written to be solved. In every case the target and the rules of engagement come first.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Practice only on authorized artifacts',
        text: 'REFORGE Academy labs use teaching binaries, CTF-style challenges, crackmes, and programs you compile yourself. Do not reverse, patch, or run software you do not own or lack written permission to analyze. Commercial license terms, computer-misuse statutes, and anti-circumvention rules can all apply. The next lesson covers authorization, high-level CFAA and DMCA concepts, responsible disclosure, and lab isolation.',
      },
      { type: 'h', text: 'Static analysis and dynamic analysis' },
      {
        type: 'p',
        text: 'Static analysis inspects a program without executing the path you care about. You read headers, strings, imports, disassembly, and decompiler output. Static work is safe to start on a file that must never run on your host, and it scales: you can survey an entire binary before you commit to a debugger session. Its limit is uncertainty. Packed code, computed jumps, and encrypted strings hide the real program until something unpacks them.',
      },
      {
        type: 'p',
        text: 'Dynamic analysis observes a program while it runs: debuggers, tracers, emulators, and instrumented sandboxes. You watch registers change, breakpoints fire, and APIs receive real arguments. Dynamic work answers questions static listings leave open, such as which branch a particular input takes. Its cost is risk and setup. The sample executes, so it belongs in an isolated lab with snapshots, never on a daily-driver host.',
      },
      {
        type: 'table',
        headers: ['Question', 'Prefer static first', 'Prefer dynamic first'],
        rows: [
          ['What file type, architecture, and compiler is this?', 'Yes: file(1), hashes, Detect It Easy', 'Rarely needed'],
          ['Which strings, URLs, or mutex names are present?', 'Yes: strings, FLOSS, hex view', 'Useful if strings are decoded at runtime'],
          ['Which branch does this password take?', 'Read the compare and jump', 'Step the check with a candidate input'],
          ['What does the unpacked payload look like?', 'May only show the stub', 'Break after unpacking in a lab VM'],
          ['Is this sample safe to execute?', 'Always start here', 'Only inside an isolated snapshot'],
        ],
      },
      {
        type: 'p',
        text: 'Mature analysis alternates. You form a static hypothesis, then test it dynamically, then go back and rename functions and types so the next static read is clearer. That cycle is the analysis loop used throughout this academy.',
      },
      { type: 'diagram', id: 'analysis-loop' },
      { type: 'h', text: 'A first static look at a teaching binary' },
      {
        type: 'p',
        text: 'Even before you can read assembly, a few host tools tell you what you are holding. The example below is the kind of output you should expect from a small Linux crackme you compiled yourself. Treat every line as a claim to verify, not as a verdict.',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Identify a self-built teaching binary before opening a disassembler',
        code: `file ./gatekeeper
# ./gatekeeper: ELF 64-bit LSB pie executable, x86-64, dynamically linked, not stripped

sha256sum ./gatekeeper
# 3b1f...c90a  ./gatekeeper

strings -n 6 ./gatekeeper | head
# /lib64/ld-linux-x86-64.so.2
# Enter password:
# Access denied
# REFORGE{xor_is_reversible}`,
      },
      {
        type: 'p',
        text: 'file(1) reports the container and architecture. The hash is the sample identity you record in notes. strings shows human-readable clues, including the success message a crackme prints. None of those steps execute the program. That is the right first hour of reverse engineering: identify the artifact, write down what you know, and only then decide whether a debugger session is justified.',
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'A tiny check you might later recover from assembly',
        code: `#include <stdio.h>
#include <string.h>

int main(void) {
    char buf[32];
    fputs("Enter password: ", stdout);
    if (!fgets(buf, sizeof buf, stdin)) return 1;
    buf[strcspn(buf, "\\n")] = 0;
    if (strcmp(buf, "reforge") == 0) {
        puts("REFORGE{static_then_dynamic}");
        return 0;
    }
    puts("Access denied");
    return 1;
}`,
      },
      {
        type: 'p',
        text: 'If you compiled that program, static analysis would find the two strings and a compare against "reforge". Dynamic analysis would confirm that typing that password takes the success branch. The same pairing scales to real formats and real malware labs: read first, then observe, then write down a model that another analyst can check.',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Write the claim before you chase the bytes',
        text: 'A good note is a testable sentence: "The success path prints REFORGE{...} after a 11-byte XOR decode with key 0x37." If a later step contradicts the sentence, you update the model. Collecting screenshots without claims is how beginners get lost in a large binary.',
      },
      { type: 'h', text: 'What this academy will not ask you to do' },
      {
        type: 'ul',
        items: [
          'Bypass licensing, DRM, or anti-cheat on software you do not own.',
          'Analyze live malware on a host that holds personal accounts or work data.',
          'Treat a decompiler listing as original source, or a single tool hit as proof of malice.',
          'Skip the ethics and lab-setup lessons because a CTF binary "looks harmless."',
        ],
      },
      { type: 'h', text: 'How to start the next teaching binary' },
      {
        type: 'ol',
        items: [
          'Confirm the file is an academy lab, a CTF challenge, or a program you compiled.',
          'Record file(1) output and a SHA-256 hash before opening a disassembler.',
          'Collect strings and imports, then write one testable claim about the success path.',
          'Open a listing or decompiler view and map the functions that touch that claim.',
          'If a branch is still unclear, step it in the lab VM and rename what you confirmed.',
        ],
      },
      {
        type: 'p',
        text: 'The rest of the beginner track builds the vocabulary those later labs assume: number systems, process memory, CPU execution, the compile-link-load pipeline, a safe VM lab, first-look triage, and a first reading of x86-64. Keep the analysis loop in mind. Every later tool is a way to identify, map, hypothesize, test, or rename.',
      },
    ],
    quiz: [
      {
        id: 'what-is-re-q1',
        prompt: 'Which statement best describes reverse engineering of software?',
        choices: [
          'Rewriting a program from scratch without looking at the original binary',
          'Recovering behavior, structure, and intent from artifacts such as binaries, memory, and traces',
          'Running any downloaded executable on your host to see what windows it opens',
          'Encrypting source code so a compiler cannot optimize it',
        ],
        answer: 1,
        explain:
          'Reverse engineering reconstructs how a system works from the artifacts you can inspect. It is analysis and modeling. Running unknown files on a host is unsafe execution, not a definition of the skill.',
      },
      {
        id: 'what-is-re-q2',
        prompt: 'A defender needs to know which mutex name a suspected sample creates, but the file must not run on the analysis workstation yet. Which approach fits that constraint?',
        choices: [
          'Dynamic analysis on the host, because mutexes exist only at runtime',
          'Static analysis first: hashes, strings, imports, and format parsers, still without executing the sample',
          'Patching the sample so it cannot create mutexes, then emailing it to users',
          'Skipping identification and opening the file in a browser',
        ],
        answer: 1,
        explain:
          'Static triage can reveal strings, imports, and format details without executing the file. Dynamic confirmation belongs later, inside an isolated lab, if the static picture is incomplete.',
      },
      {
        id: 'what-is-re-q3',
        prompt: 'Which pairing of goal and practice matches this academy’s framing?',
        choices: [
          'Interoperability: recover a file format so a compatible reader can parse files you are allowed to process',
          'CTF practice: download a random commercial game and patch its license check',
          'Malware defense: detonate unknown samples on the same laptop used for banking',
          'Vulnerability research: publish exploit steps against a live service with no authorization',
        ],
        answer: 0,
        explain:
          'Interoperability is a classic legitimate use: understand a format or protocol well enough to exchange data under authorization. The other choices ignore ownership, isolation, or permission.',
      },
      {
        id: 'what-is-re-q4',
        prompt: 'In the analysis loop Identify → Map → Hypothesize → Test → Rename, what does Rename accomplish?',
        choices: [
          'It changes the sample hash so the file can no longer be identified',
          'It records recovered meaning in function, variable, and type names so the next pass is readable',
          'It strips symbols from a binary to make static analysis harder',
          'It replaces dynamic analysis with a single strings dump',
        ],
        answer: 1,
        explain:
          'Renaming is how recovered understanding becomes durable. After a test confirms a hypothesis, you label the function or field so later reading starts from a better map.',
      },
      {
        id: 'what-is-re-q5',
        prompt: 'Why is a decompiler listing treated as a hypothesis rather than original source?',
        choices: [
          'Decompilers always emit encrypted output that must be brute-forced',
          'Compilers discard names and rewrite code, so recovered C is a reconstruction that must be checked against the machine',
          'Decompilers can only run after the program has been executed on the host',
          'C source and assembly are required by law to be identical character for character',
        ],
        answer: 1,
        explain:
          'Optimization and missing symbols mean decompiler output is an aid. You confirm it against disassembly, data, and, when safe, dynamic observation.',
      },
    ],
    labIds: ['hex', 'strings'],
  },
  {
    slug: 'ethics-and-law',
    title: 'Ethics, Authorization, and the Law',
    level: 'beginner',
    track: 'foundations',
    minutes: 16,
    summary:
      'Reverse engineering skill is not permission. This lesson covers authorization, high-level CFAA and DMCA concepts, responsible disclosure, and isolated lab practice. It is educational framing only, not legal advice.',
    objectives: [
      'Explain why authorization and scope come before tools, curiosity, or a public write-up.',
      'Describe CFAA and DMCA at a high level as U.S. statutes that can apply to computer access and circumvention.',
      'Outline responsible disclosure: report to the owner or vendor, share enough to reproduce, and avoid surprise public dumps.',
      'List lab-isolation habits that keep analysis off production hosts and out of other people’s systems.',
      'Recognize that this lesson is educational framing, and that local law and contracts can differ.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Every later lesson assumes a rule that tools cannot enforce: you analyze systems you own or are authorized to study, inside a lab you control. Curiosity, a conference talk, or a copy of a binary on disk does not create permission. Authorization is a human and legal fact. It comes from ownership, a written engagement, a CTF rule set, a bug-bounty policy, or a license that actually allows the work.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Educational framing only',
        text: 'This lesson is not legal advice, not a compliance checklist, and not a substitute for counsel. Statutes, case law, contracts, and export rules differ by country and change over time. If a real engagement, employer policy, or disclosure decision matters, ask a qualified lawyer and follow the written rules of the system owner.',
      },
      { type: 'h', text: 'Authorization is the first artifact' },
      {
        type: 'p',
        text: 'Before you open a disassembler, write down who owns the target, what you are allowed to do, and where the work may run. A university CTF binary, a crackme you downloaded from the contest page, and a program you compiled yourself are typical authorized teaching targets. A random mobile app, a workplace production service, or a neighbor’s Wi-Fi router is not, unless a written scope says so.',
      },
      {
        type: 'ul',
        items: [
          'Ownership: you wrote it, your organization assigned it, or the challenge explicitly invites analysis.',
          'Scope: which hosts, accounts, versions, and techniques are in bounds. "Look at the login form" is not "scan the whole network."',
          'Environment: analysis stays in the lab or on systems the owner named. Production data and third-party users stay out of bounds.',
          'Time and disclosure: some programs require private reporting and a waiting period before any public write-up.',
        ],
      },
      {
        type: 'p',
        text: 'Scope also covers technique. Permission to reverse a CTF crackme does not include attacking the contest infrastructure. Permission to test a bounty target does not include social-engineering employees or retaining customer records. When a rule is ambiguous, stop and ask the owner. Guessing is how authorized research becomes an incident.',
      },
      { type: 'h', text: 'CFAA at a high level' },
      {
        type: 'p',
        text: 'In the United States, the Computer Fraud and Abuse Act (CFAA), 18 U.S.C. § 1030, is the federal computer-misuse statute people most often hear about. At a high level, it addresses accessing a protected computer without authorization, or exceeding authorized access, and related conduct such as damaging systems or trafficking in passwords. Courts and prosecutors have argued for years about what "without authorization" and "exceeds authorized access" mean in close cases, including terms-of-service disputes.',
      },
      {
        type: 'p',
        text: 'You do not need the case names to practice safely. The operational lesson is simpler: do not probe, log into, or extract data from systems you were not invited to use. A public website being reachable is not an invitation to dump its database. A CTF VPN is an invitation only for the challenge hosts named in the rules. Other countries have their own computer-misuse laws, such as the UK Computer Misuse Act, and those can apply even when you are sitting elsewhere.',
      },
      {
        type: 'table',
        headers: ['Situation', 'Authorization picture', 'Safer default'],
        rows: [
          [
            'Academy crackme or local CTF binary',
            'The publisher invites solving and analysis',
            'Analyze in your lab; follow contest rules',
          ],
          [
            'Program you compiled from your own source',
            'You own the artifact',
            'Experiment freely on your machines',
          ],
          [
            'Bug-bounty web app with a published policy',
            'Authorization is limited to the written scope',
            'Stay inside listed assets and techniques',
          ],
          [
            'Employer laptop and internal services',
            'Depends on job role and written policy',
            'Get explicit approval before testing',
          ],
          [
            'A stranger’s server or a pirated installer',
            'No authorization from the owner',
            'Do not analyze, scan, or run it as a target',
          ],
        ],
      },
      { type: 'h', text: 'DMCA at a high level' },
      {
        type: 'p',
        text: 'The Digital Millennium Copyright Act (DMCA) is a U.S. copyright statute. Section 1201 addresses circumvention of technological measures that control access to copyrighted works, and trafficking in circumvention tools. Reverse engineering, interoperability, security research, and encryption research appear in the statute and in periodic exemption proceedings, but those provisions are narrow, fact-specific, and easy to over-read from a blog post.',
      },
      {
        type: 'p',
        text: 'High-level takeaway: copyright law and anti-circumvention rules can apply even when you never "break into" a remote server. Studying a file format for interoperability, analyzing malware you are authorized to handle, and solving a crackme are different activities from defeating a commercial access control on software you merely purchased a limited license to use. Licenses and terms can add contractual limits on top of statutes. Other regions use different instruments, such as the EU Software Directive’s interoperability provisions. Again: this is orientation, not advice.',
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'A crackme is not a license to attack products',
        text: 'CTF binaries and self-authored checks exist so you can practice compares, jumps, and encodings. Using the same skills to bypass licensing, DRM, or anti-cheat on third-party software can implicate contract terms and anti-circumvention rules. Keep practice targets inside the academy, contests, and programs you own.',
      },
      { type: 'h', text: 'Responsible disclosure' },
      {
        type: 'p',
        text: 'If authorized research finds a real vulnerability, the ethical default is coordinated disclosure. You tell the owner or vendor privately, give them a fair chance to fix, and avoid surprising the public with a working exploit while users are still exposed. Many vendors publish a security contact, a bug-bounty policy, or a preferred advisory channel. CERT/CC and national CSIRTs can help when a vendor is unreachable, but they are not a shortcut around a working vendor process.',
      },
      {
        type: 'ol',
        items: [
          'Confirm you were authorized to find the issue, and stop testing once you have a clear reportable bug.',
          'Write a factual report: affected versions, impact, reproduction on a lab or in-scope system, and suggested mitigation. Omit unrelated customer data.',
          'Send the report through the published channel. Encrypt sensitive details if the vendor asks.',
          'Agree on a timeline. Industry practice is often measured in weeks to a few months, not hours, unless active exploitation changes the risk.',
          'Publish only after the owner has had a chance to respond, and only with details the situation warrants.',
        ],
      },
      {
        type: 'p',
        text: 'Good reports help defenders reproduce and patch. They do not include live customer records, persistence on production hosts, or "proof" that damages availability. If you accidentally access data beyond the minimum needed to demonstrate the bug, stop, document what happened, and tell the owner. Covering it up is worse than the original mistake.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'A minimal disclosure note for an in-scope teaching finding',
        code: `Title: Heap overflow in parse_record() of ExampleD 1.4.2
Reporter: academy-lab (authorized research build)
Impact: crash of the local parser; possible memory corruption
Repro: feed the attached 48-byte record to the vendor-supplied test harness
Fix idea: bound-check length before memcpy into the 32-byte stack buffer
Notes: no production systems were tested; sample files contain no customer data`,
      },
      { type: 'h', text: 'Lab isolation is an ethics control' },
      {
        type: 'p',
        text: 'Ethics includes not harming bystanders. Unknown binaries can steal tokens, encrypt disks, or scan networks. Running them on a host that holds personal mail, SSH keys, or an employer VPN is reckless even when the file later turns out to be a CTF challenge. Isolation keeps a mistake inside a disposable VM.',
      },
      {
        type: 'ul',
        items: [
          'Use a dedicated analysis VM with snapshots. Revert after risky dynamic work.',
          'Keep host-only or otherwise isolated networking unless the exercise requires a controlled lab network.',
          'Disable shared folders, clipboard sharing, and drag-and-drop when handling untrusted samples.',
          'Hash every sample, store it in a clearly labeled directory, and never execute unknown malware on the host.',
          'Do not point lab tools at the public internet "just to see" what a sample would contact, unless the lab design and authorization allow a simulated network.',
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Record identity before a sample ever runs',
        code: `mkdir -p "$HOME/reforge-lab/samples"
cp ./challenge.bin "$HOME/reforge-lab/samples/"
sha256sum "$HOME/reforge-lab/samples/challenge.bin"
# Keep the hash in your notes. Work on a copy inside the VM, not on the host original.`,
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'CTF rules are part of authorization',
        text: 'Contest infrastructure, other players, and organizer accounts are out of scope unless the rules say otherwise. Sharing flags during a live event, attacking the scoreboard, or scanning unrelated university networks can get you banned and can create legal risk. Read the rules the same way you read a bounty policy.',
      },
      { type: 'h', text: 'Professional habits that keep you inside the lines' },
      {
        type: 'ol',
        items: [
          'Write the authorization sentence in your notes before the first command.',
          'Prefer the least invasive technique that answers the question: static before dynamic, lab before production.',
          'Collect the minimum data needed. Redact secrets in screenshots and write-ups.',
          'Credit prior work. Do not republish someone else’s sample or exploit as if you discovered it.',
          'If you are unsure whether a target is in scope, stop. Ask the owner, the contest staff, or counsel.',
        ],
      },
      {
        type: 'p',
        text: 'The rest of this track teaches bits, memory, CPUs, and tools. Those skills are neutral. The decision to apply them is not. Carry this lesson into every lab: authorized target, isolated environment, honest notes, and disclosure that protects users when real bugs appear. The hex and strings labs use a self-authored teaching PE, which is the right first sample: you own the bytes, you can hash them, and nothing in the file needs to run.',
      },
    ],
    quiz: [
      {
        id: 'ethics-and-law-q1',
        prompt: 'What should you establish before reverse engineering a binary that is not a published CTF or academy lab?',
        choices: [
          'That a disassembler can open the file without crashing',
          'That you own the target or have authorization and a defined scope',
          'That the binary is smaller than 10 MB',
          'That a public write-up already exists, which automatically grants permission',
        ],
        answer: 1,
        explain:
          'Tooling success is irrelevant to permission. Ownership or explicit authorization, plus scope, comes first. A public write-up does not authorize you to repeat the work on someone else’s systems.',
      },
      {
        id: 'ethics-and-law-q2',
        prompt: 'Which high-level description of the U.S. CFAA matches this lesson?',
        choices: [
          'It is a file-format specification for PE executables',
          'It is a federal computer-misuse statute concerned with unauthorized access and related computer offenses',
          'It is a CPU flag that indicates signed overflow',
          'It is a YARA rule pack shipped with Detect It Easy',
        ],
        answer: 1,
        explain:
          'The CFAA, 18 U.S.C. § 1030, is the U.S. federal statute commonly discussed around unauthorized computer access. This lesson treats it only at that high level and is not legal advice.',
      },
      {
        id: 'ethics-and-law-q3',
        prompt: 'Why does this lesson mention the DMCA separately from the CFAA?',
        choices: [
          'DMCA replaces the need for authorization on any file you can download',
          'DMCA is a copyright statute whose anti-circumvention rules can apply even without breaking into a remote server',
          'DMCA is the Linux syscall ABI for x86-64',
          'DMCA requires every reverse engineer to publish source code',
        ],
        answer: 1,
        explain:
          'CFAA is about computer access and related misuse. DMCA § 1201 is about circumvention of technological protection measures and trafficking. Both can matter, and neither is explained here as legal advice.',
      },
      {
        id: 'ethics-and-law-q4',
        prompt: 'You find a crash in a product covered by a published bug-bounty policy. What is the responsible next step?',
        choices: [
          'Post a working exploit on social media the same day so users can "protect themselves"',
          'Keep testing unrelated production databases to measure maximum impact',
          'Report privately through the vendor’s published channel with a clear, minimal reproduction',
          'Sell the bug to the first buyer, because disclosure is optional once a bounty exists',
        ],
        answer: 2,
        explain:
          'Coordinated disclosure starts with a private, factual report to the owner or vendor. Expanding into out-of-scope data or surprise public exploit dumps harms users and can exceed authorization.',
      },
      {
        id: 'ethics-and-law-q5',
        prompt: 'Which lab habit best matches the isolation guidance in this lesson?',
        choices: [
          'Run unknown samples on the host so the debugger can see real user tokens',
          'Enable shared folders so malware can be copied quickly to the host Desktop',
          'Analyze untrusted files in a snapshot-backed VM, hash the sample, and keep host secrets out of the guest',
          'Disable hashing because hashes change when a file is copied into a VM',
        ],
        answer: 2,
        explain:
          'Isolation, snapshots, hashing, and keeping host credentials out of the guest are practical ethics controls. They limit harm if a sample is hostile or if you make a mistake.',
      },
    ],
    labIds: ['hex', 'strings'],
  },
  {
    slug: 'number-systems',
    title: 'Number Systems for Reverse Engineers',
    level: 'beginner',
    track: 'foundations',
    minutes: 24,
    summary:
      'Binaries speak in bits. This lesson covers binary and hexadecimal, two’s complement signed integers, endianness in memory dumps, and a working overview of IEEE-754 floating point so later listings and hex views make sense.',
    objectives: [
      'Convert among binary, decimal, and hexadecimal, and group bits into nibbles and bytes.',
      'Interpret fixed-width integers in two’s complement, including sign bits and overflow wrap.',
      'Read little-endian and big-endian layouts of the same integer in a hex dump.',
      'Explain IEEE-754 binary32 fields at overview level: sign, exponent, fraction, and special values.',
      'Use the numbers and endian labs to check conversions against a live bit view.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'A CPU does not store "the number 42" as a decimal glyph. It stores a fixed-width pattern of bits. Reverse engineers constantly translate among binary, hexadecimal, signed decimal, and the byte order those bits take in memory. If a dump looks "backwards," or a compare uses 0xFFFFFFFF as -1, the bug is usually in the reader’s number model, not in the program.',
      },
      { type: 'h', text: 'Binary, nibbles, and bytes' },
      {
        type: 'p',
        text: 'Binary is base 2. Each bit is a power of two: bit 0 is 1, bit 1 is 2, bit 2 is 4, and so on. A byte is eight bits and holds values 0 through 255 unsigned. Four bits make a nibble, which maps cleanly onto one hexadecimal digit. That mapping is why hex is the everyday notation in this field: two hex digits are exactly one byte.',
      },
      {
        type: 'table',
        headers: ['Binary', 'Hex', 'Unsigned decimal'],
        rows: [
          ['0000', '0', '0'],
          ['0001', '1', '1'],
          ['1001', '9', '9'],
          ['1010', 'A', '10'],
          ['1111', 'F', '15'],
          ['1111 1111', 'FF', '255'],
          ['0001 0000', '10', '16'],
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Hex to binary is a nibble expansion; binary to hex is the reverse grouping',
        code: `0x3C  =  0011 1100  =  32+16+8+4  =  60
0xA5  =  1010 0101  =  128+32+4+1 =  165

To read 0x7FFE:
  7    F    F    E
  0111 1111 1111 1110`,
      },
      {
        type: 'p',
        text: 'Shifts are cheap arithmetic in this notation. Left-shifting an unsigned value by n bits multiplies by 2^n if no bits fall off the left. Right-shifting an unsigned value divides by 2^n and discards the remainder. Masks isolate fields: value & 0xFF keeps the low byte; (value >> 8) & 0xFF keeps the next byte. You will use those two operations constantly when parsing headers by hand.',
      },
      {
        type: 'ul',
        items: [
          'One hex digit is one nibble; two hex digits are one byte.',
          '0x10 is 16, not 10. The leading 0x is a base marker, not part of the value.',
          'A 32-bit register dump is eight hex digits; a 64-bit dump is sixteen.',
          'When a header field is "wrong," check whether you read the bytes in the wrong endianness before you invent a new format.',
        ],
      },
      { type: 'h', text: 'Two’s complement' },
      {
        type: 'p',
        text: 'Signed integers on modern CPUs almost always use two’s complement. For an n-bit value, the high bit is the sign bit. Non-negative values look like ordinary binary. A negative value is formed by inverting all bits of the positive magnitude and adding one. The same bit pattern can be read as unsigned or signed; the instruction and the type you assign decide which reading is intended.',
      },
      {
        type: 'table',
        headers: ['8-bit pattern', 'Hex', 'Unsigned', 'Signed (two’s complement)'],
        rows: [
          ['0000 0000', '00', '0', '0'],
          ['0000 0001', '01', '1', '1'],
          ['0111 1111', '7F', '127', '127'],
          ['1000 0000', '80', '128', '-128'],
          ['1111 1110', 'FE', '254', '-2'],
          ['1111 1111', 'FF', '255', '-1'],
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Negating 5 in 8-bit two’s complement',
        code: `  5  =  0000 0101
 ~5  =  1111 1010
~5+1 =  1111 1011  =  0xFB  =  -5

Check: 0xFB as unsigned is 251. As signed 8-bit it is 251 - 256 = -5.`,
      },
      {
        type: 'p',
        text: 'Width matters. 0xFF is -1 as an 8-bit signed value and 255 as an unsigned byte. Sign-extending 0xFF to 32 bits produces 0xFFFFFFFF, which is still -1 at the wider width. Zero-extending produces 0x000000FF, which is 255. Compilers emit movsx or movsxd when C signed types widen, and movzx when unsigned types widen. Misreading that choice is a classic reverse-engineering error.',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Ask "signed or unsigned?" before you trust a branch',
        text: 'x86 uses different jumps for signed and unsigned comparisons: jl/jg versus jb/ja. ARM uses different condition codes on the same NZCV flags. If a bounds check looks wrong, confirm whether the compiler treated the value as signed. The bits did not change; the interpretation did.',
      },
      { type: 'h', text: 'Endianness' },
      {
        type: 'p',
        text: 'Endianness is the order of bytes when a multi-byte integer sits in memory. Little-endian stores the least significant byte at the lowest address. Big-endian stores the most significant byte at the lowest address. x86, x86-64, and almost all current ARM systems you will meet in user-mode labs are little-endian. Network protocols and some firmware images still use big-endian, often called network byte order.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'The 32-bit value 0x12345678 in memory',
        code: `Address:     +0  +1  +2  +3
Little:      78  56  34  12
Big:         12  34  56  78

A hex dump of a little-endian PE or ELF header therefore shows
multi-byte fields with the "low" byte first. 0x8664 (AMD64 machine)
appears as 64 86.`,
      },
      {
        type: 'p',
        text: 'Instruction encodings are a separate issue from data endianness, but the same dump rules apply when you read immediates out of a little-endian instruction stream. Disassemblers already swap bytes for display. Raw hex editors do not. When you patch a 32-bit immediate by hand, write the bytes in memory order, not in the order you pronounce the hex constant.',
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Endianness is about bytes, not bits inside a byte',
        text: 'Bit numbering inside a byte is a documentation convention. Endianness that affects dumps and parsers is the order of whole bytes. Do not reverse the bits of each byte when you "fix" a little-endian integer.',
      },
      { type: 'h', text: 'IEEE-754 floating point, overview' },
      {
        type: 'p',
        text: 'Floating-point values follow IEEE-754 on the platforms this academy emphasizes. A binary32 (C float) value is 32 bits: 1 sign bit, 8 exponent bits, and 23 fraction bits. A binary64 (C double) value is 64 bits: 1 sign, 11 exponent, and 52 fraction. The stored exponent is biased: 127 for binary32, 1023 for binary64. For normal numbers the significand has an implicit leading 1.',
      },
      {
        type: 'table',
        headers: ['binary32 example', 'Bits (sign exp frac)', 'Hex', 'Meaning'],
        rows: [
          ['+0.0', '0 00000000 000...0', '00000000', 'Zero; -0.0 sets only the sign bit'],
          ['1.0', '0 01111111 000...0', '3F800000', 'Exponent bias 127, fraction 0'],
          ['-2.0', '1 10000000 000...0', 'C0000000', 'Sign set, value -2'],
          ['+Inf', '0 11111111 000...0', '7F800000', 'Overflow to infinity'],
          ['NaN', '0 11111111 nonzero', '7FC00000 typical quiet NaN', 'Not a Number; compares unequal to itself'],
        ],
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'See the raw binary32 bits of 1.0f on a little-endian host',
        code: `#include <stdio.h>
#include <stdint.h>
#include <string.h>

int main(void) {
    float f = 1.0f;
    uint32_t bits;
    memcpy(&bits, &f, sizeof bits);
    printf("%08x\\n", bits);  /* 3f800000 */
    return 0;
}`,
      },
      {
        type: 'p',
        text: 'You do not need to become a floating-point architect in this lesson. You do need to recognize that 0x3F800000 in a dump may be 1.0f, that NaN payloads exist, and that compilers pass floats in different registers from integers under common ABIs. Later calling-convention labs make that split concrete. For now, treat unexpected "integers" near 0x3F800000 or 0x40000000 as possible floats and confirm with the surrounding instructions: movss and movsd on x86, fmov and ldr of SIMD registers on AArch64.',
      },
      { type: 'h', text: 'A conversion drill' },
      {
        type: 'ol',
        items: [
          'Write 0xC0000000 as 32 bits and mark the high bit.',
          'Interpret those bits as unsigned decimal, as signed two’s complement, and as IEEE-754 binary32.',
          'Store the same 32-bit pattern as little-endian bytes and as big-endian bytes.',
          'Check each reading in the numbers and endian labs before you trust a dump that contains that constant.',
        ],
      },
      {
        type: 'p',
        text: 'Practice the conversions until they are dull. Open the Number Systems Workbench and the Endianness Lab, convert a handful of values by hand first, then check the live bit view. The goal is fluency: when a listing says cmp eax, 0xFFFFFFFF, you should see both 4294967295 and -1, and you should know which one the next jump assumes.',
      },
    ],
    quiz: [
      {
        id: 'number-systems-q1',
        prompt: 'What is 0x2A in unsigned decimal?',
        choices: ['32', '42', '52', '26'],
        answer: 1,
        explain: '0x2A is 2*16 + 10 = 42. Hex digits A through F are 10 through 15.',
      },
      {
        id: 'number-systems-q2',
        prompt: 'How should the 8-bit pattern 0xFF be read as a two’s complement signed integer?',
        choices: ['255', '127', '-1', '-127'],
        answer: 2,
        explain:
          'In 8-bit two’s complement, 0xFF is all bits set, which is -1. Unsigned interpretation of the same bits is 255. Width and signedness decide the reading.',
      },
      {
        id: 'number-systems-q3',
        prompt: 'A little-endian dump shows the bytes 78 56 34 12 at some address. Which 32-bit integer is stored there?',
        choices: ['0x78563412', '0x12345678', '0x87654321', '0x21436587'],
        answer: 1,
        explain:
          'Little-endian stores the least significant byte first. Reading 78 56 34 12 from low to high address reconstructs 0x12345678.',
      },
      {
        id: 'number-systems-q4',
        prompt: 'Which IEEE-754 binary32 value is encoded by 0x3F800000?',
        choices: ['0.0', '1.0', '2.0', 'NaN'],
        answer: 1,
        explain:
          '0x3F800000 is sign 0, exponent 127 (the bias), and a zero fraction, which is +1.0 in binary32.',
      },
      {
        id: 'number-systems-q5',
        prompt: 'Why must you know the width of an integer before interpreting 0x80 as signed?',
        choices: [
          'Because 0x80 is always a floating-point NaN',
          'Because the sign bit is the high bit of the declared width: -128 as int8, but +128 as a wider positive value',
          'Because hexadecimal cannot represent negative numbers',
          'Because endianness changes the numeric value of a single byte',
        ],
        answer: 1,
        explain:
          '0x80 is the most negative int8 value, -128. The same byte zero-extended into a 32-bit register is +128. Sign extension would produce 0xFFFFFF80.',
      },
    ],
    labIds: ['numbers', 'endian'],
  },
  {
    slug: 'memory-model',
    title: 'Process Memory Model',
    level: 'beginner',
    track: 'foundations',
    minutes: 22,
    summary:
      'A running program sees a virtual address space, not raw RAM chips. This lesson maps stack, heap, text, and data, explains virtual memory at a high level, and introduces ASLR as the reason addresses move between runs.',
    objectives: [
      'Sketch a typical user-mode process layout: text, data, BSS, heap, mappings, and stack.',
      'Explain virtual memory as per-process address translation with page permissions.',
      'Describe the stack as a LIFO region used for frames, saved registers, and return addresses.',
      'Contrast heap allocation with stack allocation and say why use-after-free is a lifetime bug.',
      'Explain ASLR at a high level: bases move between runs, so notes should use offsets when possible.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'When a loader starts a program, the operating system builds a process: an isolated virtual address space, a set of threads, open handles, and mapped files. Reverse engineers spend most of their time inside that virtual map. Debuggers show virtual addresses. Disassemblers talk about RVAs and image bases. Confusing those numbers with physical RAM addresses is a reliable way to get lost.',
      },
      { type: 'diagram', id: 'process-memory' },
      { type: 'h', text: 'Regions you will name in every binary' },
      {
        type: 'table',
        headers: ['Region', 'Typical contents', 'Permissions you often see'],
        rows: [
          ['Text / .text', 'Machine code, sometimes read-only constants', 'Read + execute'],
          ['Read-only data', 'String literals, jump tables, const objects', 'Read'],
          ['Data', 'Initialized global and static variables', 'Read + write'],
          ['BSS', 'Zero-initialized globals; occupies memory, little or no file bytes', 'Read + write'],
          ['Heap', 'malloc/new lifetimes, growable allocator arenas', 'Read + write'],
          ['Stack', 'Frames, locals, saved rbp/fp, return addresses', 'Read + write'],
          ['Mappings', 'Shared libraries, memory-mapped files, JIT pages', 'Varies; W^X is the modern default'],
        ],
      },
      {
        type: 'p',
        text: 'The diagram is a teaching map, not a promise of exact addresses. On Linux x86-64 the stack commonly sits in the high user half and grows toward lower addresses. The heap grows upward from the break or from anonymous mappings. Shared libraries land in the middle. Windows user-mode layouts differ in detail, but the same roles appear: image sections, heaps, stacks, and mapped DLLs.',
      },
      { type: 'h', text: 'Virtual memory in one page' },
      {
        type: 'p',
        text: 'Virtual memory gives each process the illusion of a private address space. The CPU’s memory-management unit translates a virtual page number to a physical frame using page tables the kernel maintains. User-mode code cannot legally read another process’s pages just by guessing an address. Pages also carry permissions: a write to .text, or an execute fetch from a non-executable stack, raises a fault. NX, DEP, and W^X are names for that policy.',
      },
      {
        type: 'ul',
        items: [
          'Page size is commonly 4 KiB, with larger huge pages available for some mappings.',
          'A pointer is just an integer that the process interprets as a virtual address.',
          'Unmapped addresses fault. Debuggers report that as a segmentation fault or access violation.',
          'Copy-on-write lets a child process share pages until one side writes.',
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Inspect a live process map on Linux without modifying it',
        code: `# Start a teaching binary you compiled, then from another terminal:
pid=$(pidof ./hello)
cat /proc/$pid/maps
# 55a1c0a00000-55a1c0a01000 r--p ... /home/you/hello
# 55a1c0a01000-55a1c0a02000 r-xp ... /home/you/hello
# 7ffd2c1e0000-7ffd2c201000 rw-p ... [stack]`,
      },
      {
        type: 'p',
        text: 'The maps file is a gift to beginners. It shows which ranges belong to the executable, which belong to libc, and where the stack currently sits. The r-xp line is executable text. The rw-p lines are writable data or stack. If a range is rwxp on a modern desktop binary, stop and ask why: JIT engines and some unpackers create writable-executable pages, and so do mistakes.',
      },
      { type: 'h', text: 'The stack is a moving workspace' },
      {
        type: 'p',
        text: 'Each thread has a stack. A function call typically saves a return address, optionally saves a frame pointer, and reserves space for locals. On x86-64 the stack pointer rsp decreases when values are pushed. On AArch64, sp plays the same role. When the function returns, the frame is discarded by restoring the stack pointer. Locals therefore have automatic lifetime: they vanish when the function returns, even if a dangling pointer still holds their old address.',
      },
      { type: 'diagram', id: 'stack-frame' },
      {
        type: 'code',
        lang: 'c',
        caption: 'Stack locals versus a heap allocation',
        code: `#include <stdlib.h>
#include <string.h>

char *make_label(void) {
    char local[16];
    char *heap = malloc(16);
    strcpy(local, "stack");
    strcpy(heap, "heap");
    return heap;   /* local dies here; heap lives until free() */
}`,
      },
      {
        type: 'p',
        text: 'Returning a pointer to local is a bug because the stack slot will be reused. Returning heap is valid until someone calls free. Reverse engineers watch for those lifetimes when they audit parsers: a length field from the file, a copy into a fixed buffer, and a missing bounds check are the ingredients of many memory-safety bugs. You will study those patterns later; for now, keep the map straight.',
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'A stack address from one run is not a universal constant',
        text: 'If a debugger shows a return address such as 0x00007FFD2C1E08A0, that number belongs to this process, this run, and this ASLR layout. Record offsets from a module base when you can. Pasting raw stack addresses into a report without context confuses the next reader and often fails on the next launch.',
      },
      { type: 'h', text: 'ASLR at a high level' },
      {
        type: 'p',
        text: 'Address Space Layout Randomization asks the loader to place the executable, stack, heap, and libraries at different bases each run, within architectural constraints. The point is to make it harder for an attacker to predict where useful code or data lives. For analysts, ASLR means two debugger sessions may show different absolute addresses for the same function. PIE executables and shared libraries are the usual participants. A non-PIE image may still load at a fixed preferred base.',
      },
      {
        type: 'ul',
        items: [
          'Image base: where the main module actually landed this run.',
          'RVA: offset from that base, stable across ASLR for a given build.',
          'File offset: location in the on-disk image, which may differ from RVA because of section alignment.',
          'Module+offset notes survive rebases; raw pointers often do not.',
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Prefer module-relative notes',
        code: `Unstable:  breakpoint at 0x000055A1C0A01234
Stable:    hello+0x1234   (RVA 0x1234 in this PIE build)

If the next run loads hello at 0x00005600AAA00000,
the same instruction is at 0x00005600AAA01234.`,
      },
      {
        type: 'p',
        text: 'ASLR is not encryption and not a permission check. A local debugger that can already read the process sees the real addresses. The mitigation matters when an attacker must guess. As a reverse engineer, you simply rebase your mental map at the start of each session: find the module base, then work in offsets.',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Permissions explain many crashes',
        text: 'If a teaching program jumps to a stack address and dies, check whether the stack is executable. Modern defaults say no. If a write to a string literal crashes, check whether that literal lives in a read-only page. Memory bugs often announce themselves as permission faults before you understand the data flow.',
      },
      { type: 'h', text: 'Session checklist for a new process' },
      {
        type: 'ol',
        items: [
          'Find the main module base and any loaded libraries.',
          'Mark text, writable data, heap, and stack from the maps or debugger memory view.',
          'Convert interesting absolute addresses into module+offset notes.',
          'If a crash occurs, read the faulting address and the page permissions before rewriting the algorithm.',
        ],
      },
      {
        type: 'p',
        text: 'Carry three habits forward. First, draw the map: code, constants, writable globals, heap, stack. Second, translate every interesting address into module plus offset. Third, remember that virtual addresses are meaningful only inside one process. The next lesson puts a CPU on this map and shows how registers walk it.',
      },
    ],
    quiz: [
      {
        id: 'memory-model-q1',
        prompt: 'Which region normally holds machine code in a modern user-mode process?',
        choices: ['Stack', 'Heap', 'Text / .text', 'BSS'],
        answer: 2,
        explain:
          'Executable instructions live in the text segment, typically mapped read and execute. Stack, heap, and BSS are data regions under W^X defaults.',
      },
      {
        id: 'memory-model-q2',
        prompt: 'What does virtual memory provide to a process?',
        choices: [
          'A private virtual address space translated by the MMU, with per-page permissions',
          'Direct read access to every physical RAM chip in the machine',
          'A guarantee that ASLR is disabled for debuggers',
          'Automatic encryption of all heap allocations',
        ],
        answer: 0,
        explain:
          'Each process sees virtual addresses. The kernel and MMU translate those to physical frames and enforce permissions. User code does not get a raw map of all RAM.',
      },
      {
        id: 'memory-model-q3',
        prompt: 'Why is returning a pointer to a local stack array undefined behavior in C?',
        choices: [
          'Because stacks are always executable',
          'Because the stack frame is released when the function returns, so the pointer dangles',
          'Because malloc is required to allocate stack memory',
          'Because ASLR encrypts stack slots after return',
        ],
        answer: 1,
        explain:
          'Stack locals have automatic lifetime. After return, those addresses may be reused by later calls. Heap memory lives until free, which is a different lifetime.',
      },
      {
        id: 'memory-model-q4',
        prompt: 'A PIE binary’s function sits at 0x55A1C0A01234 in one run and a different absolute address in the next. What stayed the same?',
        choices: [
          'The physical RAM chip number',
          'The RVA or module offset of that function in this build',
          'The stack pointer value at process start',
          'The SHA-256 of the process ID',
        ],
        answer: 1,
        explain:
          'ASLR moves bases. Offsets from the module base remain stable for a given build, which is why notes should use module+offset or RVA.',
      },
      {
        id: 'memory-model-q5',
        prompt: 'On Linux, which permission string in /proc/pid/maps is the usual sign of executable code?',
        choices: ['rw-p', 'r--p', 'r-xp', '---p'],
        answer: 2,
        explain:
          'r-xp means readable and executable, not writable: the classic text mapping. rw-p is writable data. rwxp deserves extra scrutiny on modern systems.',
      },
    ],
    labIds: ['stack'],
  },
  {
    slug: 'cpu-and-execution',
    title: 'CPUs, Registers, and Execution',
    level: 'beginner',
    track: 'foundations',
    minutes: 22,
    summary:
      'Programs run because a CPU fetches, decodes, and executes instructions against registers, flags, and memory. This lesson builds that mental model, recaps endianness at the point of load and store, and contrasts x86-64 with AArch64 so later listings feel like two dialects of the same machine idea.',
    objectives: [
      'Describe the fetch, decode, execute, and writeback cycle in analyst terms.',
      'Name the roles of general-purpose registers, the instruction pointer, the stack pointer, and flags.',
      'Explain how flags record comparison results that later conditional branches consume.',
      'Recap little-endian loads and stores as they appear when registers spill to memory.',
      'Contrast x86-64 and AArch64 at mental-model level: variable versus fixed instruction length, and two-operand versus three-operand style.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'A compiled program is a list of instructions plus the data those instructions touch. The CPU is the engine that walks the list. Reverse engineers do not need transistor timing to start, but they do need a stable story: where the next instruction comes from, where operands live, and how a compare becomes a branch. That story is the same on a teaching stepper and on a real core, even though real cores overlap and reorder work internally.',
      },
      { type: 'diagram', id: 'cpu-cycle' },
      { type: 'h', text: 'Fetch, decode, execute' },
      {
        type: 'ol',
        items: [
          'Fetch: read instruction bytes from the address in the instruction pointer (RIP on x86-64, PC on AArch64).',
          'Decode: decide which operation those bytes name and which registers, immediates, or memory operands it uses.',
          'Execute: perform the ALU work, the load or store, or the control-flow change.',
          'Writeback: commit results to a register, to memory, or to flags, then advance or replace the instruction pointer.',
        ],
      },
      {
        type: 'p',
        text: 'If decode fails, the CPU raises an illegal-instruction fault. If a load uses an unmapped address, it raises a memory fault. Debuggers stop on those events. Single-stepping is just asking the machine to complete one instruction of this cycle and then show you the new architectural state: registers, flags, and the bytes around RSP or SP.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Architectural state a beginner should be able to read after one step',
        code: `RIP  = 0x0000000000401136
RAX  = 0x0000000000000005
RCX  = 0x0000000000000004
ZF   = 0
SF   = 0
RSP  = 0x00007FFFFFFFDCE0
bytes at [RSP] = 80 de ff ff ff 7f 00 00`,
      },
      { type: 'h', text: 'Registers are the CPU’s named scratch slots' },
      {
        type: 'p',
        text: 'Registers are small, fast storage inside the core. Compilers keep live values there whenever they can. Memory is slower and shared with the rest of the process, so a value often travels register → ALU → register, and only spills to the stack when the compiler runs out of registers or must obey a calling convention.',
      },
      {
        type: 'table',
        headers: ['Role', 'x86-64 names', 'AArch64 names'],
        rows: [
          ['Instruction pointer', 'RIP', 'PC'],
          ['Stack pointer', 'RSP', 'SP'],
          ['Frame pointer (when used)', 'RBP', 'X29 / FP'],
          ['Return address', 'On the stack after CALL', 'X30 / LR, often spilled in the prologue'],
          ['Integer arguments / returns', 'RDI, RSI, RDX, RCX, R8, R9; return in RAX (System V)', 'X0–X7; return in X0'],
          ['Zero register', 'None; XOR reg, reg clears a register', 'XZR / WZR reads as zero'],
          ['Flags', 'RFLAGS: ZF, SF, CF, OF, and others', 'NZCV: N, Z, C, V'],
        ],
      },
      {
        type: 'p',
        text: 'x86-64 registers have narrower aliases: RAX contains EAX, AX, AL, and AH. Writing EAX zero-extends into RAX. AArch64 uses X registers for 64-bit views and W registers for 32-bit views of the same slots. When a listing suddenly switches from rax to eax, ask whether the compiler is operating on a 32-bit C int.',
      },
      { type: 'h', text: 'Flags turn arithmetic into decisions' },
      {
        type: 'p',
        text: 'Most compares do not store a Boolean in a general register. They subtract or AND internally and write flags. A later conditional jump reads those flags. On x86, cmp eax, 0x10 followed by je success means: subtract 0x10 from EAX, set ZF if the result is zero, and branch if ZF is set. On AArch64, cmp w0, #16 followed by b.eq success is the same idea with Z in NZCV.',
      },
      {
        type: 'ul',
        items: [
          'ZF / Z: the result was zero, so a compare found equality.',
          'SF / N: the result’s high bit is set, a signed-negative clue.',
          'CF / C: unsigned carry or borrow.',
          'OF / V: signed overflow.',
        ],
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'A compare-and-branch pair in Intel x86-64 syntax',
        code: `    cmp     eax, 0x10      ; sets ZF if eax == 16
    jne     fail           ; jump if ZF is clear
    call    print_flag
fail:
    ret`,
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Flags are sticky until the next flag-writing instruction',
        text: 'Not every instruction updates flags. On x86, mov does not. On AArch64, many arithmetic ops have a flag-setting form such as adds or subs, while add and sub leave NZCV unchanged. If a branch looks disconnected from the nearest cmp, look backward for the last instruction that actually wrote flags.',
      },
      { type: 'h', text: 'Endianness when registers meet memory' },
      {
        type: 'p',
        text: 'Registers display as ordinary integers: RAX = 0x12345678. Memory dumps display bytes. On little-endian machines, storing that register to address A writes 78 56 34 12. Loading those bytes back reconstructs 0x12345678. The CPU and the ABI agree on that convention; hex editors show the raw bytes. When you watch a stepper store a value, check both views so you do not "correct" a dump that is already right.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'Same store, two views',
        code: `Register:  RAX = 0x0000000012345678
Store 8 bytes at 0x1000 on little-endian x86-64:
  1000: 78 56 34 12 00 00 00 00

Big-endian reconstruction of those bytes would be wrong for this machine.`,
      },
      { type: 'h', text: 'x86 versus ARM as mental models' },
      {
        type: 'p',
        text: 'x86-64 is a CISC-style ISA with variable-length instructions, commonly 1 to 15 bytes. Many ALU ops are two-operand: add rax, rbx means rax = rax + rbx. Memory operands can appear in arithmetic instructions. RIP-relative addressing is the normal way x86-64 PIC code reaches nearby constants.',
      },
      {
        type: 'p',
        text: 'AArch64 is a load/store RISC-style ISA with fixed 32-bit instruction length in the base integer set. ALU ops are typically three-operand: add x0, x1, x2 means x0 = x1 + x2. Memory is touched with explicit loads and stores such as ldr and str. That regularity makes instruction boundaries obvious: every aligned 4-byte word is one instruction, until you leave A64 for a different state.',
      },
      {
        type: 'table',
        headers: ['Question', 'x86-64', 'AArch64'],
        rows: [
          ['How long is an instruction?', 'Variable; disassembly must find boundaries', 'Fixed 4 bytes in A64'],
          ['Typical add shape', 'add dst, src', 'add dst, src1, src2'],
          ['Can add use a memory operand?', 'Yes', 'No; load first, then add'],
          ['How is a call returned?', 'RET pops RIP from the stack', 'RET branches to LR (X30)'],
          ['Common user-mode endianness', 'Little-endian', 'Little-endian'],
        ],
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'The same tiny sum in both dialects',
        code: `; x86-64 Intel: sum 1..5 into rax
    mov rcx, 5
    xor rax, rax
loop:
    add rax, rcx
    dec rcx
    cmp rcx, 0
    jne loop
    ret

// AArch64: sum 1..5 into x0
    mov x0, #0
    mov x1, #5
loop:
    add x0, x0, x1
    sub x1, x1, #1
    cmp x1, #0
    bne loop
    ret`,
      },
      {
        type: 'p',
        text: 'Read both listings as the same algorithm: initialize an accumulator, add a counter, decrement, compare, and branch. The mnemonics change; the fetch-decode-execute story does not. Use the x86-64 stepper now to watch registers and flags move. The AArch64 stepper is the same exercise in the other dialect when you reach it.',
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Trust architectural state, not folklore',
        text: 'After each step, write down RIP or PC, the destination register, and ZF or Z. If your prediction disagrees with the stepper, the prediction is wrong. That habit transfers directly to gdb, x64dbg, and WinDbg.',
      },
    ],
    quiz: [
      {
        id: 'cpu-and-execution-q1',
        prompt: 'Which register holds the address of the next instruction on x86-64?',
        choices: ['RSP', 'RBP', 'RIP', 'RAX'],
        answer: 2,
        explain: 'RIP is the x86-64 instruction pointer. RSP is the stack pointer, RBP is a frame pointer, and RAX is a general-purpose accumulator and return register.',
      },
      {
        id: 'cpu-and-execution-q2',
        prompt: 'After cmp eax, 0x10, which flag tells a following je that the values were equal?',
        choices: ['CF set', 'OF set', 'ZF set', 'DF set'],
        answer: 2,
        explain:
          'cmp subtracts internally. Equal operands produce a zero result, so ZF is set. je / jz branches when ZF is set.',
      },
      {
        id: 'cpu-and-execution-q3',
        prompt: 'Which statement matches the AArch64 mental model taught here?',
        choices: [
          'Instructions are variable length from 1 to 15 bytes',
          'Base A64 instructions are 4 bytes, and ALU ops are typically three-operand',
          'AArch64 has no flags and cannot implement compares',
          'AArch64 always stores integers in big-endian byte order',
        ],
        answer: 1,
        explain:
          'A64 uses fixed 32-bit instructions and three-operand ALU forms such as add x0, x1, x2. User-mode AArch64 is little-endian on the systems this academy targets. NZCV flags exist.',
      },
      {
        id: 'cpu-and-execution-q4',
        prompt: 'RAX holds 0x12345678 and is stored to memory on little-endian x86-64. Which byte sequence appears at the destination?',
        choices: ['12 34 56 78', '78 56 34 12', '87 65 43 21', '21 43 65 87'],
        answer: 1,
        explain:
          'Little-endian stores the least significant byte first, so 0x12345678 appears as 78 56 34 12, followed by zeros if a full 64-bit store was used.',
      },
      {
        id: 'cpu-and-execution-q5',
        prompt: 'Why can a conditional jump depend on flags written several instructions earlier?',
        choices: [
          'Because flags stay unchanged until some later instruction writes them again',
          'Because jumps ignore flags and always use RAX',
          'Because the CPU refetches the original source code from disk',
          'Because endianness stores flags in the instruction stream',
        ],
        answer: 0,
        explain:
          'Flags are architectural state. Instructions that do not write flags leave the previous compare result intact, so a branch can sit below unrelated mov instructions.',
      },
    ],
    labIds: ['x86-stepper', 'arm-stepper'],
  },
  {
    slug: 'compilers-linkers-loaders',
    title: 'Compilers, Linkers, and Loaders',
    level: 'beginner',
    track: 'foundations',
    minutes: 22,
    summary:
      'Source becomes a process through preprocessing, compilation, assembly, linking, and loading. This lesson follows that pipeline, explains object files and relocations, and introduces the ABI as the contract that lets separately built pieces call each other.',
    objectives: [
      'Name the stages from source file to running process and say what each stage produces.',
      'Explain object files as relocatable containers of code, data, symbols, and relocation records.',
      'Describe relocations as patches the linker or loader applies once addresses are known.',
      'Outline what a loader does: map segments, apply remaining relocations, resolve imports, and jump to the entry point.',
      'Define an ABI as the binary contract covering calling convention, data layout, and system-call or library boundaries.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Reverse engineers rarely receive a neat directory of C files. They receive the end of a pipeline. Knowing what the compiler, assembler, linker, and loader each contributed tells you which names can survive, why a call targets a stub instead of a library body, and why the same function sits at different addresses in two builds.',
      },
      { type: 'diagram', id: 'compile-pipeline' },
      { type: 'h', text: 'The pipeline, stage by stage' },
      {
        type: 'ol',
        items: [
          'Preprocess: expand #include and #define, producing translation-unit text the compiler proper will parse.',
          'Compile: type-check and lower the language to an intermediate form, optimize, and emit assembly or object code.',
          'Assemble: encode assembly into machine bytes inside an object file, still with unresolved external names.',
          'Link: combine objects and libraries, assign addresses, apply relocations, and write an executable or shared library.',
          'Load: the kernel and dynamic loader map the image, fix remaining addresses, resolve imported symbols, and start at the entry point.',
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Watch the pipeline on a teaching program you own',
        code: `gcc -E hello.c -o hello.i     # preprocess
gcc -S hello.c -o hello.s     # compile to assembly
gcc -c hello.c -o hello.o     # assemble to a relocatable object
gcc hello.o -o hello          # link an executable
file hello.o hello
# hello.o: ELF 64-bit LSB relocatable, x86-64
# hello:   ELF 64-bit LSB pie executable, x86-64, dynamically linked`,
      },
      {
        type: 'p',
        text: 'Those file(1) lines already tell a reverse engineer something useful. A relocatable object is not meant to run. An executable or shared object is. "Not stripped" means a symbol table may still name functions. "Dynamically linked" means some calls will go through the Procedure Linkage Table or an import table until the loader binds them.',
      },
      { type: 'h', text: 'Object files and symbols' },
      {
        type: 'p',
        text: 'An object file is a structured bag of sections: .text for code, .data and .bss for globals, .rodata for constants, plus metadata. Symbols name locations: a defined function, an undefined reference to printf, a section start. The linker’s first job is to match undefined symbols to definitions. If it cannot, you get the familiar "undefined reference" error at build time rather than a mysterious crash at run time.',
      },
      {
        type: 'table',
        headers: ['Artifact', 'Runnable?', 'Addresses', 'Typical suffix'],
        rows: [
          ['Relocatable object', 'No', 'Mostly section-relative; externals unresolved', '.o / .obj'],
          ['Static library', 'No', 'Archive of objects', '.a / .lib'],
          ['Shared library', 'Loaded into a process', 'PIC; relocated at load', '.so / .dll / .dylib'],
          ['Executable', 'Yes, via the loader', 'Entry point plus imports', 'ELF ET_EXEC or PIE, PE EXE'],
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Symbols and undefined imports in a teaching object',
        code: `nm -n hello.o
#                  U puts
# 0000000000000000 T main

readelf -s hello.o | head
# Num: Value Size Type Bind Name
#   8: 0000    32 FUNC GLOBAL main
#   9: 0000     0 NOTYPE GLOBAL puts`,
      },
      { type: 'h', text: 'Relocations' },
      {
        type: 'p',
        text: 'When the assembler emits a call to puts, it does not yet know the final address of puts. It writes a placeholder and a relocation record: "at this offset, patch in the address of symbol puts, using this formula." The linker applies relocations that can be finished at link time. Position-independent images leave some work for the loader, because the final load address is chosen at run time.',
      },
      {
        type: 'ul',
        items: [
          'Absolute relocation: write a full address once the symbol’s VA is known.',
          'PC-relative relocation: write a displacement from the instruction to the target, common on x86-64 and AArch64.',
          'GOT/PLT relocation: fill a table slot the code already loads from, so the instruction stream itself can stay PIC.',
          'Import relocation on PE: the IAT slot is filled with the address of the exported DLL function.',
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'A relocation is a promise to patch later',
        code: `hello.o .text:
  e8 00 00 00 00     call puts   ; displacement placeholder
  relocation: R_X86_64_PLT32  puts - 4

After link and load, the displacement points at puts@plt
or at the resolved libc entry, depending on binding.`,
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Stripped does not mean unstructured',
        text: 'strip removes symbol names. It does not remove code, relocations the loader still needs, or import tables a dynamically linked program requires to start. A stripped binary is harder to read, not magically flat. Headers, sections, and call targets remain.',
      },
      { type: 'h', text: 'What the loader actually does' },
      {
        type: 'p',
        text: 'Starting a process is more than jumping to main. The kernel maps the executable according to its program headers or PE sections. If the image is dynamically linked, a user-space loader such as ld-linux-x86-64.so.2 or the Windows loader maps dependencies, applies load-time relocations, and binds imports. Thread-local storage and RELRO-style hardening can add extra steps. Only then does control reach the entry point, which is often runtime startup code that eventually calls main.',
      },
      {
        type: 'ol',
        items: [
          'Parse headers and reject a file that is not a valid image for this OS and architecture.',
          'Map loadable segments with the requested permissions.',
          'Map the interpreter and shared libraries as needed.',
          'Apply relocations and resolve imported symbols, eagerly or lazily.',
          'Transfer control to the entry point with a prepared stack and auxiliary information.',
        ],
      },
      {
        type: 'p',
        text: 'This is why a debugger that stops at the first instruction often lands in _start or in loader code, not in the C main you wrote. For analysis, that is useful: you can see constructors, TLS setup, and anti-debug checks that run before main. For a first crackme, you may set a breakpoint on main once symbols exist, then work backward if something already happened.',
      },
      { type: 'h', text: 'The ABI is the binary contract' },
      {
        type: 'p',
        text: 'An Application Binary Interface specifies how compiled code interoperates: calling convention, register usage, stack alignment, struct padding, name mangling, executable format, and system-call numbers. Source-level APIs are not enough. Two compilers can both claim to compile C and still disagree on where the third integer argument lives. Reverse engineers recover ABI facts constantly, because a call site only makes sense once you know which registers are arguments.',
      },
      {
        type: 'table',
        headers: ['ABI piece', 'Example', 'Why RE cares'],
        rows: [
          ['Calling convention', 'System V AMD64: first integer args in RDI, RSI, RDX, RCX, R8, R9', 'Name the arguments of an unknown function'],
          ['Microsoft x64', 'First integer args in RCX, RDX, R8, R9; 32-byte shadow space', 'Windows listings look "wrong" if you assume System V'],
          ['AAPCS64', 'Integer args in X0–X7', 'AArch64 calls will not match x86 register names'],
          ['Data layout', 'Little-endian, 8-byte pointers on LP64', 'Struct fields in dumps follow padding rules'],
          ['Syscall ABI', 'Linux x86-64: number in RAX, args in RDI, RSI, ...', 'Raw syscall stubs bypass libc names'],
        ],
      },
      {
        type: 'code',
        lang: 'c',
        caption: 'The same C call lowers differently under two x86-64 ABIs',
        code: `// long add3(long a, long b, long c);
add3(1, 2, 3);

/* System V AMD64 */
// mov edi, 1
// mov esi, 2
// mov edx, 3
// call add3

/* Microsoft x64 */
// mov ecx, 1
// mov edx, 2
// mov r8d, 3
// call add3`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Identify the ABI before you name arguments',
        text: 'file(1) and the executable format usually tell you the OS. Windows PE plus x64 means Microsoft x64 convention unless the binary is unusual. Linux ELF x86-64 almost always means System V. Guessing argument registers from the wrong ABI produces confident, incorrect function prototypes.',
      },
      {
        type: 'p',
        text: 'You now have the production story: compilers emit objects, linkers stitch and relocate, loaders map and bind, and the ABI tells every participant how to pass values. Later format labs walk PE and ELF headers in detail. For the beginner track, the win is knowing which stage created the artifact in front of you and which questions that stage can answer.',
      },
    ],
    quiz: [
      {
        id: 'compilers-linkers-loaders-q1',
        prompt: 'Which tool stage turns a relocatable object into an executable image?',
        choices: ['Preprocessor', 'Assembler', 'Linker', 'CPU decoder'],
        answer: 2,
        explain:
          'The assembler produces relocatable objects. The linker combines objects and libraries, resolves symbols, applies relocations, and writes the executable or shared library.',
      },
      {
        id: 'compilers-linkers-loaders-q2',
        prompt: 'What is a relocation record for?',
        choices: [
          'Encrypting strings so the loader cannot see them',
          'Telling the linker or loader where to patch an address or displacement once the target is known',
          'Disabling ASLR for the main executable',
          'Converting IEEE-754 values into integers',
        ],
        answer: 1,
        explain:
          'Relocations mark places whose final bytes depend on addresses that were unknown when the object was assembled. The linker or loader fills those places in.',
      },
      {
        id: 'compilers-linkers-loaders-q3',
        prompt: 'A dynamically linked Linux program starts. Which component maps libc and binds imported symbols such as puts?',
        choices: [
          'The C preprocessor',
          'The dynamic loader / interpreter, together with the kernel’s image mapping',
          'The hex editor',
          'The YARA engine',
        ],
        answer: 1,
        explain:
          'The kernel maps the executable and interpreter. The user-space dynamic loader maps shared libraries, relocates, and resolves imports before or as the program runs.',
      },
      {
        id: 'compilers-linkers-loaders-q4',
        prompt: 'Under the System V AMD64 calling convention, where does the first integer argument usually go?',
        choices: ['RCX', 'RDI', 'RAX', 'XMM0 only'],
        answer: 1,
        explain:
          'System V AMD64 passes the first integer or pointer argument in RDI. Microsoft x64 uses RCX for that role. Mixing the two ABIs mis-labels arguments.',
      },
      {
        id: 'compilers-linkers-loaders-q5',
        prompt: 'Why can a stripped binary still import printf?',
        choices: [
          'Because strip rewrites the program in Python',
          'Because dynamic linking needs import information even when internal symbol names are gone',
          'Because stripped files are always interpreted, never compiled',
          'Because ASLR restores the original C source at load time',
        ],
        answer: 1,
        explain:
          'strip removes symbol tables used for debugging and naming. A dynamically linked program still needs its import machinery so the loader can bind libc functions.',
      },
    ],
    labIds: ['calling-conv', 'elf-parser'],
  },
  {
    slug: 'lab-setup',
    title: 'Building a Safe Analysis Lab',
    level: 'beginner',
    track: 'foundations',
    minutes: 20,
    summary:
      'A reverse-engineering lab is a disposable, snapshot-backed environment with hashed samples and a known tool set. This lesson covers VM isolation, snapshots, hashes, the rule against running unknown malware on the host, and a late-2026 overview of the tools you will actually use.',
    objectives: [
      'Design a host-plus-VM layout that keeps analysis off daily-driver systems.',
      'Use snapshots so dynamic experiments can be reverted cleanly.',
      'Hash samples and work on copies so identity and integrity stay documented.',
      'State the hard rule: never run unknown malware on the host.',
      'Recognize the roles of current static, dynamic, and triage tools as of late 2026.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Tools do not make a lab. A lab is a set of boundaries: which machine executes untrusted code, which network it can reach, how you restore a clean state, and how you prove which bytes you studied. Beginners often install a disassembler on the same laptop that holds password managers and SSH keys. That is convenient and unsafe. Spend an evening on isolation before you spend a week on malware-shaped files.',
      },
      { type: 'h', text: 'Host and guest roles' },
      {
        type: 'table',
        headers: ['Machine', 'Allowed work', 'Keep off this machine'],
        rows: [
          [
            'Host',
            'Notes, source you wrote, VM management, hashing copies you already trust',
            'Unknown samples, crackmes of unclear origin, debugger sessions against malware',
          ],
          [
            'Linux analysis VM',
            'ELF labs, gdb, Ghidra, radare2, compiling teaching programs',
            'Host credential stores, personal browser profiles',
          ],
          [
            'Windows analysis VM',
            'PE labs, x64dbg, WinDbg, Detect It Easy, FLOSS',
            'Domain accounts, production VPN clients',
          ],
          [
            'Optional victim / helper VM',
            'A second guest on a lab-only network for protocol observation',
            'Bridged access to the public internet unless the exercise design requires a simulated net',
          ],
        ],
      },
      {
        type: 'p',
        text: 'Use a mainstream hypervisor you can snapshot: KVM/QEMU with virt-manager, VirtualBox, VMware Workstation, Hyper-V, or UTM on Apple Silicon. Allocate enough disk for snapshots. Install guest additions only if you understand the sharing features they enable, then turn those features off for untrusted work. A clean snapshot named after the OS install date is the baseline you revert to.',
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'Never run unknown malware on the host',
        text: 'If you did not compile it, and it is not a challenge binary whose origin you trust, treat it as hostile until proven otherwise. Static tools on the host are a weaker risk than execution, but the safe default is still to copy the sample into the VM and work there. Host execution can steal tokens, persist, or attack the LAN before a window appears.',
      },
      { type: 'h', text: 'Snapshots, networks, and sharing' },
      {
        type: 'ol',
        items: [
          'Install the guest OS, patch it, install analysis tools, then take a clean snapshot.',
          'Before a dynamic run, take a "pre-sample" snapshot so a detonation can be discarded.',
          'Prefer host-only or isolated lab networks. NAT is a convenience with more exposure; bridged mode puts the guest on your real LAN.',
          'Disable shared folders, shared clipboard, and drag-and-drop when the sample is untrusted.',
          'After the experiment, revert. Do not "clean up by hand" and assume persistence is gone.',
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'A simple sample vault on the analysis VM',
        code: `mkdir -p ~/lab/samples ~/lab/notes ~/lab/work
cp /path/to/challenge.bin ~/lab/samples/
sha256sum ~/lab/samples/challenge.bin | tee ~/lab/notes/challenge.sha256
cp ~/lab/samples/challenge.bin ~/lab/work/challenge.bin
chmod a-x ~/lab/samples/challenge.bin
# Analyze the copy in ~/lab/work. Keep the vault copy non-executable.`,
      },
      {
        type: 'p',
        text: 'Hashes are identity. SHA-256 is the default fingerprint for notes, reports, and "is this the same file I triaged yesterday?" MD5 is still seen in old write-ups and is fine as a non-security checksum, but collisions make it a poor sole identifier. Record the hash, the source, the date, and the VM snapshot name. Future you will need that more than a screenshot of a splash screen.',
      },
      { type: 'h', text: 'What "safe" means for CTF and crackme work' },
      {
        type: 'p',
        text: 'Academy crackmes and well-known CTF archives are lower risk than random internet executables, and they still deserve a VM. Challenge authors make mistakes. Download pages get compromised. A file named crackme.exe can still be a stealer. Verify hashes against the contest page when hashes are published. Keep even friendly binaries off the host if you plan to run them.',
      },
      {
        type: 'ul',
        items: [
          'Compile your own teaching programs inside the VM whenever a lesson asks for a binary.',
          'Prefer source-available crackmes and official CTF downloads over forum reuploads.',
          'Do not paste host passwords into a guest browser to "quickly download a tool."',
          'Treat debugger plugins and third-party scripts as code execution. Install them from upstream releases.',
        ],
      },
      { type: 'h', text: 'Tooling overview, late 2026' },
      {
        type: 'p',
        text: 'You do not need every tool on day one. You need one disassembler/decompiler, one debugger per OS you study, a hex viewer, a hasher, and a triage scanner. Versions move; the roles do not. The list below reflects widely used releases as of late 2026 and is a map, not a shopping requirement.',
      },
      {
        type: 'table',
        headers: ['Role', 'Examples (late 2026)', 'Use it to'],
        rows: [
          [
            'Identify and hash',
            'file(1), sha256sum, Detect It Easy 4.0',
            'Name the format, architecture, packer clues, and sample identity',
          ],
          [
            'Strings and decode',
            'strings, FLOSS 3.2',
            'Extract printable text; FLOSS also recovers some stacked and decoded strings',
          ],
          [
            'Disassemble / decompile',
            'Ghidra 12.2, IDA Free 9.5, Binary Ninja 6.0, radare2 6.2, Cutter 2.5',
            'Read code, rename symbols, recover approximate C',
          ],
          [
            'Debug',
            'gdb, lldb, x64dbg 2026.05, WinDbg',
            'Single-step, break on APIs, inspect memory in a VM',
          ],
          [
            'Capability triage',
            'capa 10.0, YARA',
            'Summarize likely behaviors and match known patterns',
          ],
          [
            'Hex and patch',
            'built-in hex views, ImHex, bless-style editors',
            'Inspect bytes, confirm endianness, apply teaching patches on copies',
          ],
        ],
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'A first-hour toolkit check inside the Linux VM',
        code: `file --version
sha256sum --version
strings --version
gdb --version
# Optional, once installed from upstream:
ghidraRun &
diec --version    # Detect It Easy CLI, 4.0.x
r2 -v`,
      },
      {
        type: 'p',
        text: 'Ghidra 12.2 is a strong free default for static work and decompilation. x64dbg remains the approachable Windows user-mode debugger. Detect It Easy 4.0, released in November 2026, is the current triage scanner this academy names in the next lesson: it identifies compilers, packers, and format details without launching the file. Download DiE only from the official horsicq GitHub releases. The unrelated detectiteasy.com site is not the project.',
      },
      {
        type: 'callout',
        kind: 'legal',
        title: 'Install tools from upstream, and only analyze authorized files',
        text: 'Repacked "all-in-one RE toolkits" are a common malware delivery path. Use official project releases and verify signatures or hashes when the publisher provides them. A well-built lab still does not authorize you to detonate other people’s software or to point scanners at systems outside your scope.',
      },
      { type: 'h', text: 'A repeatable session checklist' },
      {
        type: 'ol',
        items: [
          'Confirm authorization and write the sample hash in your notes.',
          'Revert the VM to a known snapshot if the previous session ran untrusted code.',
          'Copy the sample into the guest work directory. Do not execute it yet.',
          'Run static triage: file, hashes, strings, entropy, Detect It Easy.',
          'Open the file in a disassembler. Only then decide whether a debugger run is needed.',
          'If you execute, do it in the VM, watch the network setting, and snapshot or revert afterward.',
          'Export notes, hashes, and screenshots to a location you control. Revert the guest.',
        ],
      },
      {
        type: 'p',
        text: 'The next lesson is that static triage pass in detail. Build the lab first. A beautiful Ghidra project on a compromised host is not a successful analysis environment.',
      },
    ],
    quiz: [
      {
        id: 'lab-setup-q1',
        prompt: 'Where should an unknown executable be run if dynamic analysis is required?',
        choices: [
          'On the host, so the sample can see real user data',
          'Inside an isolated analysis VM with snapshots',
          'On a coworker’s laptop, to distribute risk',
          'Directly from the email client preview pane',
        ],
        answer: 1,
        explain:
          'Unknown code belongs in a disposable guest. Host execution risks credentials, persistence, and lateral movement.',
      },
      {
        id: 'lab-setup-q2',
        prompt: 'Why take a snapshot before detonating a sample?',
        choices: [
          'Snapshots change the sample hash to a safer value',
          'A snapshot lets you revert the guest to a known-clean state after the run',
          'Snapshots disable ASLR permanently',
          'Snapshots are required to compute SHA-256',
        ],
        answer: 1,
        explain:
          'Snapshots capture VM state. After a risky run you revert instead of trusting that the sample left no persistence.',
      },
      {
        id: 'lab-setup-q3',
        prompt: 'Which identifier should you record as the sample’s primary fingerprint in notes?',
        choices: [
          'The file’s icon color',
          'SHA-256 of the bytes you analyzed',
          'The debugger window title',
          'The process ID from a previous run',
        ],
        answer: 1,
        explain:
          'A cryptographic hash of the file bytes identifies the sample across copies and machines. PIDs and window titles do not.',
      },
      {
        id: 'lab-setup-q4',
        prompt: 'Which sharing setting is the safer default for untrusted dynamic analysis?',
        choices: [
          'Shared folders enabled so the guest can write reports onto the host Desktop automatically',
          'Shared clipboard and drag-and-drop enabled for convenience',
          'Shared folders, clipboard, and drag-and-drop disabled',
          'Bridged networking plus host credential passthrough',
        ],
        answer: 2,
        explain:
          'Sharing features create paths from guest to host. Disable them for untrusted samples. Move notes out deliberately after the session.',
      },
      {
        id: 'lab-setup-q5',
        prompt: 'What is Detect It Easy 4.0 used for in this lab overview?',
        choices: [
          'Replacing the need for a VM',
          'Static identification of file type, compiler, packer, and related triage clues without launching the sample',
          'Issuing TLS certificates for malware C2',
          'Compiling C source into ELF objects',
        ],
        answer: 1,
        explain:
          'DiE is a static triage and identification tool. It does not replace isolation, and it does not execute the sample as a sandbox.',
      },
    ],
    labIds: ['hex', 'strings'],
  },
  {
    slug: 'first-look',
    title: 'First Look: Triage a Binary',
    level: 'beginner',
    track: 'foundations',
    minutes: 22,
    summary:
      'Before disassembly, triage the file: file(1), hashes, strings, entropy, and Detect It Easy 4.0. This lesson shows how to read those outputs, how DIE signatures and heuristics differ, and how to turn first-look notes into a plan for deeper analysis.',
    objectives: [
      'Use file(1) and hashes to identify format, architecture, and sample identity.',
      'Extract ASCII and UTF-16 strings and explain what missing strings might mean.',
      'Interpret entropy as a packing or encryption clue, not as a malware verdict.',
      'Run Detect It Easy 4.0, read signature results, and treat heuristic hits as leads.',
      'Write a short triage note that decides the next static or dynamic step.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'First look is static triage. You have not committed to a debugger, and you have not renamed a single function. The goal is a one-page picture: what the file is, whether it looks packed, which strings and imports stand out, and which tool should open it next. Skipping this pass is how people spend an hour disassembling a compressed stub they could have identified in two minutes.',
      },
      { type: 'diagram', id: 'analysis-loop' },
      { type: 'h', text: 'file(1) and hashes' },
      {
        type: 'p',
        text: 'file(1) reads magic bytes and format structures. It can tell ELF from PE from Mach-O, 32-bit from 64-bit, and often whether the image is stripped or dynamically linked. It can be fooled by truncated or deliberately malformed files, so you confirm with a hex dump of the first bytes: 7F 45 4C 46 for ELF, 4D 5A for PE. Then you hash the exact bytes file(1) just classified.',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Identity and format before any execution',
        code: `file ./gatekeeper ./gatekeeper.exe
# ./gatekeeper:     ELF 64-bit LSB pie executable, x86-64, dynamically linked, not stripped
# ./gatekeeper.exe: PE32+ executable (console) x86-64, for MS Windows

sha256sum ./gatekeeper ./gatekeeper.exe
xxd -l 16 ./gatekeeper
# 00000000: 7f45 4c46 0201 0100 0000 0000 0000 0000  .ELF............`,
      },
      {
        type: 'p',
        text: 'If file(1) says "data" and the magic is missing, you may be looking at a raw blob, an encrypted payload, or a truncated download. Record that. Do not "fix" the file by renaming its extension and double-clicking it on the host.',
      },
      { type: 'h', text: 'Strings' },
      {
        type: 'p',
        text: 'strings walks a file and prints runs of printable bytes. The default minimum length is often 4, which is noisy. Start with -n 6 or -n 8. On Windows samples, also search UTF-16LE, because many Win32 APIs consume wide strings. Useful hits include usage text, URLs, mutex names, PDB paths, format strings, and crackme success messages. Absence of strings is also a clue: packing, encryption, or a tiny stub.',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'ASCII and wide strings from a teaching sample',
        code: `strings -n 6 ./gatekeeper
# Enter password:
# Access denied
# REFORGE{xor_is_reversible}

strings -n 6 -e l ./gatekeeper.exe
# wide strings, if the PE uses UTF-16LE

# FLOSS can recover some strings that ordinary strings misses:
# floss ./gatekeeper.exe`,
      },
      {
        type: 'callout',
        kind: 'warn',
        title: 'A URL in strings is not proof of beaconing',
        text: 'Libraries, error messages, and certificate data contain URLs. Treat strings as leads. Confirm with imports, cross-references, and, if needed, a lab execution. Do not paste sample URLs into a host browser.',
      },
      { type: 'h', text: 'Entropy' },
      {
        type: 'p',
        text: 'Shannon entropy estimates how unpredictable a byte region is, on a scale from 0 to 8 bits per byte. Long runs of zeros score near 0. English text and typical x86 code often land in a middle band. Compressed or encrypted regions commonly score above about 7.2 to 7.5, sometimes near 8. Detect It Easy and other triage tools plot entropy per section. A high-entropy .text section plus a tiny import table is a classic packed-stub pattern.',
      },
      {
        type: 'table',
        headers: ['Observation', 'Possible meaning', 'Next check'],
        rows: [
          ['Low entropy, many strings, rich imports', 'Ordinary unpacked program', 'Open in a disassembler'],
          ['High entropy in most sections', 'Compressed, encrypted, or packed', 'Look for an unpacking stub and a late jump to original entry'],
          ['High entropy only in an overlay', 'Appended payload or installer data', 'Carve the overlay; hash it separately'],
          ['Normal entropy, almost no strings', 'Stripped but maybe unpacked, or custom encoding', 'Inspect entry point and constants'],
        ],
      },
      {
        type: 'p',
        text: 'Entropy is not a verdict. Some legitimate installers and compressed resources score high. Some malware is unpacked and readable. Use entropy to choose the next question, not to declare intent.',
      },
      { type: 'h', text: 'Detect It Easy 4.0 and signatures' },
      {
        type: 'p',
        text: 'Detect It Easy (DiE) 4.0.0 shipped in November 2026. It is a cross-platform static identifier for Windows, Linux, and macOS. Version 4.0 moved DiE-JS off Qt Script onto a custom engine, refreshed signatures, improved the PE heuristic module, and added false-signature countermeasures. The GUI, the console tool diec, and the library builds share the same signature database. DiE first determines the file type, then loads signatures from the matching db folder such as PE, ELF, or Binary.',
      },
      {
        type: 'code',
        lang: 'bash',
        caption: 'Console triage with Detect It Easy 4.0',
        code: `diec ./gatekeeper.exe
# PE32+
#     Operation system: Windows
#     Compiler: Microsoft Visual C/C++
#     Linker: Microsoft Linker
#     Language: C++

diec --heuristicscan --verbose ./gatekeeper.exe
# Heuristic lines are marked separately, for example with (Heur).
# Download DiE only from https://github.com/horsicq/Detect-It-Easy
# detectiteasy.com is not the official project.`,
      },
      {
        type: 'p',
        text: 'A DIE signature is a DiE-JS module. Compact rules check format facts: section names, entry-point bytes, import hashes, or linker artifacts. When a rule sets its detection flag, DiE reports a category such as compiler, packer, protector, or library. Version 4.0 signatures are evidence of resemblance to a known toolchain or protector. They are not a malware conviction. Heuristic results go further: they correlate structure, entropy, entry-point oddities, and anti-analysis clues, and they stay visually distinct from exact signature matches.',
      },
      {
        type: 'ul',
        items: [
          'Exact signature: "this looks like UPX 4.x" or "Microsoft Visual C/C++". Verify against section names and the entry stub.',
          'Heuristic hit: "high entropy plus unusual section permissions." Treat as a lead and confirm by hand.',
          'PEiD compatibility results inside DiE are legacy and noisier; prefer the native DiE database.',
          'YARA inside DiE is a second engine, useful for your own rules later, not a replacement for format parsing.',
          'A clean DiE report means the enabled rules found nothing they know. It does not mean the file is safe to run on the host.',
        ],
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'Keep the database current, and read the rule if a hit matters',
        text: 'DiE 4.0 added an update-database control. Signatures change as packers change. If a protector name will drive your unpacking plan, open the matching db rule and see which bytes or structures it actually tests. Blind trust in a label is how false signatures waste an afternoon.',
      },
      { type: 'h', text: 'From triage to a plan' },
      {
        type: 'p',
        text: 'End first look with a short note another analyst could follow. Include hash, format, architecture, packer or compiler claims, interesting strings, entropy summary, and the next action. If the file is a teaching crackme with a clear password prompt, the next action is disassembly of the check. If the file is a packed PE with a tiny import table, the next action is stub analysis in the VM, not a host double-click.',
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'A triage note for a self-built crackme',
        code: `Sample: gatekeeper
SHA-256: 3b1f...c90a
Format: ELF64 PIE x86-64, dynamically linked, not stripped
DIE 4.0: compiler GCC, no packer signature
Entropy: .text moderate, no high-entropy overlay
Strings: "Enter password:", "Access denied", "REFORGE{xor_is_reversible}"
Plan: static read of main and the compare loop; x86-64 lab VM only if input tracing is needed
Authorization: academy teaching binary`,
      },
      { type: 'h', text: 'First-look order of operations' },
      {
        type: 'ol',
        items: [
          'Hash the file and record the source and authorization.',
          'Run file(1) and confirm magic bytes in a hex dump.',
          'Extract ASCII strings, then wide strings for PE files.',
          'Check entropy by section and run Detect It Easy 4.0 with signatures, then heuristics.',
          'Write the triage note and only then open a disassembler or consider a VM execution.',
        ],
      },
      {
        type: 'p',
        text: 'Practice this pass on binaries you compile and on the academy hex and strings labs. When the outputs become boring, you are ready for the next lesson: reading the first x86-64 instructions those tools have been pointing at.',
      },
    ],
    quiz: [
      {
        id: 'first-look-q1',
        prompt: 'What does a leading byte sequence 7F 45 4C 46 indicate?',
        choices: ['A PE executable', 'An ELF image', 'A ZIP archive', 'A UTF-16 text file'],
        answer: 1,
        explain: 'ELF magic is 0x7F followed by ASCII E L F. PE files start with MZ (4D 5A).',
      },
      {
        id: 'first-look-q2',
        prompt: 'A Windows PE has almost no ASCII strings. Which extra strings pass is worth running?',
        choices: [
          'strings -e l to search UTF-16LE wide strings',
          'A host double-click to see the GUI',
          'Deleting the MZ header so file(1) retries',
          'Disabling hashing because strings replace hashes',
        ],
        answer: 0,
        explain:
          'Many Windows programs store user-facing text as UTF-16LE. Ordinary ASCII strings can miss those runs.',
      },
      {
        id: 'first-look-q3',
        prompt: 'Section entropy near 7.9 bits per byte most strongly suggests which next question?',
        choices: [
          'The file is definitely ransomware and must be emailed to users',
          'Is this region compressed, encrypted, or packed, and is there a stub that unpacks it?',
          'The CPU is big-endian',
          'The file cannot be hashed',
        ],
        answer: 1,
        explain:
          'High entropy is a packing or encryption clue. It is not a malware verdict and not an architecture report.',
      },
      {
        id: 'first-look-q4',
        prompt: 'How should you treat a Detect It Easy 4.0 heuristic line marked (Heur)?',
        choices: [
          'As courtroom proof that the file is malicious',
          'As a lead inferred from correlated evidence, to be confirmed by manual analysis',
          'As a replacement for recording the SHA-256',
          'As permission to run the file on the host',
        ],
        answer: 1,
        explain:
          'DiE keeps heuristic conclusions visibly separate from exact signatures. Both are triage evidence, not a final verdict, and neither authorizes host execution.',
      },
      {
        id: 'first-look-q5',
        prompt: 'Where should you download Detect It Easy?',
        choices: [
          'detectiteasy.com, because the name matches the tool',
          'The official horsicq Detect-It-Easy GitHub releases',
          'Any forum attachment named die.exe',
          'A random paste site that offers a "cracked DiE Pro" build',
        ],
        answer: 1,
        explain:
          'The project warns that detectiteasy.com is not affiliated. Use official GitHub releases and treat unofficial repacks as untrusted code.',
      },
    ],
    labIds: ['strings', 'hex', 'pe-parser', 'elf-parser'],
  },
  {
    slug: 'intro-x86',
    title: 'Introduction to x86 and x86-64',
    level: 'beginner',
    track: 'foundations',
    minutes: 26,
    summary:
      'This lesson reads a first x86-64 listing: common instructions, Intel versus AT&T syntax, registers and memory operands, compares and jumps, and a tiny program you can single-step in the academy stepper.',
    objectives: [
      'Recognize Intel and AT&T syntax for the same x86 instruction and convert simple examples.',
      'Read mov, lea, arithmetic, cmp/test, and conditional jumps in a short listing.',
      'Explain memory operands such as [rbp-8] and RIP-relative addressing at a beginner level.',
      'Trace a tiny loop by predicting register and flag changes before each step.',
      'Use the x86-64 stepper lab to confirm those predictions on a teaching subset of the ISA.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'x86-64 is the 64-bit evolution of the x86 family. User-mode Linux, Windows, and many CTF binaries still ship this ISA, so it is the first assembly dialect this academy asks you to read fluently. You do not need the entire Intel manual. You need a working set of instructions, a consistent syntax, and the discipline to simulate one instruction at a time.',
      },
      { type: 'h', text: 'Intel syntax and AT&T syntax' },
      {
        type: 'p',
        text: 'Two notations dominate. Intel syntax, used by Intel manuals, Ghidra’s default x86 view, IDA, and this academy’s stepper, writes the destination first: mov rax, 5. AT&T syntax, used by GNU as and many Linux objdump defaults, writes the source first, prefixes registers with %, and prefixes immediates with $: movq $5, %rax. The instructions are the same. Only the spelling changes.',
      },
      {
        type: 'table',
        headers: ['Idea', 'Intel', 'AT&T'],
        rows: [
          ['Move immediate 5 into rax', 'mov rax, 5', 'movq $5, %rax'],
          ['Add rbx into rax', 'add rax, rbx', 'addq %rbx, %rax'],
          ['Load from [rbp-8]', 'mov rax, [rbp-8]', 'movq -8(%rbp), %rax'],
          ['Compare eax with 16', 'cmp eax, 0x10', 'cmpl $0x10, %eax'],
          ['Operand order', 'destination, source', 'source, destination'],
        ],
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'Same three instructions in both syntaxes',
        code: `; Intel
    mov     rax, 5
    add     rax, rbx
    mov     qword [rbp-8], rax

# AT&T
    movq    $5, %rax
    addq    %rbx, %rax
    movq    %rax, -8(%rbp)`,
      },
      {
        type: 'callout',
        kind: 'tip',
        title: 'Pick one syntax for notes and stick to it',
        text: 'This academy’s x86-64 stepper uses Intel syntax with destination first. If objdump shows AT&T, translate before you trace. Mixing orders in a single notebook is how source and destination get swapped.',
      },
      { type: 'h', text: 'A first instruction set' },
      {
        type: 'p',
        text: 'The teaching stepper implements a compact subset that is still real x86: mov, lea, push, pop, add, sub, xor, and, or, cmp, test, inc, dec, imul, shl, shr, jmp, conditional jumps, call, ret, and nop. Real binaries add many more opcodes, including byte-sized moves and SIMD. The reading method stays the same: name the destination, name the sources, then update flags if the instruction writes them.',
      },
      {
        type: 'table',
        headers: ['Instruction', 'Meaning', 'Flags'],
        rows: [
          ['mov dst, src', 'Copy src into dst', 'Unchanged'],
          ['lea dst, [base+disp]', 'Write the address, do not load memory', 'Unchanged'],
          ['add / sub', 'Arithmetic into dst', 'ZF, SF, CF, OF updated'],
          ['xor dst, src', 'Bitwise exclusive or; xor rax, rax clears rax', 'ZF, SF updated; CF and OF cleared'],
          ['cmp a, b', 'Set flags as if computing a - b; discard the result', 'ZF, SF, CF, OF updated'],
          ['test a, b', 'Set flags from a AND b; discard the result', 'ZF, SF updated'],
          ['jmp / je / jne', 'Unconditional or ZF-based control flow', 'Unchanged'],
          ['call / ret', 'Push return RIP and jump; pop RIP', 'Unchanged'],
        ],
      },
      {
        type: 'p',
        text: 'lea is the instruction beginners misread most often. lea rax, [rbp-8] puts the address rbp-8 into rax. It does not read the qword stored at that address. Compilers use lea for cheap arithmetic such as rax = rbx + rcx*4 + 8, even when no memory load is intended. If the mnemonic is mov and the source has brackets, that is a load. If the mnemonic is lea, that is address math.',
      },
      {
        type: 'ul',
        items: [
          'Destination-first Intel operands: the left side is written.',
          'Brackets mean memory; a bare register name means the register itself.',
          'cmp and test write flags and leave the destination unchanged.',
          'A conditional jump consumes flags; it does not re-compare its operands.',
        ],
      },
      { type: 'h', text: 'Registers, widths, and memory operands' },
      {
        type: 'p',
        text: 'x86-64 general registers are 64 bits: rax, rbx, rcx, rdx, rsi, rdi, rbp, rsp, r8 through r15, plus rip. 32-bit names such as eax refer to the low half. Memory operands use brackets in Intel syntax. [rsp] means the value at the address in rsp. [rbp-8] means eight bytes below the frame pointer. On this academy stepper, memory reads and writes are 8-byte little-endian quantities, which matches the 64-bit teaching model.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'A tiny frame-shaped sequence you can step',
        code: `    push rbp
    mov  rbp, rsp
    sub  rsp, 16
    mov  qword [rbp-8], 0x11
    mov  rax, [rbp-8]
    add  rax, 1
    leave
    ret`,
      },
      {
        type: 'p',
        text: 'Even without a full ABI lesson, you can see the shape: save the old frame pointer, set a new one, reserve locals, store a value, load it back, and return. The stack lab later animates the same pattern. For this lesson, single-step and watch rsp fall, then rise.',
      },
      { type: 'h', text: 'Reading a tiny listing' },
      {
        type: 'p',
        text: 'The academy sample program sums the integers 1 through 5 into rax. Read it top to bottom once without stepping. rcx starts at 5. rax is cleared with xor. Each loop iteration adds rcx into rax, decrements rcx, compares rcx with zero, and repeats while rcx is not zero. After the loop, rax should be 15.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'SAMPLE_X86: sum 1..5 into rax, Intel syntax',
        code: `; Sum 1..5 into rax
    mov rcx, 5
    xor rax, rax
loop:
    add rax, rcx
    dec rcx
    cmp rcx, 0
    jne loop
    ret`,
      },
      {
        type: 'ol',
        items: [
          'After mov rcx, 5 and xor rax, rax: rax=0, rcx=5.',
          'First add/dec/cmp: rax=5, rcx=4, ZF=0, so jne loops.',
          'Next iterations add 4, 3, 2, and 1. rax becomes 15, rcx becomes 0.',
          'cmp rcx, 0 sets ZF=1. jne does not jump. ret ends the program.',
        ],
      },
      {
        type: 'code',
        lang: 'text',
        caption: 'AT&T spelling of the same sample, as GNU objdump might show it',
        code: `    movq    $5, %rcx
    xorq    %rax, %rax
loop:
    addq    %rcx, %rax
    decq    %rcx
    cmpq    $0, %rcx
    jne     loop
    ret`,
      },
      {
        type: 'p',
        text: 'Open the x86-64 stepper, load that listing, and step. After every instruction, write the predicted rax, rcx, and ZF before you look at the panel. When a prediction fails, stop and explain the miss. That loop of predict-and-check is the whole skill. Speed comes later.',
      },
      {
        type: 'callout',
        kind: 'note',
        title: 'The stepper is a teaching subset, not a full CPU',
        text: 'The lab assembler accepts the mnemonics listed above and Intel-style operands such as [rbp-8]. It does not model every prefix, every 8-bit register, or a real OS. Use it to build the execution mental model. Use gdb or x64dbg in your VM when you need a real process, syscalls, and a full instruction set.',
      },
      { type: 'h', text: 'From listing to crackme' },
      {
        type: 'p',
        text: 'Once the sample loop is dull, read a check. The Gatekeeper XOR crackme decodes bytes with xor al, 0x37 and compares them to the input. XOR is reversible: decoding with the same key recovers the password. You do not need to brute-force. You read the secret bytes, apply the key, and confirm the success string. That is reverse engineering at beginner scale: listing, data, and a testable claim.',
      },
      {
        type: 'code',
        lang: 'asm',
        caption: 'A compare-and-branch shape you will see in crackmes',
        code: `    mov  al, [rdi]       ; encoded secret byte
    xor  al, 0x37        ; decode
    cmp  al, [rsi]       ; compare with input byte
    jne  fail
    ; ... advance pointers, loop, then print the flag ...`,
      },
      {
        type: 'p',
        text: 'You now have the beginner foundation: authorization and a lab, bits and endianness, a process map, a CPU cycle, a compile-link-load story, a triage pass, and a first x86-64 listing. Intermediate work will widen the instruction set, walk PE and ELF headers, and spend more time in real debuggers. Keep predicting state. The machine is literal. Your notes should be too.',
      },
    ],
    quiz: [
      {
        id: 'intro-x86-q1',
        prompt: 'In Intel syntax, what does mov rax, 5 do?',
        choices: [
          'Copies the value of register 5 into rax',
          'Copies the immediate value 5 into rax',
          'Adds 5 to rax',
          'Jumps to address 5',
        ],
        answer: 1,
        explain: 'Intel syntax is destination first. mov rax, 5 writes the immediate 5 into rax. AT&T would spell this movq $5, %rax.',
      },
      {
        id: 'intro-x86-q2',
        prompt: 'Which AT&T instruction matches Intel add rax, rbx?',
        choices: ['addq %rax, %rbx', 'addq %rbx, %rax', 'add $rbx, $rax', 'movq %rbx, %rax'],
        answer: 1,
        explain:
          'AT&T reverses operand order relative to Intel and marks registers with %. add rax, rbx becomes addq %rbx, %rax.',
      },
      {
        id: 'intro-x86-q3',
        prompt: 'What is the difference between mov rax, [rbp-8] and lea rax, [rbp-8]?',
        choices: [
          'They are identical on x86-64',
          'mov loads the qword stored at rbp-8; lea writes the address rbp-8 into rax',
          'lea always jumps to rbp-8',
          'mov can only use immediate operands',
        ],
        answer: 1,
        explain:
          'Brackets mean memory. mov with a memory source loads. lea computes the address and does not perform that load.',
      },
      {
        id: 'intro-x86-q4',
        prompt: 'In the sample sum loop, what is rax when the program reaches ret?',
        choices: ['5', '0', '15', '1'],
        answer: 2,
        explain: 'The loop adds 5+4+3+2+1 into rax, which is 15. rcx counts down from 5 to 0.',
      },
      {
        id: 'intro-x86-q5',
        prompt: 'After cmp rcx, 0, when does jne loop jump?',
        choices: [
          'When ZF is set, meaning rcx equals 0',
          'When ZF is clear, meaning rcx is not 0',
          'Always, because jne ignores flags',
          'Only when CF and OF are both set',
        ],
        answer: 1,
        explain:
          'jne / jnz jumps when ZF is clear. After the counter reaches zero, cmp sets ZF and the loop falls through to ret.',
      },
    ],
    labIds: ['x86-stepper', 'crackme-xor'],
  },
]
