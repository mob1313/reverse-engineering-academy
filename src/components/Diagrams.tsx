import type { DiagramId } from '../types'

function Box({ x, y, w, h, label, fill = '#141b26' }: { x: number; y: number; w: number; h: number; label: string; fill?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" fill={fill} stroke="#3ee0b0" strokeOpacity="0.45" />
      <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" fill="#e8eef6" fontSize="12" fontFamily="IBM Plex Mono, monospace">
        {label}
      </text>
    </g>
  )
}

export function Diagram({ id }: { id: DiagramId }) {
  if (id === 'compile-pipeline') {
    return (
      <svg viewBox="0 0 720 120" className="w-full">
        {['source.c', 'compiler', 'object.o', 'linker', 'loader', 'process'].map((label, i) => (
          <g key={label}>
            <Box x={16 + i * 118} y={36} w={100} h={48} label={label} />
            {i < 5 && <path d={`M${116 + i * 118} 60 H${134 + i * 118}`} stroke="#7aa2ff" strokeWidth="2" />}
          </g>
        ))}
      </svg>
    )
  }
  if (id === 'process-memory') {
    const rows = [
      ['stack ↓', '#1b2a24'],
      ['mmap / libs', '#1a2433'],
      ['heap ↑', '#1b2a24'],
      ['bss / data', '#1a2433'],
      ['text (RX)', '#243044'],
    ]
    return (
      <svg viewBox="0 0 360 280" className="mx-auto w-full max-w-sm">
        {rows.map((row, i) => (
          <Box key={row[0]} x={70} y={16 + i * 50} w={220} h={42} label={row[0]} fill={row[1]} />
        ))}
      </svg>
    )
  }
  if (id === 'stack-frame') {
    return (
      <svg viewBox="0 0 420 260" className="mx-auto w-full max-w-md">
        <Box x={90} y={16} w={240} h={36} label="return address" />
        <Box x={90} y={58} w={240} h={36} label="saved rbp" />
        <Box x={90} y={100} w={240} h={36} label="locals" />
        <Box x={90} y={142} w={240} h={36} label="saved regs" />
        <Box x={90} y={184} w={240} h={36} label="outgoing args" fill="#1b2a24" />
        <text x={40} y={80} fill="#3ee0b0" fontSize="12">rbp</text>
        <text x={40} y={210} fill="#7aa2ff" fontSize="12">rsp</text>
      </svg>
    )
  }
  if (id === 'pe-layout') {
    return (
      <svg viewBox="0 0 420 300" className="mx-auto w-full max-w-md">
        {['DOS header + stub', 'PE signature + COFF', 'Optional header', 'Section table', '.text / .rdata / .data'].map((label, i) => (
          <Box key={label} x={70} y={16 + i * 54} w={280} h={44} label={label} />
        ))}
      </svg>
    )
  }
  if (id === 'elf-layout') {
    return (
      <svg viewBox="0 0 420 300" className="mx-auto w-full max-w-md">
        {['ELF header', 'Program headers', 'Segments / .interp', 'Sections', 'Section headers'].map((label, i) => (
          <Box key={label} x={70} y={16 + i * 54} w={280} h={44} label={label} />
        ))}
      </svg>
    )
  }
  if (id === 'analysis-loop') {
    return (
      <svg viewBox="0 0 640 160" className="w-full">
        {['Identify', 'Map', 'Hypothesize', 'Test', 'Rename'].map((label, i) => (
          <g key={label}>
            <Box x={20 + i * 124} y={50} w={108} h={48} label={label} />
            {i < 4 && <path d={`M${128 + i * 124} 74 H${144 + i * 124}`} stroke="#7aa2ff" strokeWidth="2" />}
          </g>
        ))}
      </svg>
    )
  }
  if (id === 'android-apk') {
    return (
      <svg viewBox="0 0 640 140" className="w-full">
        {['APK zip', 'classes.dex', 'smali', 'jadx Java', 'native .so'].map((label, i) => (
          <Box key={label} x={16 + i * 124} y={46} w={112} h={48} label={label} />
        ))}
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 640 140" className="w-full">
      {['Fetch', 'Decode', 'Execute', 'Writeback'].map((label, i) => (
        <g key={label}>
          <Box x={30 + i * 150} y={46} w={120} h={48} label={label} />
          {i < 3 && <path d={`M${150 + i * 150} 70 H${180 + i * 150}`} stroke="#7aa2ff" strokeWidth="2" />}
        </g>
      ))}
    </svg>
  )
}
