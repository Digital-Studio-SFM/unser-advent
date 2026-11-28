import { SleighPass } from './SleighPass'

const GROUND = 400

const FIR =
  'M50 0 L66 34 L54 34 L80 68 L64 68 L96 106 L74 106 L114 150 L58 150 L58 174 L42 174 L42 150 L-8 150 L26 106 L10 106 L36 68 L20 68 L34 34 L22 34 Z'

function Fir({ x, s, delay }: { x: number; s: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${GROUND - 172 * s}) scale(${s})`}>
      <g className="night__tree" style={{ animationDelay: delay }}>
        <path d={FIR} />
      </g>
    </g>
  )
}

function Lamp(props: {
  x: number
  y: number
  w: number
  h: number
  duration: string
  delay: string
}) {
  return (
    <rect
      className="night__lamp"
      x={props.x}
      y={props.y}
      width={props.w}
      height={props.h}
      style={{ animationDuration: props.duration, animationDelay: props.delay }}
    />
  )
}

function Smoke({ x, y }: { x: number; y: number }) {
  return (
    <g className="night__smoke" transform={`translate(${x} ${y})`}>
      <circle r="4" style={{ animationDelay: '0s' }} />
      <circle r="6.5" style={{ animationDelay: '-3.4s' }} />
    </g>
  )
}

function Cottage({ delay }: { delay: string }) {
  return (
    <g>
      <Lamp x={26} y={86} w={16} h={18} duration="12s" delay={delay} />
      <Lamp x={56} y={86} w={16} h={18} duration="17s" delay={`calc(${delay} - 6s)`} />
      <Lamp x={108} y={86} w={16} h={18} duration="14s" delay={`calc(${delay} - 9s)`} />
      <Lamp x={64} y={122} w={18} h={36} duration="19s" delay={`calc(${delay} - 3s)`} />
      <path className="night__snow" d="M6 70 L78 8 L150 70 L142 76 L78 18 L14 76 Z" />
      <g className="night__ink">
        <path
          fillRule="evenodd"
          d="M10 74 L78 12 L146 74 L146 168 L10 168 Z M26 86 h16 v18 h-16 Z M56 86 h16 v18 h-16 Z M108 86 h16 v18 h-16 Z M64 122 h18 v46 h-18 Z"
        />
        <path d="M112 38 h18 v30 h-18 Z" />
      </g>
      <Smoke x={121} y={34} />
    </g>
  )
}

function Gable({ delay }: { delay: string }) {
  return (
    <g>
      <Lamp x={18} y={70} w={13} h={15} duration="11s" delay={delay} />
      <Lamp x={46} y={70} w={13} h={15} duration="15s" delay={`calc(${delay} - 4s)`} />
      <Lamp x={18} y={98} w={13} h={15} duration="13s" delay={`calc(${delay} - 7s)`} />
      <Lamp x={46} y={98} w={13} h={15} duration="18s" delay={`calc(${delay} - 2s)`} />
      <path className="night__snow" d="M4 56 L48 6 L92 56 L84 62 L48 16 L12 62 Z" />
      <g className="night__ink">
        <path
          fillRule="evenodd"
          d="M8 60 L48 10 L88 60 L88 156 L8 156 Z M18 70 h13 v15 h-13 Z M46 70 h13 v15 h-13 Z M18 98 h13 v15 h-13 Z M46 98 h13 v15 h-13 Z"
        />
        <path d="M62 24 h14 v26 h-14 Z" />
      </g>
      <Smoke x={69} y={20} />
    </g>
  )
}

function Church({ delay }: { delay: string }) {
  return (
    <g>
      <Lamp x={22} y={108} w={14} h={16} duration="16s" delay={delay} />
      <Lamp x={128} y={108} w={14} h={16} duration="12s" delay={`calc(${delay} - 5s)`} />
      <Lamp x={78} y={128} w={16} h={34} duration="20s" delay={`calc(${delay} - 2s)`} />
      <circle
        className="night__lamp"
        cx="86"
        cy="78"
        r="7"
        style={{ animationDuration: '9s', animationDelay: `calc(${delay} - 4s)` }}
      />
      <path className="night__snow" d="M4 92 L86 32 L168 92 L158 98 L86 44 L14 98 Z" />
      <path className="night__snow" d="M74 40 L86 4 L98 40 L92 42 L86 14 L80 42 Z" />
      <g className="night__ink">
        <path
          fillRule="evenodd"
          d="M8 98 L86 36 L164 98 L164 188 L8 188 Z M22 108 h14 v16 h-14 Z M128 108 h14 v16 h-14 Z M78 128 h16 v60 h-16 Z M86 78 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0"
        />
        <path d="M74 48 L74 8 L86 -22 L98 8 L98 48 Z" />
        <path d="M82 -34 h8 v14 h14 v8 h-14 v14 h-8 v-14 h-14 v-8 h14 Z" />
        <path d="M138 70 h16 v24 h-16 Z" />
      </g>
      <Smoke x={146} y={66} />
    </g>
  )
}

const VILLAGE: Array<
  | { kind: 'fir'; x: number; s: number; delay: string; front?: boolean }
  | { kind: 'cottage' | 'gable' | 'church'; x: number; delay: string }
> = [
  { kind: 'fir', x: -20, s: 1.15, delay: '0s' },
  { kind: 'cottage', x: 30, delay: '0s' },
  { kind: 'fir', x: 145, s: 0.7, delay: '-1.4s', front: true },
  { kind: 'gable', x: 175, delay: '5s' },
  { kind: 'fir', x: 250, s: 1.05, delay: '-2.2s' },
  { kind: 'cottage', x: 320, delay: '11s' },
  { kind: 'church', x: 455, delay: '3s' },
  { kind: 'fir', x: 610, s: 1.28, delay: '-0.6s', front: true },
  { kind: 'gable', x: 700, delay: '8s' },
  { kind: 'fir', x: 775, s: 0.78, delay: '-3.1s' },
  { kind: 'cottage', x: 830, delay: '14s' },
  { kind: 'fir', x: 960, s: 1.18, delay: '-1.8s', front: true },
  { kind: 'gable', x: 1055, delay: '2s' },
  { kind: 'cottage', x: 1145, delay: '9s' },
  { kind: 'fir', x: 1275, s: 0.85, delay: '-2.7s' },
  { kind: 'fir', x: 1360, s: 1.22, delay: '-0.4s', front: true },
  { kind: 'gable', x: 1455, delay: '6s' },
]

export function NightScene() {
  return (
    <div className="night" aria-hidden="true">
      <div className="night__glow" />
      <div className="night__moon">
        <span className="night__moon-halo" />
        <span className="night__moon-disc" />
      </div>

      <SleighPass />
    </div>
  )
}

export function NightLand() {
  const back = VILLAGE.filter((item) => item.kind === 'fir' && !item.front)
  const houses = VILLAGE.filter((item) => item.kind !== 'fir')
  const front = VILLAGE.filter((item) => item.kind === 'fir' && item.front)

  return (
    <svg className="night__land" viewBox="0 40 1600 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 300 C 180 250, 340 340, 520 286 C 700 232, 860 350, 1060 280 C 1240 220, 1420 330, 1600 270 L1600 420 L0 420 Z" className="night__ground" />

      {back.map((tree) =>
        tree.kind === 'fir' ? <Fir key={tree.x} x={tree.x} s={tree.s} delay={tree.delay} /> : null,
      )}
      {houses.map((house) => {
        const y = house.kind === 'church' ? GROUND - 188 : house.kind === 'gable' ? GROUND - 156 : GROUND - 168
        const body =
          house.kind === 'church' ? (
            <Church delay={house.delay} />
          ) : house.kind === 'gable' ? (
            <Gable delay={house.delay} />
          ) : (
            <Cottage delay={house.delay} />
          )
        return (
          <g key={house.x} transform={`translate(${house.x} ${y})`}>
            {body}
          </g>
        )
      })}
      {front.map((tree) =>
        tree.kind === 'fir' ? <Fir key={tree.x} x={tree.x} s={tree.s} delay={tree.delay} /> : null,
      )}

      <path
        className="night__snowbank"
        d="M0 404 C 90 388, 180 400, 280 390 C 400 378, 500 402, 620 388 C 760 372, 880 404, 1020 388 C 1160 372, 1280 402, 1420 388 C 1500 380, 1560 398, 1600 392 L1600 420 L0 420 Z"
      />
    </svg>
  )
}
