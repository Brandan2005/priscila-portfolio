/* Motor de escenas: dibuja cada plano en capas con cámara, luz y clima.
   Todo es vector animado: pesa unos pocos KB, funciona sin internet y se ve nítido
   en cualquier pantalla. */
import { useId, type CSSProperties, type ReactNode } from 'react'
import type { Actor, Frame, Place, Prop, Time, Weather } from '@/content/scenes'

const SKY: Record<Time, [string, string]> = {
  day: ['#8fd0f2', '#e6f5ff'],
  dusk: ['#5a4b8c', '#f6a56b'],
  night: ['#0d1533', '#2c3a6e'],
}
const WALL: Partial<Record<Place, [string, string]>> = {
  cafe: ['#f7dcb4', '#eebf8b'],
  office: ['#e9edf0', '#cdd7dc'],
  home: ['#f8dfd0', '#efc3ac'],
  classroom: ['#d9efe0', '#b6dcc3'],
  kitchen: ['#fdf0c9', '#f5d78e'],
  hospital: ['#e3f3f7', '#bfe2ea'],
  shop: ['#fbe7e1', '#f3c9bd'],
  stage: ['#2a1a4a', '#120b26'],
}
const FLOOR: Record<Place, string> = {
  cafe: '#a8703f', office: '#8a9aa3', home: '#b98757', classroom: '#c9a877', kitchen: '#d2b48c', hospital: '#b7cdd3', shop: '#c4b09a',
  stage: '#3b2a5e', street: '#6d7880', airport: '#a7b6bd', park: '#6fbf73', beach: '#f2d7a1', forest: '#3f8f5a', space: '#2a2f4f',
}

const INDOOR = (p: Place) => p in WALL

function Clouds({ dark }: { dark?: boolean }) {
  const c = dark ? '#6c76a6' : '#fff'
  return (
    <g className="drift" opacity=".9">
      <g fill={c}><ellipse cx="120" cy="58" rx="46" ry="15" /><ellipse cx="150" cy="48" rx="30" ry="15" /></g>
      <g fill={c}><ellipse cx="470" cy="88" rx="58" ry="16" /><ellipse cx="500" cy="76" rx="32" ry="16" /></g>
    </g>
  )
}

function Skyline({ night }: { night: boolean }) {
  const b = night ? '#1b2549' : '#9fb7c9'
  const win = night ? '#ffd76b' : '#d8e7f0'
  const bars: [number, number, number][] = [[-20, 90, 120], [78, 70, 170], [156, 100, 100], [264, 80, 150], [352, 110, 110], [470, 70, 180], [548, 120, 130]]
  return (
    <g className="par-far">
      {bars.map(([x, w, h]) => (
        <g key={x}>
          <rect x={x} y={290 - h} width={w} height={h} fill={b} />
          {Array.from({ length: Math.floor(h / 34) * 3 }, (_, i) => <rect key={i} x={x + 12 + (i % 3) * (w / 3.4)} y={300 - h + Math.floor(i / 3) * 32} width="10" height="14" fill={win} opacity={(i * 7 + x) % 5 === 0 ? 0.25 : 0.85} />)}
        </g>
      ))}
    </g>
  )
}

const Tree = ({ x, s = 1, c = '#3f9a63' }: { x: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} 292) scale(${s})`} className="sway">
    <rect x="-9" y="-100" width="18" height="100" rx="5" fill="#7a5237" />
    <circle cy="-128" r="52" fill={c} /><circle cx="-34" cy="-104" r="34" fill={c} /><circle cx="34" cy="-104" r="34" fill={c} />
    <circle cx="-14" cy="-142" r="20" fill="#fff" opacity=".12" />
  </g>
)

function Window({ x, y, w, h, sky }: { x: number; y: number; w: number; h: number; sky: string }) {
  return <g><rect x={x} y={y} width={w} height={h} rx="6" fill={sky} stroke="#fff" strokeWidth="7" /><path d={`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`} stroke="#fff" strokeWidth="4" /></g>
}

/** Decorado de cada lugar. */
function Set({ place, time }: { place: Place; time: Time }) {
  const night = time === 'night'
  const out = night ? '#1b2549' : time === 'dusk' ? '#f6a56b' : '#bfe6fa'
  switch (place) {
    case 'cafe':
      return <g>
        <Window x={36} y={46} w={160} h={120} sky={out} />
        <path d="M30 40h172l-14 26h-144z" fill="#d94e28" /><path d="M58 40l-8 26M100 40l-4 26M144 40l4 26M186 40l8 26" stroke="#fff" strokeWidth="9" opacity=".8" />
        <rect x="444" y="70" width="170" height="12" rx="3" fill="#7a4a2a" />
        {[456, 486, 516, 552, 586].map((x, i) => <rect key={x} x={x} y={40 - (i % 2) * 8} width="20" height={30 + (i % 2) * 8} rx="4" fill={['#d94e28', '#2e8b67', '#f2b632', '#2f79b7', '#b0587f'][i]} />)}
        <rect x="436" y="170" width="190" height="122" rx="6" fill="#7a4a2a" /><rect x="436" y="166" width="190" height="10" rx="4" fill="#5b3620" />
        <g className="steam"><path d="M500 150q-6-10 0-20t0-20" fill="none" stroke="#fff" strokeWidth="3" opacity=".7" /></g>
        <rect x="486" y="150" width="30" height="20" rx="4" fill="#fff" />
        <ellipse cx="320" cy="236" rx="96" ry="10" fill="#8a5a3b" /><rect x="312" y="238" width="16" height="54" fill="#6f4730" />
      </g>
    case 'street':
      return <g>
        <Skyline night={night} />
        <rect y="280" width="640" height="14" fill="#c9cdd0" />
        <g transform="translate(560 292)"><rect x="-4" y="-150" width="8" height="150" fill="#37474f" /><path d="M0-150h-34" stroke="#37474f" strokeWidth="6" /><circle cx="-36" cy="-142" r="9" fill={night ? '#ffe28a' : '#cfd8dc'} />{night && <path className="glow" d="M-36-140l-46 134h92z" fill="#ffe28a" opacity=".16" />}</g>
        <Tree x={70} s={0.8} />
        <path d="M0 330h60M120 330h60M240 330h60M360 330h60M480 330h60M600 330h40" stroke="#fff" strokeWidth="6" opacity=".55" />
      </g>
    case 'airport':
      return <g>
        <rect x="20" y="30" width="600" height="170" rx="10" fill={out} stroke="#dfe7ea" strokeWidth="8" />
        {[140, 260, 380, 500].map((x) => <rect key={x} x={x} y="30" width="7" height="170" fill="#dfe7ea" />)}
        <g className="plane"><path d="M300 110l150-16 42-36 18 2-18 42 66-8 18-20 10 2-8 28 8 12-12 2-76 4-38 32-16-2 14-34-130 10z" fill="#fff" /><path d="M300 110l60-6" stroke="#2f79b7" strokeWidth="4" /></g>
        <rect x="44" y="210" width="190" height="42" rx="6" fill="#16302c" />
        <text x="56" y="228" fontSize="13" fontWeight="700" fill="#f2b632">FLIGHT  BA247</text><text x="56" y="245" fontSize="12" fill="#7fd8b4">GATE 12  ON TIME</text>
      </g>
    case 'office':
      return <g>
        <Window x={440} y={44} w={160} h={120} sky={out} />
        <rect x="50" y="46" width="170" height="112" rx="4" fill="#fff" stroke="#9aa8ae" strokeWidth="5" />
        <path d="M72 136l36-46 34 22 50-58" fill="none" stroke="#2f79b7" strokeWidth="6" strokeLinecap="round" /><circle cx="192" cy="54" r="6" fill="#d94e28" />
        <path d="M250 232h240v12h-240z" fill="#5f7078" /><path d="M264 244v50M476 244v50" stroke="#5f7078" strokeWidth="10" />
        <g transform="translate(590 292)"><path d="M-22 0l6-44h32l6 44z" fill="#b0587f" /><path d="M0-44q-22-30-6-66M0-44q24-26 8-58M0-44q0-30 2-74" stroke="#3f9a63" strokeWidth="9" fill="none" strokeLinecap="round" /></g>
      </g>
    case 'home':
      return <g>
        <Window x={60} y={50} w={130} h={130} sky={out} />
        <path d="M40 44h34v150h-34zM176 44h34v150h-34z" fill="#d94e28" opacity=".85" />
        <rect x="470" y="104" width="108" height="188" rx="6" fill="#8a5a3b" /><rect x="486" y="122" width="76" height="66" rx="3" fill="#a06d49" /><circle cx="558" cy="204" r="6" fill="#f2b632" />
        <rect x="230" y="60" width="74" height="58" rx="3" fill="#fff" stroke="#b08a5f" strokeWidth="5" /><circle cx="267" cy="86" r="14" fill="#f2b632" />
        <path d="M322 292v-40q0-14 14-14h100q14 0 14 14v40z" fill="#2f79b7" opacity=".85" />
      </g>
    case 'park':
      return <g>
        <g className="par-far"><ellipse cx="170" cy="300" rx="280" ry="86" fill="#88cf92" /><ellipse cx="520" cy="310" rx="260" ry="100" fill="#7bc486" /></g>
        <Tree x={90} /><Tree x={540} s={0.85} c="#58ad75" />
        <path d="M250 292q60-22 140 0" fill="#f7e29c" opacity=".55" />
        <g transform="translate(330 292)"><rect x="-54" y="-24" width="108" height="9" rx="3" fill="#8a5a3b" /><rect x="-54" y="-40" width="108" height="9" rx="3" fill="#8a5a3b" /><path d="M-44-15v15M44-15v15" stroke="#5b3620" strokeWidth="7" /></g>
      </g>
    case 'beach':
      return <g>
        <rect y="190" width="640" height="104" fill="#2fa7c9" /><path className="wave" d="M-40 214q40-14 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0v30h-720z" fill="#54c3dd" />
        <g transform="translate(540 292)" className="sway"><path d="M0 0q-8-90 18-170" stroke="#8a5a3b" strokeWidth="13" fill="none" /><path d="M18-170q-70-14-100 26M18-170q-34-46-84-30M18-170q60-32 92 6M18-170q56 4 66 56" stroke="#2e8b67" strokeWidth="13" fill="none" strokeLinecap="round" /></g>
        <g transform="translate(110 292)"><path d="M0 0v-120" stroke="#fff" strokeWidth="6" /><path d="M-70-110a70 54 0 0 1 140 0z" fill="#d94e28" /><path d="M-24-110a24 54 0 0 1 48 0z" fill="#fff" /></g>
      </g>
    case 'classroom':
      return <g>
        <rect x="150" y="40" width="340" height="150" rx="6" fill="#23493f" stroke="#a9783f" strokeWidth="8" />
        <text x="320" y="110" textAnchor="middle" fontSize="34" fontWeight="800" fill="#f4f1e6" opacity=".9">English</text><path d="M196 138h248" stroke="#f4f1e6" strokeWidth="3" strokeDasharray="10 8" opacity=".7" />
        <Window x={530} y={50} w={90} h={120} sky={out} />
        <circle cx="70" cy="80" r="34" fill="#fff" stroke="#37474f" strokeWidth="5" /><path d="M70 80V58M70 80l16 8" stroke="#37474f" strokeWidth="4" strokeLinecap="round" />
        {[100, 540].map((x) => <g key={x}><rect x={x - 54} y="232" width="108" height="10" rx="3" fill="#a9783f" /><path d={`M${x - 44} 242v50M${x + 44} 242v50`} stroke="#7a5237" strokeWidth="7" /></g>)}
      </g>
    case 'kitchen':
      return <g>
        <Window x={250} y={40} w={140} h={110} sky={out} />
        <rect y="176" width="640" height="118" fill="#e9e1cf" /><rect y="170" width="640" height="10" fill="#8a6a4a" />
        {[40, 180, 420, 560].map((x) => <rect key={x} x={x} y="196" width="118" height="92" rx="5" fill="#cfd8c0" stroke="#a8b596" strokeWidth="3" />)}
        <rect x="40" y="40" width="170" height="86" rx="5" fill="#cfd8c0" stroke="#a8b596" strokeWidth="3" /><rect x="440" y="40" width="170" height="86" rx="5" fill="#cfd8c0" stroke="#a8b596" strokeWidth="3" />
        <g className="steam"><path d="M108 148q-6-10 0-18" fill="none" stroke="#fff" strokeWidth="3" /></g><rect x="84" y="150" width="50" height="22" rx="5" fill="#d94e28" />
      </g>
    case 'hospital':
      return <g>
        <Window x={440} y={46} w={150} h={110} sky={out} />
        <g transform="translate(120 100)"><circle r="44" fill="#fff" /><path d="M-10-28h20v18h18v20h-18v18h-20v-18h-18v-20h18z" fill="#d94e28" /></g>
        <rect x="220" y="204" width="200" height="42" rx="10" fill="#fff" stroke="#9ec7d1" strokeWidth="4" /><path d="M240 246v46M400 246v46" stroke="#9ec7d1" strokeWidth="8" />
      </g>
    case 'shop':
      return <g>
        {[60, 130, 200].map((y) => <rect key={y} x="30" y={y} width="580" height="9" fill="#8a6a4a" />)}
        {Array.from({ length: 33 }, (_, i) => <rect key={i} x={40 + (i % 11) * 52} y={[28, 98, 168][Math.floor(i / 11)]! + (i % 3) * 4} width="38" height={30 - (i % 3) * 4} rx="4" fill={['#d94e28', '#2e8b67', '#f2b632', '#2f79b7', '#b0587f'][(i * 3) % 5]} />)}
      </g>
    case 'stage':
      return <g>
        <path className="beam" d="M120 0l-90 292h190zM320 0l-90 292h180zM520 0l-90 292h190z" fill="#ffe28a" opacity=".13" />
        <path d="M0 0h110q-12 150-50 292h-60zM640 0h-110q12 150 50 292h60z" fill="#a4243b" />
        <rect y="0" width="640" height="24" fill="#7f1a2e" />
      </g>
    case 'forest':
      return <g>
        <g className="par-far" opacity=".7"><Tree x={40} s={1.2} c="#2c6f4c" /><Tree x={250} s={1.4} c="#2c6f4c" /><Tree x={470} s={1.3} c="#2c6f4c" /><Tree x={620} s={1.2} c="#2c6f4c" /></g>
        <Tree x={120} c="#3f9a63" /><Tree x={560} s={1.1} c="#378a59" />
      </g>
    case 'space':
      return <g>
        <circle cx="520" cy="96" r="58" fill="#e8a95c" /><ellipse cx="520" cy="96" rx="96" ry="14" fill="none" stroke="#f6d8a8" strokeWidth="6" transform="rotate(-14 520 96)" />
        <circle cx="96" cy="70" r="24" fill="#6fb7e8" /><path d="M78 62q18-8 34 4" stroke="#fff" strokeWidth="5" fill="none" opacity=".8" />
        <path d="M0 296q160-34 320-8t320-6v80h-640z" fill="#4a4f7a" /><ellipse cx="180" cy="312" rx="34" ry="8" fill="#343860" /><ellipse cx="470" cy="322" rx="46" ry="9" fill="#343860" />
      </g>
  }
}

function Hair({ a }: { a: Actor }) {
  const { hair, style = 'short' } = a
  return (
    <g fill={hair}>
      {style === 'long' && <path d="M-42 136q-10 50 0 78l16-4q-8-40-2-72zM42 136q10 50 0 78l-16-4q8-40 2-72z" />}
      {style === 'bun' && <circle cy="92" r="17" />}
      {style === 'curly' && [-34, -18, 0, 18, 34].map((x) => <circle key={x} cx={x} cy={x % 34 === 0 ? 116 : 104} r="16" />)}
      <path d="M-40 136a40 40 0 0 1 80 0q-40-26-80 0" />
      {style === 'cap' && <g><path d="M-41 124a41 34 0 0 1 82 0z" fill="#d94e28" /><path d="M36 122q26 2 34 10l-36 2z" fill="#a93a1c" /></g>}
    </g>
  )
}

function Person({ a, speaking }: { a: Actor; speaking: boolean }) {
  const { x, from, color, skin = '#eec3a0', mood = 'happy', arm, pose = 'stand', kid } = a
  const walking = from !== undefined || pose === 'walk'
  const style = { '--dx': `${(from ?? x) - x}px` } as CSSProperties
  return (
    <g transform={`translate(${x} ${kid ? 58 : 0})`}>
      <g className={from !== undefined ? 'walk-in' : ''} style={style}>
        <g transform={kid ? 'translate(0 58) scale(.78) translate(0 -58)' : undefined}>
          <ellipse cy="298" rx="40" ry="7" fill="#000" opacity=".18" />
          <g className={`body ${pose === 'jump' ? 'jump' : 'breathe'}`}>
            <g className={walking ? 'leg-a' : ''}><rect x="-22" y="256" width="19" height="40" rx="8" fill="#2b3a44" /><rect x="-26" y="288" width="26" height="11" rx="5" fill="#111c22" /></g>
            <g className={walking ? 'leg-b' : ''}><rect x="3" y="256" width="19" height="40" rx="8" fill="#2b3a44" /><rect x="0" y="288" width="26" height="11" rx="5" fill="#111c22" /></g>
            <rect x="-34" y="172" width="68" height="94" rx="26" fill={color} /><rect x="-34" y="172" width="20" height="94" rx="10" fill="#fff" opacity=".12" />
            <g className={walking ? 'arm-b' : ''}><rect x="-48" y="180" width="17" height="66" rx="8" fill={color} /><circle cx="-39" cy="248" r="9" fill={skin} /></g>
            {arm || pose === 'wave'
              ? <g className="wave-arm"><rect x="28" y="168" width="62" height="17" rx="8" fill={color} transform="rotate(-24 32 176)" /><circle cx="90" cy="150" r="9" fill={skin} /></g>
              : <g className={walking ? 'arm-a' : ''}><rect x="31" y="180" width="17" height="66" rx="8" fill={color} /><circle cx="39" cy="248" r="9" fill={skin} /></g>}
            <rect x="-10" y="162" width="20" height="18" fill={skin} />
            <g className="head">
              <circle cy="136" r="40" fill={skin} />
              <Hair a={a} />
              <g className="eyes"><circle cx="-14" cy="140" r="4.2" fill="#222" /><circle cx="14" cy="140" r="4.2" fill="#222" /></g>
              <circle cx="-24" cy="152" r="6" fill="#e8795c" opacity=".3" /><circle cx="24" cy="152" r="6" fill="#e8795c" opacity=".3" />
              {speaking ? <ellipse className="talk" cy="156" rx="7" ry="6" fill="#7b2d17" />
                : mood === 'happy' ? <path d="M-12 152q12 12 24 0" fill="none" stroke="#7b3a2a" strokeWidth="3.2" strokeLinecap="round" />
                : mood === 'sad' ? <path d="M-12 160q12-11 24 0" fill="none" stroke="#7b3a2a" strokeWidth="3.2" strokeLinecap="round" />
                : <ellipse cy="158" rx="7" ry="8.500" fill="#7b2d17" />}
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

function Thing({ p, x, y }: { p: Prop; x: number; y?: number }) {
  const at = (dy: number, c: ReactNode) => <g transform={`translate(${x} ${y ?? dy})`}>{c}</g>
  switch (p) {
    case 'cup': return at(208, <g><rect width="26" height="22" rx="4" fill="#fff" stroke="#b08a5f" strokeWidth="2" /><path d="M26 5q10 6 0 12" fill="none" stroke="#b08a5f" strokeWidth="3" /></g>)
    case 'phone': return at(214, <g className="bob"><rect width="20" height="30" rx="4" fill="#1c2b29" /><rect x="3" y="4" width="14" height="21" rx="1" fill="#7fd8b4" /></g>)
    case 'suitcase': return at(232, <g><rect width="56" height="62" rx="7" fill="#222b2e" /><path d="M14 0v62M42 0v62" stroke="#3a474c" strokeWidth="3" /><rect x="18" y="-11" width="20" height="12" rx="4" fill="none" stroke="#222b2e" strokeWidth="4" /></g>)
    case 'umbrella': return at(80, <g><path d="M-55 0a55 42 0 0 1 110 0z" fill="#d94e28" /><rect x="-2" width="4" height="96" fill="#333" /></g>)
    case 'bag': return at(250, <g><rect width="40" height="36" rx="6" fill="#a86a3a" /><path d="M10 0q10-16 20 0" fill="none" stroke="#7b4a26" strokeWidth="4" /></g>)
    case 'laptop': return at(196, <g><rect width="62" height="36" rx="3" fill="#39484e" /><rect x="4" y="4" width="54" height="28" fill="#9fd8f0" /><rect x="-7" y="35" width="76" height="6" rx="2" fill="#6f7f85" /></g>)
    case 'dog': return at(248, <g className="wag"><rect width="64" height="30" rx="14" fill="#a86a3a" /><circle cx="66" cy="4" r="17" fill="#a86a3a" /><path d="M58-8l-6-14 14 6zM74-10l8-12 2 16z" fill="#7b4a26" /><rect x="6" y="26" width="9" height="20" rx="3" fill="#7b4a26" /><rect x="46" y="26" width="9" height="20" rx="3" fill="#7b4a26" /><circle cx="72" cy="1" r="2.600" fill="#222" /><path d="M0 8q-14-8-16-20" stroke="#a86a3a" strokeWidth="7" fill="none" strokeLinecap="round" /></g>)
    case 'ball': return at(280, <g className="bounce"><circle r="14" fill="#d94e28" /><path d="M-13-3q13 6 26 0" stroke="#fff" strokeWidth="3" fill="none" /></g>)
    case 'keys': return at(220, <g fill="none" stroke="#c48e15" strokeWidth="4"><circle r="8" /><path d="M8 0h18v7" /></g>)
    case 'cake': return at(186, <g><rect width="70" height="44" rx="6" fill="#f7d7e2" /><rect y="10" width="70" height="8" fill="#d94e28" /><rect x="32" y="-16" width="6" height="17" fill="#2f79b7" /><circle className="flame" cx="35" cy="-21" r="5" fill="#f2b632" /></g>)
    case 'taxi': return at(226, <g className="rumble"><rect y="22" width="176" height="48" rx="14" fill="#f2b632" /><path d="M34 24l22-26h64l22 26z" fill="#f2b632" /><path d="M48 22l14-18h20v18zM92 22V4h22l14 18z" fill="#cfe4f1" /><circle cx="42" cy="70" r="15" fill="#222" /><circle cx="134" cy="70" r="15" fill="#222" /></g>)
    case 'rocket': return at(120, <g className="bob"><path d="M0-70q30 40 30 110h-60q0-70 30-110z" fill="#f4f1e6" /><circle cy="-10" r="13" fill="#6fb7e8" stroke="#2f79b7" strokeWidth="4" /><path d="M-30 40l-22 34 24-10zM30 40l22 34-24-10z" fill="#d94e28" /><path className="flame" d="M-14 42q14 50 28 0z" fill="#f2b632" /></g>)
    case 'treasure': return at(246, <g><rect width="78" height="46" rx="5" fill="#8a5a3b" /><path d="M0 14q39-34 78 0z" fill="#a06d49" /><rect x="33" y="10" width="12" height="16" fill="#f2b632" /><circle className="flame" cx="20" cy="-6" r="4" fill="#ffe28a" /><circle className="flame" cx="58" cy="-10" r="3" fill="#ffe28a" /></g>)
    case 'guitar': return at(200, <g transform="rotate(-24)"><ellipse rx="26" ry="20" fill="#c17a35" /><circle r="8" fill="#3a2414" /><rect x="22" y="-4" width="58" height="8" fill="#5b3620" /></g>)
    case 'pizza': return at(198, <g><path d="M0 0l60-14-30 56z" fill="#f2b632" /><circle cx="24" cy="6" r="5" fill="#d94e28" /><circle cx="38" cy="2" r="4" fill="#d94e28" /></g>)
    case 'book': return at(208, <g><path d="M0 0q18-8 32 0v26q-14-8-32 0zM32 0q14-8 32 0v26q-18-8-32 0z" fill="#fff" stroke="#2f79b7" strokeWidth="3" /></g>)
    case 'cart': return at(232, <g><path d="M0 0h14l10 42h52l8-30h-58" fill="none" stroke="#546e7a" strokeWidth="6" strokeLinejoin="round" /><circle cx="30" cy="56" r="7" fill="#37474f" /><circle cx="70" cy="56" r="7" fill="#37474f" /></g>)
    case 'skateboard': return at(286, <g><rect width="74" height="8" rx="4" fill="#d94e28" /><circle cx="14" cy="12" r="5" fill="#222" /><circle cx="60" cy="12" r="5" fill="#222" /></g>)
    case 'dino': return at(180, <g className="breathe"><path d="M0 110q-6-60 44-74 30-8 40-46 4-16 28-14 20 2 18 20t-22 16q-6 30-18 44 44 16 94 16-52 24-90 18l-4 26h-16l-2-28q-14 0-30-2l-2 24h-16z" fill="#58ad75" /><circle cx="116" cy="-16" r="3.500" fill="#222" /></g>)
  }
}

function Sky({ w }: { w: Weather }) {
  if (w === 'rain') return <g className="rain" stroke="#a9cfe8" strokeWidth="2.600" strokeLinecap="round" opacity=".8">{Array.from({ length: 46 }, (_, i) => <line key={i} x1={(i * 53) % 660} y1={((i * 37) % 300) - 340} x2={((i * 53) % 660) - 7} y2={((i * 37) % 300) - 320} style={{ animationDelay: `${-(i % 9) * 0.11}s` }} />)}</g>
  if (w === 'snow') return <g fill="#fff">{Array.from({ length: 40 }, (_, i) => <circle key={i} className="snow" cx={(i * 47) % 640} cy={-12} r={2 + (i % 3)} style={{ animationDelay: `${-(i % 10) * 0.7}s`, animationDuration: `${5 + (i % 4)}s` }} />)}</g>
  if (w === 'leaves') return <g>{Array.from({ length: 14 }, (_, i) => <ellipse key={i} className="leaf" cx={(i * 71) % 640} cy={-12} rx="7" ry="4" fill={['#e8a23c', '#d94e28', '#c9b03a'][i % 3]} style={{ animationDelay: `${-i * 0.6}s` }} />)}</g>
  if (w === 'confetti') return <g>{Array.from({ length: 40 }, (_, i) => <rect key={i} className="snow" x={(i * 37) % 640} y={-12} width="7" height="11" fill={['#d94e28', '#f2b632', '#2f79b7', '#2e8b67', '#b0587f'][i % 5]} style={{ animationDelay: `${-(i % 8) * 0.5}s`, animationDuration: `${3 + (i % 3)}s` }} />)}</g>
  return <g fill="#fff">{Array.from({ length: 50 }, (_, i) => <circle key={i} className="twinkle" cx={(i * 83) % 640} cy={(i * 41) % 240} r={0.8 + (i % 3) * 0.6} style={{ animationDelay: `${-(i % 7) * 0.5}s` }} />)}</g>
}

function Bubble({ a }: { a: Actor }) {
  const text = a.say ?? ''
  const w = Math.max(92, text.length * 8.400 + 28)
  const x = Math.min(630 - w, Math.max(10, a.x - w / 2))
  return (
    <g className="scene-bubble">
      <rect x={x} y="22" width={w} height="44" rx="16" fill="#fff" stroke="#1c2b29" strokeWidth="2" />
      <path d={`M${a.x - 8} 65l8 20 10-20`} fill="#fff" stroke="#1c2b29" strokeWidth="2" />
      <rect x={a.x - 8} y="62" width="19" height="5" fill="#fff" />
      <text x={x + w / 2} y="50" textAnchor="middle" fontSize="16" fontWeight="700" fill="#1c2b29">{text}</text>
    </g>
  )
}

export function SceneArt({ frame, still }: { frame: Frame; still?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const { place, actors, props = [], cam = 'in' } = frame
  const time = place === 'space' ? 'night' : frame.time ?? 'day'
  // Adentro no llueve: el clima solo se ve por afuera, salvo el papel picado.
  const wanted = frame.weather ?? (time === 'night' ? 'stars' : undefined)
  const weather = INDOOR(place) && wanted !== 'confetti' ? undefined : wanted
  const wall = WALL[place]
  const sky = wall ?? SKY[time]
  return (
    <svg className={`scene ${still ? 'still' : ''}`} viewBox="0 0 640 360" role="img" aria-label={frame.caption}>
      <defs>
        <linearGradient id={`s${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
        <radialGradient id={`v${uid}`} cx=".5" cy=".45" r=".75"><stop offset=".6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".32" /></radialGradient>
      </defs>
      <g className={`cam cam-${cam}`}>
        <rect x="-60" y="-40" width="760" height="440" fill={`url(#s${uid})`} />
        {!wall && time === 'day' && place !== 'space' && <circle className="sun" cx="560" cy="62" r="34" fill="#ffd25e" />}
        {!wall && time === 'dusk' && <circle cx="480" cy="206" r="50" fill="#ffc46b" opacity=".85" />}
        {!wall && time === 'night' && place !== 'space' && <circle cx="540" cy="64" r="28" fill="#f4f1e6" />}
        {!wall && place !== 'space' && <Clouds dark={time !== 'day'} />}
        <rect x="-60" y="292" width="760" height="110" fill={FLOOR[place]} />
        <rect x="-60" y="290" width="760" height="5" fill="#000" opacity=".1" />
        <Set place={place} time={time} />
        {props.filter((p) => p.p !== 'umbrella').map((p, i) => <Thing key={i} {...p} />)}
        {actors.map((a, i) => <Person key={i} a={a} speaking={!still && !!a.say} />)}
        {props.filter((p) => p.p === 'umbrella').map((p, i) => <Thing key={i} {...p} />)}
        {time !== 'day' && <rect x="-60" y="-40" width="760" height="440" fill={time === 'night' ? '#0a1238' : '#5a2a60'} opacity={wall ? 0.28 : time === 'night' ? 0.22 : 0.14} />}
      </g>
      {weather && <Sky w={weather} />}
      <rect width="640" height="360" fill={`url(#v${uid})`} />
      {actors.filter((a) => a.say).map((a, i) => <Bubble key={i} a={a} />)}
    </svg>
  )
}
