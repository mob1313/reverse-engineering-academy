export type ParsedField = {
  name: string
  offset: number
  size: number
  value: string
  note: string
}

function u16(bytes: Uint8Array, off: number) {
  return bytes[off] | (bytes[off + 1] << 8)
}
function u32(bytes: Uint8Array, off: number) {
  return (bytes[off] | (bytes[off + 1] << 8) | (bytes[off + 2] << 16) | (bytes[off + 3] << 24)) >>> 0
}
function u64(bytes: Uint8Array, off: number) {
  return (BigInt(u32(bytes, off)) | (BigInt(u32(bytes, off + 4)) << 32n)).toString(16)
}

export function parseHexDump(text: string): Uint8Array {
  const hex = text.replace(/[^0-9a-fA-F]/g, '')
  if (hex.length % 2) throw new Error('Hex dump has an odd number of digits')
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return out
}

export function toHexDump(bytes: Uint8Array, width = 16) {
  const lines: string[] = []
  for (let i = 0; i < bytes.length; i += width) {
    const slice = bytes.slice(i, i + width)
    const hex = [...slice].map((b) => b.toString(16).padStart(2, '0')).join(' ')
    const ascii = [...slice].map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join('')
    lines.push(`${i.toString(16).padStart(8, '0')}  ${hex.padEnd(width * 3 - 1, ' ')}  ${ascii}`)
  }
  return lines.join('\n')
}

export function detectFormat(bytes: Uint8Array) {
  if (bytes.length >= 2 && bytes[0] === 0x4d && bytes[1] === 0x5a) return 'PE'
  if (bytes.length >= 4 && bytes[0] === 0x7f && bytes[1] === 0x45 && bytes[2] === 0x4c && bytes[3] === 0x46) return 'ELF'
  if (bytes.length >= 4) {
    const mag = u32(bytes, 0)
    if (mag === 0xfeedfacf || mag === 0xcffaedfe || mag === 0xbebafeca) return 'Mach-O'
  }
  return 'unknown'
}

export function parsePe(bytes: Uint8Array): ParsedField[] {
  if (detectFormat(bytes) !== 'PE') throw new Error('Not a PE file (missing MZ signature)')
  const e_lfanew = u32(bytes, 0x3c)
  if (e_lfanew + 24 > bytes.length) throw new Error('Truncated PE: e_lfanew points past end of file')
  const pe = e_lfanew
  if (u32(bytes, pe) !== 0x00004550) throw new Error('Missing PE signature')
  const machine = u16(bytes, pe + 4)
  const sections = u16(bytes, pe + 6)
  const timestamp = u32(bytes, pe + 8)
  const optSize = u16(bytes, pe + 20)
  const characteristics = u16(bytes, pe + 22)
  const magic = u16(bytes, pe + 24)
  const entry = u32(bytes, pe + 40)
  const imageBase = magic === 0x20b ? u64(bytes, pe + 48) : u32(bytes, pe + 52).toString(16)
  const fields: ParsedField[] = [
    { name: 'e_magic', offset: 0, size: 2, value: 'MZ', note: 'DOS stub signature' },
    { name: 'e_lfanew', offset: 0x3c, size: 4, value: `0x${e_lfanew.toString(16)}`, note: 'File offset of the PE header' },
    { name: 'Signature', offset: pe, size: 4, value: 'PE\\0\\0', note: 'PE signature' },
    { name: 'Machine', offset: pe + 4, size: 2, value: `0x${machine.toString(16)}`, note: machine === 0x8664 ? 'AMD64' : machine === 0x14c ? 'I386' : 'other' },
    { name: 'NumberOfSections', offset: pe + 6, size: 2, value: String(sections), note: 'Section table length' },
    { name: 'TimeDateStamp', offset: pe + 8, size: 4, value: `0x${timestamp.toString(16)}`, note: 'Linker timestamp (may be zeroed)' },
    { name: 'SizeOfOptionalHeader', offset: pe + 20, size: 2, value: String(optSize), note: 'Bytes of optional header' },
    { name: 'Characteristics', offset: pe + 22, size: 2, value: `0x${characteristics.toString(16)}`, note: 'COFF flags' },
    { name: 'Magic', offset: pe + 24, size: 2, value: `0x${magic.toString(16)}`, note: magic === 0x20b ? 'PE32+' : 'PE32' },
    { name: 'AddressOfEntryPoint', offset: pe + 40, size: 4, value: `0x${entry.toString(16)}`, note: 'RVA of entry point' },
    { name: 'ImageBase', offset: magic === 0x20b ? pe + 48 : pe + 52, size: magic === 0x20b ? 8 : 4, value: `0x${imageBase}`, note: 'Preferred load address' },
  ]
  const sectionTable = pe + 24 + optSize
  for (let i = 0; i < sections; i++) {
    const off = sectionTable + i * 40
    if (off + 40 > bytes.length) break
    const name = String.fromCharCode(...bytes.slice(off, off + 8)).replace(/\0+$/, '')
    fields.push({
      name: `Section[${i}] ${name}`,
      offset: off,
      size: 40,
      value: `VA 0x${u32(bytes, off + 12).toString(16)}  raw 0x${u32(bytes, off + 20).toString(16)}  size 0x${u32(bytes, off + 16).toString(16)}`,
      note: `vsize 0x${u32(bytes, off + 8).toString(16)} chars 0x${u32(bytes, off + 36).toString(16)}`,
    })
  }
  return fields
}

export function parseElf(bytes: Uint8Array): ParsedField[] {
  if (detectFormat(bytes) !== 'ELF') throw new Error('Not an ELF file')
  const is64 = bytes[4] === 2
  const little = bytes[5] === 1
  if (!little) throw new Error('This teaching parser expects little-endian ELF')
  const type = u16(bytes, 16)
  const machine = u16(bytes, 18)
  const entry = is64 ? u64(bytes, 24) : u32(bytes, 24).toString(16)
  const phoff = is64 ? Number(u64(bytes, 32)) : u32(bytes, 28)
  const shoff = is64 ? Number(u64(bytes, 40)) : u32(bytes, 32)
  const phnum = u16(bytes, is64 ? 56 : 44)
  const shnum = u16(bytes, is64 ? 60 : 48)
  const fields: ParsedField[] = [
    { name: 'EI_MAG', offset: 0, size: 4, value: '7F 45 4C 46', note: 'ELF magic' },
    { name: 'EI_CLASS', offset: 4, size: 1, value: String(bytes[4]), note: is64 ? 'ELF64' : 'ELF32' },
    { name: 'EI_DATA', offset: 5, size: 1, value: String(bytes[5]), note: '1 = little endian' },
    { name: 'e_type', offset: 16, size: 2, value: String(type), note: type === 2 ? 'ET_EXEC' : type === 3 ? 'ET_DYN (PIE/shared)' : 'other' },
    { name: 'e_machine', offset: 18, size: 2, value: String(machine), note: machine === 62 ? 'x86-64' : machine === 183 ? 'AArch64' : machine === 243 ? 'RISC-V' : 'other' },
    { name: 'e_entry', offset: is64 ? 24 : 24, size: is64 ? 8 : 4, value: `0x${entry}`, note: 'Entry virtual address' },
    { name: 'e_phoff', offset: is64 ? 32 : 28, size: is64 ? 8 : 4, value: `0x${phoff.toString(16)}`, note: 'Program header table' },
    { name: 'e_shoff', offset: is64 ? 40 : 32, size: is64 ? 8 : 4, value: `0x${shoff.toString(16)}`, note: 'Section header table' },
    { name: 'e_phnum', offset: is64 ? 56 : 44, size: 2, value: String(phnum), note: 'Program header count' },
    { name: 'e_shnum', offset: is64 ? 60 : 48, size: 2, value: String(shnum), note: 'Section header count' },
  ]
  const phentsize = u16(bytes, is64 ? 54 : 42)
  for (let i = 0; i < phnum; i++) {
    const off = phoff + i * phentsize
    if (off + phentsize > bytes.length) break
    const ptype = u32(bytes, off)
    fields.push({
      name: `PT[${i}]`,
      offset: off,
      size: phentsize,
      value: `type ${ptype} offset 0x${(is64 ? u64(bytes, off + 8) : u32(bytes, off + 4).toString(16))} vaddr 0x${(is64 ? u64(bytes, off + 16) : u32(bytes, off + 8).toString(16))}`,
      note: ptype === 1 ? 'PT_LOAD' : ptype === 2 ? 'PT_DYNAMIC' : ptype === 3 ? 'PT_INTERP' : 'segment',
    })
  }
  return fields
}

function writeU16(buf: Uint8Array, off: number, v: number) {
  buf[off] = v & 0xff
  buf[off + 1] = (v >> 8) & 0xff
}
function writeU32(buf: Uint8Array, off: number, v: number) {
  buf[off] = v & 0xff
  buf[off + 1] = (v >> 8) & 0xff
  buf[off + 2] = (v >> 16) & 0xff
  buf[off + 3] = (v >> 24) & 0xff
}
function writeU64(buf: Uint8Array, off: number, v: bigint) {
  writeU32(buf, off, Number(v & 0xffffffffn))
  writeU32(buf, off + 4, Number((v >> 32n) & 0xffffffffn))
}

export function buildSamplePe(): Uint8Array {
  const buf = new Uint8Array(0x400)
  buf[0] = 0x4d
  buf[1] = 0x5a
  writeU32(buf, 0x3c, 0x80)
  const pe = 0x80
  writeU32(buf, pe, 0x00004550)
  writeU16(buf, pe + 4, 0x8664)
  writeU16(buf, pe + 6, 2)
  writeU32(buf, pe + 8, 0x6773a1c0)
  writeU16(buf, pe + 20, 0xf0)
  writeU16(buf, pe + 22, 0x22)
  writeU16(buf, pe + 24, 0x20b)
  writeU32(buf, pe + 40, 0x1000)
  writeU64(buf, pe + 48, 0x140000000n)
  const sec = pe + 24 + 0xf0
  const names = ['.text', '.rdata']
  names.forEach((name, i) => {
    const off = sec + i * 40
    for (let j = 0; j < name.length; j++) buf[off + j] = name.charCodeAt(j)
    writeU32(buf, off + 8, 0x200)
    writeU32(buf, off + 12, 0x1000 + i * 0x1000)
    writeU32(buf, off + 16, 0x200)
    writeU32(buf, off + 20, 0x200 + i * 0x200)
    writeU32(buf, off + 36, i === 0 ? 0x60000020 : 0x40000040)
  })
  const msg = 'REFORGE{pe_headers_are_maps}\0kernel32.dll\0ExitProcess\0'
  for (let i = 0; i < msg.length; i++) buf[0x200 + i] = msg.charCodeAt(i)
  return buf
}

export function buildSampleElf(): Uint8Array {
  const buf = new Uint8Array(0x300)
  buf.set([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0], 0)
  writeU16(buf, 16, 3)
  writeU16(buf, 18, 62)
  writeU32(buf, 20, 1)
  writeU64(buf, 24, 0x401000n)
  writeU64(buf, 32, 64n)
  writeU64(buf, 40, 0x200n)
  writeU16(buf, 52, 64)
  writeU16(buf, 54, 56)
  writeU16(buf, 56, 2)
  writeU16(buf, 58, 64)
  writeU16(buf, 60, 3)
  writeU16(buf, 62, 2)
  // PT_LOAD
  writeU32(buf, 64, 1)
  writeU32(buf, 68, 5)
  writeU64(buf, 72, 0n)
  writeU64(buf, 80, 0x400000n)
  writeU64(buf, 96, 0x300n)
  writeU64(buf, 104, 0x300n)
  writeU64(buf, 112, 0x1000n)
  // PT_INTERP-like second header as DYNAMIC for teaching
  writeU32(buf, 120, 2)
  writeU32(buf, 124, 6)
  writeU64(buf, 128, 0x1c0n)
  writeU64(buf, 136, 0x4001c0n)
  const msg = '/lib64/ld-linux-x86-64.so.2\0REFORGE{elf_segments_map_memory}\0'
  for (let i = 0; i < msg.length; i++) buf[0x1c0 + i] = msg.charCodeAt(i)
  return buf
}

export function extractAsciiStrings(bytes: Uint8Array, min = 4) {
  const out: { offset: number; text: string }[] = []
  let start = -1
  let current = ''
  for (let i = 0; i <= bytes.length; i++) {
    const b = bytes[i]
    const printable = b !== undefined && b >= 32 && b < 127
    if (printable) {
      if (start < 0) start = i
      current += String.fromCharCode(b)
    } else if (current.length >= min) {
      out.push({ offset: start, text: current })
      start = -1
      current = ''
    } else {
      start = -1
      current = ''
    }
  }
  return out
}
