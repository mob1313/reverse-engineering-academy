import { useEffect, useState, type ReactNode } from 'react'
import { Highlight } from '../lib/highlight'
import { useProgress } from '../lib/progress'

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass rounded-2xl p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#9aa8bb]">{title}</h2>
      {children}
    </section>
  )
}

function Feedback({ tone, children }: { tone: 'ok' | 'bad' | 'hint' | 'idle'; children: ReactNode }) {
  const color =
    tone === 'ok' ? 'text-[#3ee0b0]' : tone === 'bad' ? 'text-[#ff7a90]' : tone === 'hint' ? 'text-[#f0b45a]' : 'text-[#9aa8bb]'
  return <p className={`mt-3 text-sm leading-6 ${color}`}>{children}</p>
}

function LabGate({ id, ready, hint }: { id: string; ready: boolean; hint: string }) {
  const { completeLab, hasLab } = useProgress()
  const done = hasLab(id)
  useEffect(() => {
    if (ready) completeLab(id)
  }, [ready, id, completeLab])
  return (
    <div className="mt-4 rounded-xl border border-white/8 bg-white/5 px-3 py-3">
      <p className="text-sm text-[#d5deea]">{done || ready ? 'Lab complete. XP is stored on this device.' : hint}</p>
    </div>
  )
}

function HintButton({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-3">
      <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm" onClick={() => setOpen(true)}>
        Hint
      </button>
      {open && <Feedback tone="hint">{text}</Feedback>}
    </div>
  )
}

const WASM_SECTIONS = [
  { id: 'Header', bytes: '00 61 73 6d 01 00 00 00', detail: 'Magic "\0asm" + Version 1' },
  { id: 'Type (ID 1)', bytes: '01 06 01 60 01 7f 01 7f', detail: '1 function type: (param i32) -> (result i32)' },
  { id: 'Function (ID 3)', bytes: '03 02 01 00', detail: 'Defined func 0 uses Type index 0' },
  { id: 'Export (ID 7)', bytes: '07 09 01 05 63 68 65 63 6b 00 00', detail: 'Exports func 0 as "check"' },
  { id: 'Code (ID 10)', bytes: '0a 0b 01 09 00 20 00 41 2a 73 41 f3 00 46 0b', detail: 'local.get 0 | i32.const 0x2a | i32.xor | i32.const 0x73 | i32.eq | end' },
]

export function WasmReaderLab() {
  const [selected, setSelected] = useState(4)
  const [input, setInput] = useState('')
  const trimmed = input.trim().toLowerCase()
  const parsed = trimmed.startsWith('0x') ? Number.parseInt(trimmed.slice(2), 16) : Number.parseInt(trimmed, 10)
  const solved = trimmed !== '' && !Number.isNaN(parsed) && parsed === (0x73 ^ 0x2a)

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="WebAssembly binary sections">
        <p className="mb-3 text-sm text-[#9aa8bb]">Select a section to inspect its raw bytes and decoded meaning.</p>
        <div className="space-y-2">
          {WASM_SECTIONS.map((sec, idx) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSelected(idx)}
              className={`w-full rounded-xl border p-3 text-left transition ${
                selected === idx ? 'border-[#3ee0b0]/50 bg-[#3ee0b0]/10' : 'border-white/8 bg-[#090d13] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{sec.id}</span>
                <span className="mono text-xs text-[#7aa2ff]">{sec.bytes}</span>
              </div>
              <p className="mt-1 text-xs text-[#9aa8bb]">{sec.detail}</p>
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Solve exported check(i32)">
        <Highlight
          lang="asm"
          code={`(func $check (export "check") (param $x i32) (result i32)
  local.get 0      ;; 20 00 -> push $x
  i32.const 0x2a   ;; 41 2a -> push 42
  i32.xor          ;; 73    -> push ($x ^ 0x2a)
  i32.const 0x73   ;; 41 f3 00 -> push 0x73 (signed LEB128)
  i32.eq           ;; 46    -> 1 if equal else 0
)`}
        />
        <label htmlFor="wasm-answer" className="mt-4 block text-sm text-[#9aa8bb]">
          What integer input <span className="mono text-white">$x</span> (decimal or <span className="mono">0x</span> hex) makes <span className="mono text-white">check($x)</span> return 1?
        </label>
        <input
          id="wasm-answer"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. 0x59 or 89"
          className="mt-2 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2"
        />
        {input && (
          <Feedback tone={solved ? 'ok' : 'bad'}>
            {solved
              ? 'Correct: 0x59 (89) ^ 0x2a = 0x73, so i32.eq pushes 1.'
              : 'Not quite. Invert the XOR: compute 0x73 ^ 0x2a.'}
          </Feedback>
        )}
        <HintButton text="Because XOR is its own inverse, $x = 0x73 ^ 0x2a = 0x59 (89 decimal). Notice 0x73 is encoded as two signed-LEB128 bytes (f3 00) so bit 6 is not read as a negative sign." />
        <LabGate id="wasm-reader" ready={solved} hint="Recover the winning i32 input to check($x) to complete this lab." />
      </Panel>
    </div>
  )
}

export function IoctlDispatchLab() {
  const [ioctlHex, setIoctlHex] = useState('00222017')
  const [methodAnswer, setMethodAnswer] = useState('')
  const [funcAnswer, setFuncAnswer] = useState('')

  const cleaned = ioctlHex.trim().replace(/^0x/i, '')
  const val = /^[0-9a-fA-F]{1,8}$/.test(cleaned) ? Number.parseInt(cleaned, 16) >>> 0 : 0
  const deviceType = (val >>> 16) & 0xffff
  const access = (val >>> 14) & 0x3
  const funcCode = (val >>> 2) & 0xfff
  const method = val & 0x3
  const methodNames = ['METHOD_BUFFERED (0)', 'METHOD_IN_DIRECT (1)', 'METHOD_OUT_DIRECT (2)', 'METHOD_NEITHER (3)']
  const accessNames = ['FILE_ANY_ACCESS (0)', 'FILE_READ_ACCESS (1)', 'FILE_WRITE_ACCESS (2)', 'FILE_READ|WRITE (3)']

  const mNorm = methodAnswer.trim().toLowerCase()
  const fNorm = funcAnswer.trim().toLowerCase().replace(/^0x/, '')
  const methodOk = mNorm === '3' || mNorm === 'method_neither' || mNorm === 'neither'
  const funcOk = fNorm === '805'
  const solved = methodOk && funcOk

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Interactive CTL_CODE decoder">
        <label htmlFor="ioctl-input" className="text-sm text-[#9aa8bb]">Inspect any 32-bit Windows IOCTL hex value</label>
        <input
          id="ioctl-input"
          value={ioctlHex}
          onChange={(e) => setIoctlHex(e.target.value)}
          className="mono mt-2 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2"
        />
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl border border-white/8 bg-[#090d13] p-3">
            <div className="text-xs text-[#9aa8bb]">DeviceType [31:16]</div>
            <div className="mono mt-1 font-semibold text-white">0x{deviceType.toString(16).padStart(4, '0')}</div>
          </div>
          <div className="rounded-xl border border-white/8 bg-[#090d13] p-3">
            <div className="text-xs text-[#9aa8bb]">Access [15:14]</div>
            <div className="mono mt-1 font-semibold text-[#7aa2ff]">{accessNames[access]}</div>
          </div>
          <div className="rounded-xl border border-white/8 bg-[#090d13] p-3">
            <div className="text-xs text-[#9aa8bb]">Function [13:2]</div>
            <div className="mono mt-1 font-semibold text-[#3ee0b0]">0x{funcCode.toString(16)}</div>
          </div>
          <div className="rounded-xl border border-white/8 bg-[#090d13] p-3">
            <div className="text-xs text-[#9aa8bb]">Method [1:0]</div>
            <div className="mono mt-1 font-semibold text-[#f0b45a]">{methodNames[method]}</div>
          </div>
        </div>
      </Panel>

      <Panel title="Audit IRP_MJ_DEVICE_CONTROL handler">
        <Highlight
          lang="c"
          code={`NTSTATUS DispatchIoctl(PDEVICE_OBJECT dev, PIRP irp) {
  PIO_STACK_LOCATION sp = IoGetCurrentIrpStackLocation(irp);
  if (sp->Parameters.DeviceIoControl.IoControlCode == 0x00222017) {
    // BUG: directly dereferences raw user pointer without ProbeForRead!
    ULONG *userIn = (ULONG *)sp->Parameters.DeviceIoControl.Type3InputBuffer;
    g_State = *userIn;
  }
  return STATUS_SUCCESS;
}`}
        />
        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="ioctl-func" className="text-sm text-[#9aa8bb]">
              1. What is the hex Function code of <span className="mono text-white">0x00222017</span>?
            </label>
            <input
              id="ioctl-func"
              value={funcAnswer}
              onChange={(e) => setFuncAnswer(e.target.value)}
              placeholder="e.g. 0x805"
              className="mt-1 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2"
            />
          </div>
          <div>
            <label htmlFor="ioctl-method" className="text-sm text-[#9aa8bb]">
              2. Which transfer method (name or number 0–3) passes <span className="mono text-white">Type3InputBuffer</span> raw?
            </label>
            <input
              id="ioctl-method"
              value={methodAnswer}
              onChange={(e) => setMethodAnswer(e.target.value)}
              placeholder="e.g. METHOD_NEITHER or 3"
              className="mt-1 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2"
            />
          </div>
        </div>
        {(funcAnswer || methodAnswer) && (
          <Feedback tone={solved ? 'ok' : 'bad'}>
            {solved
              ? 'Solved! 0x00222017 decodes to Function 0x805 with METHOD_NEITHER (3) and FILE_ANY_ACCESS — dereferencing Type3InputBuffer without ProbeForRead inside __try/__except is a classic kernel bug.'
              : 'Use the CTL_CODE decoder on 0x00222017 to read both Function [13:2] and Method [1:0].'}
          </Feedback>
        )}
        <HintButton text="(0x00222017 >> 2) & 0xfff = 0x805, and 0x00222017 & 3 = 3 (METHOD_NEITHER)." />
        <LabGate id="ioctl-dispatch" ready={solved} hint="Decode both the Function code and Transfer Method for 0x00222017." />
      </Panel>
    </div>
  )
}

const BAUD_OUTPUTS: Record<number, string> = {
  9600: 'ÿþøàüþÿðàþüøÿþàðüþÿøàþüðÿþøàüþÿðàþüøÿþàðüþÿ (framing errors — baud too slow)',
  38400: 'x€~øf€~x~fx€~øf~x€~~øf€~x~fx€~øf~x€~~øf€~ (clock drift — wrong baud)',
  57600: 'U-Bòót?2026..[garbled]..mTd2:??x001?0000 (half-rate sync mismatch)',
  115200: `U-Boot 2026.01-reforge (Oct 14 2026 - 09:12:04 +0000)
SoC:   ARMv7 Cortex-A7 @ 800 MHz | DRAM: 128 MiB
SF:    Detected W25Q128JV (16 MiB SPI NOR flash)
Creating 4 MTD partitions on "spi0.0":
  0x00000000-0x00040000 : "u-boot"
  0x00040000-0x00140000 : "kernel"
  0x00140000-0x00f40000 : "rootfs"   (SquashFS v4.0, xz)
  0x00f40000-0x01000000 : "nvram"
Kernel command line: console=ttyS0,115200 root=/dev/mtdblock2 rw`,
}

export function UartBootLab() {
  const [baud, setBaud] = useState<number>(9600)
  const [offset, setOffset] = useState('')
  const norm = offset.trim().toLowerCase().replace(/^0x/, '').replace(/^0+/, '')
  const solved = baud === 115200 && norm === '140000'

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="USB-UART Serial Console (8N1)">
        <p className="text-sm text-[#9aa8bb]">Select the baud rate until the SoC boot log locks into clean ASCII text:</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[9600, 38400, 57600, 115200].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setBaud(rate)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                baud === rate ? 'bg-[#3ee0b0] text-[#062016]' : 'border border-white/10 text-[#d5deea] hover:bg-white/5'
              }`}
            >
              {rate} baud
            </button>
          ))}
        </div>
        <pre className="mono mt-4 overflow-x-auto rounded-xl border border-white/8 bg-[#090d13] p-4 text-xs leading-6 text-[#d5deea]">
          {BAUD_OUTPUTS[baud]}
        </pre>
      </Panel>

      <Panel title="Extract rootfs flash offset">
        <p className="text-sm leading-6 text-[#9aa8bb]">
          Once the UART console is synced, read the MTD partition table from the kernel boot log. You need the starting
          hex offset of the <span className="mono text-white">rootfs</span> partition so you can carve SquashFS from an SPI flash dump.
        </p>
        <label htmlFor="uart-offset" className="mt-4 block text-sm text-[#9aa8bb]">
          Starting hex offset of <span className="mono text-white">rootfs</span>:
        </label>
        <input
          id="uart-offset"
          value={offset}
          onChange={(e) => setOffset(e.target.value)}
          placeholder="e.g. 0x00140000"
          className="mono mt-2 w-full rounded-xl border border-white/10 bg-[#090d13] px-3 py-2"
        />
        {offset && (
          <Feedback tone={solved ? 'ok' : 'bad'}>
            {solved
              ? 'Correct! At 115200 8N1 the boot log reveals rootfs (SquashFS) begins at 0x00140000.'
              : baud !== 115200
                ? 'First tune the serial console baud rate until the boot log is readable.'
                : 'Check the start address listed next to the "rootfs" MTD partition.'}
          </Feedback>
        )}
        <HintButton text="Switch to 115200 baud, then read the first hex address on the line labeled rootfs: 0x00140000." />
        <LabGate id="uart-boot" ready={solved} hint="Sync the UART console at 115200 baud and enter the rootfs start offset." />
      </Panel>
    </div>
  )
}
