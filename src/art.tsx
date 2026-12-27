import type { CSSProperties, ReactNode } from 'react'

/* Hills are drawn from a height function, so Imigongo-style bands can follow each slope. */
type Peak = [center: number, height: number, width: number]
type Hill = { base: number; peaks: Peak[] }

export const heightAt = ({ base, peaks }: Hill, x: number) =>
  base - peaks.reduce((sum, [c, h, w]) => sum + h * Math.exp(-(((x - c) / w) ** 2)), 0)

const W = 1200
const H = 640
const r = (n: number) => Math.round(n * 10) / 10

function ridge(hill: Hill, offset = 0) {
  let d = ''
  for (let x = 0; x <= W; x += 12) d += `${x ? 'L' : 'M'}${x} ${r(heightAt(hill, x) + offset)}`
  return d
}
function zigzag(hill: Hill, offset: number, size: number) {
  let d = ''
  for (let i = 0, x = 0; x <= W + size; i++, x += size)
    d += `${i ? 'L' : 'M'}${x} ${r(heightAt(hill, x) + offset + (i % 2 ? size * 0.75 : 0))}`
  return d
}
function diamonds(hill: Hill, offset: number, size: number) {
  let d = ''
  for (let x = 0; x <= W; x += size * 2) {
    const y = heightAt(hill, x) + offset
    d += `M${x} ${r(y - size * 0.7)}L${x + size * 0.8} ${r(y)}L${x} ${r(y + size * 0.7)}L${x - size * 0.8} ${r(y)}Z`
  }
  return d
}

function HillShape({ hill, fill, line, accent, size = 20 }: { hill: Hill; fill: string; line: string; accent: string; size?: number }) {
  const step = size * 5.2
  return (
    <g>
      <path d={`${ridge(hill)}L${W} ${H}L0 ${H}Z`} fill={fill} />
      {[0, 1, 2].map((k) => (
        <g key={k} fill="none" strokeWidth={size * 0.24} strokeLinejoin="miter">
          <path d={ridge(hill, 16 + k * step)} stroke={line} />
          <path d={zigzag(hill, 16 + size * 0.75 + k * step, size)} stroke={line} />
          <path d={zigzag(hill, 16 + size * 1.4 + k * step, size)} stroke={line} />
          <path d={ridge(hill, 16 + size * 2.9 + k * step)} stroke={line} />
          <path d={diamonds(hill, 16 + size * 4 + k * step, size)} fill={accent} />
        </g>
      ))}
    </g>
  )
}

/* Assets. Each one stands on (0, 0) and grows upward. */
export const Hut = () => (
  <g>
    <rect x="-34" y="-40" width="68" height="80" fill="#fff" />
    <path d="M-34-22l8.5-9 8.5 9 8.5-9 8.5 9 8.5-9 8.5 9 8.5-9 8.5 9" fill="none" stroke="#034ea2" strokeWidth="4" />
    <rect x="-10" y="-26" width="20" height="30" fill="#0a2549" />
    <path d="M0-100C10-72 30-52 52-38H-52C-30-52-10-72 0-100Z" fill="#f2b145" />
    <path d="M0-100V-38M0-94C6-70 14-54 24-38M0-94C-6-70-14-54-24-38" stroke="#e39614" strokeWidth="3" fill="none" />
  </g>
)
export const House = () => (
  <g>
    <rect x="-70" y="-66" width="140" height="106" fill="#fff" />
    <path d="M-84-62L-40-108H40L84-62Z" fill="#f2b145" />
    <path d="M-84-62H84" stroke="#e39614" strokeWidth="6" />
    <rect x="-14" y="-44" width="28" height="48" fill="#034ea2" />
    <rect x="-56" y="-44" width="28" height="24" fill="#6fa8e6" />
    <rect x="28" y="-44" width="28" height="24" fill="#6fa8e6" />
    <path d="M-42-44V-20M42-44V-20" stroke="#fff" strokeWidth="3" />
  </g>
)
export const Car = () => (
  <g>
    <path d="M-62-14V-32Q-62-38-55-39L-36-42-20-62H22L42-41 58-37Q64-35 64-28V-14Z" fill="#fff" />
    <path d="M-27-42L-14-56H-1V-42ZM5-42V-56H19L31-42Z" fill="#1e6ac0" />
    <rect x="-62" y="-27" width="126" height="5" fill="#f2b145" />
    {[-34, 36].map((x) => <g key={x}><circle cx={x} cy="-13" r="14" fill="#0a2549" /><circle cx={x} cy="-13" r="6" fill="#c5d0e7" /></g>)}
  </g>
)
export const Apartments = () => (
  <g>
    <rect x="-62" y="-190" width="70" height="230" fill="#fff" />
    <rect x="8" y="-138" width="58" height="178" fill="#c5d0e7" />
    <rect x="-68" y="-198" width="82" height="10" fill="#f2b145" />
    {[0, 1, 2, 3, 4].map((i) => <g key={i} fill="#034ea2"><rect x="-52" y={-176 + i * 32} width="20" height="18" /><rect x="-24" y={-176 + i * 32} width="20" height="18" /></g>)}
    {[0, 1, 2, 3].map((i) => <rect key={i} x="18" y={-122 + i * 31} width="38" height="15" fill="#1e6ac0" />)}
  </g>
)
export const Land = () => (
  <g>
    <path d="M-154 40L-78-62H78L154 40Z" fill="#f2b145" />
    {[-2, -1, 0, 1, 2].map((n) => <path key={n} d={`M${n * 46} 2L${n * 29} -62`} stroke="#e39614" strokeWidth="7" />)}
    {[[-50, 0.75, 31], [-26, 0.95, 37], [-1, 1.2, 43]].map(([y, s, gap]) =>
      [-1.5, -0.5, 0.5, 1.5].map((n) => (
        <path key={`${y}${n}`} transform={`translate(${n * gap} ${y}) scale(${s})`} d="M0 0C-3-9-12-13-15-13-14-5-8 0 0 0ZM0 0C3-9 12-13 15-13 14-5 8 0 0 0ZM0 0C-6-9-5-19 0-25 5-19 6-9 0 0Z" fill="#fff" stroke="#0a2549" strokeWidth="1.5" />
      )))}
  </g>
)
const Tree = () => (
  <g><path d="M0 4V-40" stroke="#0a2549" strokeWidth="6" /><path d="M0-86L24-52 0-20-24-52Z" fill="#fff" /><path d="M0-72L13-52 0-34-13-52Z" fill="#1e6ac0" /></g>
)

const back: Hill = { base: 450, peaks: [[190, 190, 190], [900, 250, 230]] }
const middle: Hill = { base: 520, peaks: [[590, 190, 210], [1180, 160, 170], [0, 110, 150]] }
const front: Hill = { base: 575, peaks: [[330, 105, 240], [900, 85, 230]] }

function Place({ hill, x, scale = 1, show = true, tilt = false, children }: { hill: Hill; x: number; scale?: number; show?: boolean; tilt?: boolean; children: ReactNode }) {
  const angle = tilt ? r((Math.atan2(heightAt(hill, x + 40) - heightAt(hill, x - 40), 80) * 180) / Math.PI) : 0
  return (
    <g transform={`translate(${x} ${r(heightAt(hill, x) + 5)}) rotate(${angle}) scale(${scale})`}>
      <g className={show ? 'asset is-up' : 'asset'}>{children}</g>
    </g>
  )
}

/** The hero scene. Assets appear on the hills as the level rises. */
const SKY = { day: ['#1e6ac0', '#f2b145'], sunset: ['#c4532d', '#f2b145'], night: ['#06172f', '#e6eef6'] } as const
export function HillScene({ level, owned, look = 'day' }: { level: number; owned?: string[]; look?: keyof typeof SKY }) {
  // In the game, hills show what the player owns. On the landing page they follow the level.
  const has = (id: string, from: number) => (owned ? owned.includes(id) : level >= from)
  return (
    <svg className="scene-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" role="img"
      aria-label={['A home and trees on patterned hills', 'A house, a car and farmland join the hills', 'Apartment blocks now stand on every hill'][level - 1]}>
      <rect width={W} height={H} fill={SKY[look][0]} />
      {look === 'night' && <path className="stars" fill="#f2b145" d={[[90, 150], [230, 60], [380, 170], [470, 70], [560, 200], [610, 110], [880, 70], [960, 180], [1090, 110]].map(([x, y]) => `M${x} ${y - 9}l7 9-7 9-7-9Z`).join('')} />}
      <g className="layer layer-sun"><circle cx="730" cy="190" r={look === 'night' ? 64 : 92} fill={SKY[look][1]} /></g>
      <g className="layer layer-back">
      <Place hill={back} x={890} scale={0.8} show={has('Apartments', 3)}><Apartments /></Place>
      <HillShape hill={back} fill="#6fa8e6" line="#8fbdef" accent="#e6eef6" size={18} />
      </g>
      <g className="layer layer-middle">
      <Place hill={middle} x={590} scale={1.05} show={has('Home', 2)}><House /></Place>
      <Place hill={middle} x={725} scale={0.8} show={has('Apartments', 3)}><Apartments /></Place>
      <Place hill={middle} x={60} scale={0.8}><Tree /></Place>
      <Place hill={middle} x={1120} scale={0.9}><Tree /></Place>
      <HillShape hill={middle} fill="#034ea2" line="#ffffff" accent="#f2b145" size={20} />
      </g>
      <Place hill={front} x={410} scale={1.15}><Hut /></Place>
      <Place hill={front} x={240} scale={0.85} show={has('Land', 2)}><Land /></Place>
      <Place hill={front} x={500} scale={0.8}><Tree /></Place>
      <Place hill={front} x={790} scale={1.1} tilt show={has('Car', 2)}><Car /></Place>
      <Place hill={front} x={980} scale={0.95}><Tree /></Place>
      <HillShape hill={front} fill="#0a2549" line="#f2b145" accent="#ffffff" size={18} />
    </svg>
  )
}

/** The patterned front hill on its own, laid over photographs. */
export const PatternHill = () => (
  <svg className="pattern-hill" viewBox={`0 462 ${W} 178`} preserveAspectRatio="xMidYMin slice" aria-hidden="true">
    <HillShape hill={front} fill="#0a2549" line="#f2b145" accent="#ffffff" size={18} />
  </svg>
)

/** A patterned band that slides sideways as the page scrolls. */
export const PatternBand = () => {
  const xs = Array.from({ length: 61 }, (_, i) => i * 40)
  const zig = (y: number, h: number) => xs.map((x, i) => `${i ? 'L' : 'M'}${x} ${y + (i % 2 ? h : 0)}`).join('')
  return (
    <div className="band" data-parallax aria-hidden="true">
      <svg viewBox="0 0 2400 120" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#f2b145" strokeWidth="7"><path d={zig(12, 24)} /><path d={zig(84, 24)} /></g>
        <path fill="#fff" d={xs.filter((_, i) => i % 2 === 0).map((x) => `M${x} 44l16 16-16 16-16-16Z`).join('')} />
        <path fill="#6fa8e6" d={xs.filter((_, i) => i % 2).map((x) => `M${x} 50l10 10-10 10-10-10Z`).join('')} />
      </svg>
    </div>
  )
}

/** A coin rolls along a hill path and turns into bigger and bigger things. Drawn by scrolling. */
export function CoinPath() {
  const hill: Hill = { base: 232, peaks: [[250, 60, 130], [560, 105, 130], [900, 150, 150]] }
  const stops: [number, number, number, ReactNode][] = [
    [60, 0.03, 0.55, <Coin key="c" />], [250, 0.2, 0.62, <Hut key="h" />], [560, 0.45, 0.62, <House key="o" />], [900, 0.74, 0.56, <Apartments key="a" />], [1140, 0.95, 0.62, <Medal key="m" />],
  ]
  return (
    <div className="coin-path" data-draw aria-hidden="true">
      <svg viewBox="0 0 1200 270">
        <path d={ridge(hill)} fill="none" stroke="#8fbdef" strokeWidth="5" strokeDasharray="2 16" strokeLinecap="round" />
        <path className="draw" pathLength={1} d={zigzag(hill, 12, 15)} fill="none" stroke="#ffffff" strokeWidth="6" />
        <path className="draw" pathLength={1} d={zigzag(hill, 26, 15)} fill="none" stroke="#f2b145" strokeWidth="6" />
        {stops.map(([x, at, scale, art]) => (
          <g key={x} transform={`translate(${x} ${r(heightAt(hill, x) + 4)}) scale(${scale})`}><g className="stop" style={{ '--at': at } as CSSProperties}>{art}</g></g>
        ))}
        <g className="rolling" style={{ offsetPath: `path('${ridge(hill, -15)}')` } as CSSProperties}><circle r="15" fill="#f2b145" /><path d="M0-10L7 0 0 10-7 0Z" fill="#0a2549" /></g>
      </svg>
    </div>
  )
}
const Coin = () => <g transform="translate(0 -46)"><circle r="44" fill="#f2b145" /><path d="M0-30L22 0 0 30-22 0Z" fill="#0a2549" /><path d="M0-14L10 0 0 14-10 0Z" fill="#f2b145" /></g>
const Medal = () => <g transform="translate(-56 -160) scale(1.42)"><path d="M40 2C64 18 77 36 77 56S64 94 40 110C16 94 3 76 3 56S16 18 40 2Z" fill="#f2b145" /><path d="M40 14C58 27 67 41 67 56S58 85 40 98C22 85 13 71 13 56S22 27 40 14Z" fill="#0a2549" /><path d="M40 26L58 56 40 86 22 56Z" fill="#f2b145" /></g>

const stage: Hill = { base: 590, peaks: [[820, 190, 330]] }
const stageBack: Hill = { base: 500, peaks: [[260, 170, 260], [1150, 230, 220]] }

export function AssetScene({ children, sky }: { children: ReactNode; sky: string }) {
  return (
    <svg className="scene-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <rect width={W} height={H} fill={sky} />
      <g className="layer layer-back"><HillShape hill={stageBack} fill="#6fa8e6" line="#8fbdef" accent="#e6eef6" size={20} /></g>
      <Place hill={stage} x={820} scale={1.75}>{children}</Place>
      <HillShape hill={stage} fill="#0a2549" line="#f2b145" accent="#ffffff" size={24} />
    </svg>
  )
}

/** Shield badge used for tiers, medals and the logo. */
export function Shield({ color = 'var(--gold)', inner = 'var(--navy-900)', className }: { color?: string; inner?: string; className?: string }) {
  return (
    <svg viewBox="0 0 80 112" className={className} aria-hidden="true">
      <path d="M40 2C64 18 77 36 77 56S64 94 40 110C16 94 3 76 3 56S16 18 40 2Z" fill={color} />
      <path d="M40 14C58 27 67 41 67 56S58 85 40 98C22 85 13 71 13 56S22 27 40 14Z" fill={inner} />
      <path d="M40 26L58 56 40 86 22 56Z" fill={color} />
      <path d="M40 40L49.5 56 40 72 30.5 56Z" fill={inner} />
    </svg>
  )
}

const PICTURES = { Land: [<Land />, '-160 -100 320 130'], Car: [<Car />, '-80 -76 160 82'], Home: [<House />, '-94 -118 188 124'], Apartments: [<Apartments />, '-100 -206 200 212'] } as const
export function AssetPicture({ id }: { id: keyof typeof PICTURES }) {
  const [art, viewBox] = PICTURES[id]
  return <svg viewBox={viewBox} aria-hidden="true">{art}</svg>
}

export function GoalPicture({ id }: { id: 'Phone' | 'Clothes' | 'Furniture' | 'Custom' }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {id === 'Phone' && <><rect x="27" y="8" width="46" height="84" rx="7" fill="#0a2549" /><rect x="32" y="17" width="36" height="62" fill="#6fa8e6" /><path d="M32 66l9-10 9 10 9-10 9 10v13H32Z" fill="#f2b145" /><circle cx="50" cy="85.5" r="3" fill="#fff" /></>}
      {id === 'Custom' && <><rect width="100" height="100" rx="16" fill="#034ea2" /><path d="M50 16l9.500 22.500L84 41 65.500 57l5.500 24L50 68 29 81l5.500-24L16 41l24.500-2.500Z" fill="#f2b145" /></>}
      {id === 'Clothes' && <><path d="M34 14L10 30l10 20 10-6v44h40V44l10 6 10-20-24-16c-4 9-28 9-32 0Z" fill="#034ea2" /><path d="M30 58l6.7-7 6.7 7 6.6-7 6.7 7 6.6-7 6.7 7M30 70l6.7-7 6.7 7 6.6-7 6.7 7 6.6-7 6.7 7" fill="none" stroke="#f2b145" strokeWidth="4" /></>}
      {id === 'Furniture' && <><path d="M28 8h8v84h-8zM66 50h8v42h-8z" fill="#0a2549" /><path d="M28 50h46v12H28z" fill="#034ea2" /><path d="M36 14h6v36h-6z" fill="#e39614" /><path d="M36 12h12v34H36z" fill="#f2b145" /></>}
    </svg>
  )
}

const FACES = [
  ['#8d5a3b', '#0a2549', '#f2b145'], ['#6b4129', '#0a2549', '#1e6ac0'], ['#a56a45', '#2a1a14', '#ffffff'],
  ['#5a3522', '#1b1210', '#e39614'], ['#7b4c30', '#0a2549', '#6fa8e6'], ['#94603e', '#2a1a14', '#034ea2'],
]
export const AVATARS = ['Short hair', 'High bun', 'Head wrap', 'Shaved head', 'Braids', 'Afro']
export function Avatar({ id }: { id: number }) {
  const [skin, hair, shirt] = FACES[id]
  return (
    <svg viewBox="0 0 100 100" className="avatar" aria-hidden="true">
      <g>
        <rect width="100" height="100" fill={id % 2 ? '#c5d0e7' : '#6fa8e6'} />
        {id === 5 && <circle cx="50" cy="38" r="31" fill={hair} />}
        {id === 4 && <path d="M25 42Q25 13 50 13T75 42V76H67V46H33V76H25Z" fill={hair} />}
        {id === 1 && <circle cx="50" cy="12" r="11" fill={hair} />}
        <path d="M12 104Q14 76 42 73V60H58V73Q86 76 88 104Z" fill={skin} />
        <path d="M12 104Q14 78 36 75Q50 90 64 75Q86 78 88 104Z" fill={shirt} />
        <path d="M22 94l7-7 7 7 7-7 7 7 7-7 7 7 7-7 7 7" fill="none" stroke="#0a2549" strokeWidth="3" />
        <ellipse cx="50" cy="45" rx="19" ry="23" fill={skin} />
        {id !== 3 && id !== 2 && <path d="M30 43Q28 19 50 19T70 43Q64 30 50 30T30 43Z" fill={hair} />}
        {id === 2 && <><path d="M29 37Q24 8 52 9T71 37Q50 26 29 37Z" fill="#f2b145" /><path d="M33 26l8-6 8 6 8-6 8 6" fill="none" stroke="#034ea2" strokeWidth="4" /></>}
        <circle cx="42.5" cy="45" r="2.3" fill="#0a2549" /><circle cx="57.5" cy="45" r="2.3" fill="#0a2549" />
        <path d="M43 55Q50 61 57 55" fill="none" stroke="#0a2549" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  )
}
