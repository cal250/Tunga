/* Gaju, an Inyambo calf. "Gaju" is a Rwandan name for a brown cow. */
export type Mood = 'happy' | 'cheer' | 'think' | 'oops'

const COAT = '#a45a33', DARK = '#7d3f20', CREAM = '#f7dcc0', HORN = '#fff4df', INK = '#2a1810'

export function Gaju({ mood = 'happy', className = '' }: { mood?: Mood; className?: string }) {
  const up = mood === 'think'
  return (
    <svg viewBox="0 0 240 262" className={`gaju is-${mood} ${className}`} role="img" aria-label={{ happy: 'Gaju the calf, smiling', cheer: 'Gaju the calf, cheering', think: 'Gaju the calf, thinking', oops: 'Gaju the calf, looking kind' }[mood]}>
      <ellipse cx="120" cy="253" rx="66" ry="8" fill="#0a2549" opacity="0.14" />
      <g className="gaju-body">
        {/* body, sitting */}
        <path className="gaju-tail" d="M172 222c22 2 30-14 26-34" fill="none" stroke={DARK} strokeWidth="7" strokeLinecap="round" />
        <circle className="gaju-tail" cx="198" cy="184" r="8" fill={DARK} />
        <path d="M62 226c0-44 22-70 58-70s58 26 58 70c0 18-12 26-58 26s-58-8-58-26Z" fill={COAT} />
        <path d="M92 226c0-26 10-46 28-46s28 20 28 46c0 16-8 24-28 24s-28-8-28-24Z" fill={CREAM} />
        {mood === 'cheer' ? <>
          <path d="M76 196C56 190 44 174 42 158" fill="none" stroke={COAT} strokeWidth="21" strokeLinecap="round" /><path d="M43 163l-1-9" stroke={INK} strokeWidth="21" strokeLinecap="round" />
          <path d="M164 196c20-6 32-22 34-38" fill="none" stroke={COAT} strokeWidth="21" strokeLinecap="round" /><path d="M197 163l1-9" stroke={INK} strokeWidth="21" strokeLinecap="round" />
        </> : <>
          <path d="M88 200v38" stroke={DARK} strokeWidth="23" strokeLinecap="round" opacity="0.35" /><path d="M86 198v36" stroke={COAT} strokeWidth="22" strokeLinecap="round" /><path d="M75 238h22v6a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7Z" fill={INK} />
          {up ? <><path d="M156 206c14 0 14-22-6-28" fill="none" stroke={COAT} strokeWidth="20" strokeLinecap="round" /><path d="M150 180l-6-5" stroke={INK} strokeWidth="20" strokeLinecap="round" /></> : <><path d="M154 198v36" stroke={COAT} strokeWidth="22" strokeLinecap="round" /><path d="M143 238h22v6a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7Z" fill={INK} /></>}
        </>}
      </g>
      <g className="gaju-head">
        {/* horns, tall and curved like a lyre */}
        <path d="M100 76C70 72 40 54 33 16c-1-7 6-10 10-4 12 24 34 40 66 44Z" fill={HORN} /><path d="M140 76c30-4 60-22 67-60 1-7-6-10-10-4-12 24-34 40-66 44Z" fill={HORN} />
        <path d="M33 16c-1-7 6-10 10-4 3 6 6 11 10 16l-15 10c-3-7-5-14-5-22Z" fill={INK} /><path d="M207 16c1-7-6-10-10-4-3 6-6 11-10 16l15 10c3-7 5-14 5-22Z" fill={INK} />
        <g className="gaju-ear is-left"><path d="M76 92C54 78 32 82 26 94c6 16 30 22 52 14Z" fill={COAT} /><path d="M70 95c-14-8-28-7-34 0 6 8 22 11 36 7Z" fill="#e6a58a" /></g>
        <g className="gaju-ear is-right"><path d="M164 92c22-14 44-10 50 2-6 16-30 22-52 14Z" fill={COAT} /><path d="M170 95c14-8 28-7 34 0-6 8-22 11-36 7Z" fill="#e6a58a" /></g>
        <path d="M66 104c0-32 22-48 54-48s54 16 54 48c0 20-6 32-10 44-6 20-20 30-44 30s-38-10-44-30c-4-12-10-24-10-44Z" fill={COAT} />
        <path d="M92 62c4-12 14-18 28-18s24 6 28 18c-8 8-14 4-18 12-6-6-14-6-20 0-4-8-10-4-18-12Z" fill={DARK} />
        <path d="M120 80l13 19-13 19-13-19Z" fill={CREAM} />
        <path d="M76 150c0-18 18-26 44-26s44 8 44 26-18 30-44 30-44-12-44-30Z" fill={CREAM} />
        <ellipse cx="104" cy="144" rx="5" ry="4" fill={DARK} /><ellipse cx="136" cy="144" rx="5" ry="4" fill={DARK} />
        <circle cx="78" cy="132" r="9" fill="#e8825f" opacity="0.4" /><circle cx="162" cy="132" r="9" fill="#e8825f" opacity="0.4" />
        {mood === 'cheer'
          ? <g fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round"><path d="M82 114c4-10 16-10 20 0M138 114c4-10 16-10 20 0" /></g>
          : <g className="gaju-eyes">{[92, 148].map((x) => <g key={x}><ellipse cx={x} cy="110" rx="12" ry="14" fill="#fff" /><ellipse cx={x + (up ? 3 : 0)} cy={up ? 105 : 111} rx="8.500" ry="10.500" fill={INK} /><circle cx={x + (up ? 6 : 3)} cy={up ? 101 : 106} r="3.400" fill="#fff" /></g>)}</g>}
        {mood === 'oops' && <g fill="none" stroke={DARK} strokeWidth="5" strokeLinecap="round"><path d="M80 93l18-6M160 93l-18-6" /></g>}
        {mood === 'happy' && <path d="M102 158c8 10 28 10 36 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />}
        {mood === 'cheer' && <path d="M100 155h40c0 14-8 21-20 21s-20-7-20-21Z" fill={INK} />}
        {mood === 'cheer' && <path d="M108 171c6-6 18-6 24 0-3 3-7 5-12 5s-9-2-12-5Z" fill="#e8825f" />}
        {mood === 'think' && <path d="M112 162c6-3 12-3 18 1" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />}
        {mood === 'oops' && <path d="M109 160c6 5 16 5 22 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />}
      </g>
      <g className="gaju-body">
        <path d="M80 176c22 16 58 16 80 0l5 12c-26 18-64 18-90 0Z" fill="#034ea2" /><path d="M81 186l8 1 6 7 8-3 7 7 10-4 10 4 7-7 8 3 6-7 8-1" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinejoin="miter" />
        <circle cx="120" cy="209" r="12" fill="#f2b145" stroke="#c9861b" strokeWidth="2" /><path d="M120 202l5 7-5 7-5-7Z" fill="#8a5608" />
      </g>
    </svg>
  )
}
