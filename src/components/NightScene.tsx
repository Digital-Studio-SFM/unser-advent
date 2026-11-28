const TREES = [
  { x: 8, s: 0.85, delay: '0s', back: true },
  { x: 150, s: 1.15, delay: '-2s', back: false },
  { x: 290, s: 0.7, delay: '-1s', back: true },
  { x: 430, s: 1.05, delay: '-3.2s', back: false },
  { x: 560, s: 0.78, delay: '-0.6s', back: true },
  { x: 690, s: 1.2, delay: '-2.6s', back: false },
  { x: 840, s: 0.72, delay: '-1.5s', back: true },
  { x: 980, s: 1.08, delay: '-3.8s', back: false },
]

const HOUSES = [
  { x: 70, kind: 'hof' as const, delay: '0s' },
  { x: 340, kind: 'kapelle' as const, delay: '7s' },
  { x: 620, kind: 'hof' as const, delay: '13s' },
  { x: 900, kind: 'hof' as const, delay: '4s' },
]

function Fir({ x, s, delay }: { x: number; s: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${312 - 108 * s}) scale(${s})`}>
      <g className="night__tree" style={{ animationDelay: delay }}>
        <path d="M50 2 L62 26 L46 22 L74 46 L52 40 L86 68 L56 60 L96 96 L58 96 L58 112 L42 112 L42 96 L4 96 L44 60 L14 68 L48 40 L26 46 L54 22 L38 26 Z" />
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

function Hof({ x, delay }: { x: number; delay: string }) {
  return (
    <g transform={`translate(${x} 188)`}>
      <Lamp x={30} y={74} w={14} h={16} duration="11s" delay={delay} />
      <Lamp x={76} y={74} w={14} h={16} duration="17s" delay={`calc(${delay} - 6s)`} />
      <Lamp x={54} y={98} w={12} h={20} duration="13s" delay={`calc(${delay} - 3s)`} />
      <g className="night__ink">
        <path
          fillRule="evenodd"
          d="M4 88 L16 88 L16 66 L0 66 L60 6 L120 66 L104 66 L104 88 L116 88 L116 126 L4 126 Z M30 74 h14 v16 h-14 Z M76 74 h14 v16 h-14 Z M54 98 h12 v20 h-12 Z"
        />
        <path d="M78 34 L78 14 L92 14 L92 42 Z" />
      </g>
      <Smoke x={85} y={12} />
    </g>
  )
}

function Kapelle({ x, delay }: { x: number; delay: string }) {
  return (
    <g transform={`translate(${x} 168)`}>
      <Lamp x={46} y={78} w={12} h={18} duration="19s" delay={delay} />
      <circle
        className="night__lamp"
        cx="52"
        cy="58"
        r="6"
        style={{ animationDuration: '9s', animationDelay: `calc(${delay} - 4s)` }}
      />
      <g className="night__ink">
        <path
          fillRule="evenodd"
          d="M14 146 L14 96 L4 96 L52 28 L100 96 L90 96 L90 146 Z M46 108 h12 v28 h-12 Z M52 58 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0"
        />
        <path d="M44 96 L44 46 L52 12 L60 46 L60 96 Z" />
        <path d="M49 4 h6 v10 h10 v6 h-10 v10 h-6 v-10 h-10 v-6 h10 Z" />
        <path d="M74 78 L74 58 L86 58 L86 86 Z" />
      </g>
      <Smoke x={80} y={56} />
    </g>
  )
}

function Deer() {
  return (
    <g className="night__cut">
      <path d="M10 54 L4 46 L16 50 C24 40 42 38 58 46 L64 34 C70 26 80 28 84 36 C94 30 108 36 104 48 C100 54 90 54 84 52 L76 60 L70 88 L60 88 L64 64 L54 66 L50 88 L40 88 L44 66 L34 64 L30 88 L20 88 L26 62 C14 62 8 58 10 54 Z" />
      <path d="M78 36 L74 16 L68 22 L62 6 L70 18 L74 14 L78 30 L86 12 L92 4 L88 18 L98 12 L90 24 L82 34 Z" />
    </g>
  )
}

function SleighArt() {
  return (
    <>
      <path className="night__cut-line" d="M24 98 C78 116 148 112 184 90" />
      <path className="night__cut-line" d="M176 94 C192 86 196 70 184 60" />
      <path className="night__cut-line night__cut-line--thin" d="M52 98 L56 76 M156 92 L152 72" />
      <path className="night__cut" d="M34 78 C24 68 28 54 46 56 L158 62 C172 64 176 74 164 80 L40 82 Z" />
      <path className="night__cut" d="M86 62 C80 50 94 42 106 48 L86 26 L76 34 L100 52 C110 56 108 70 96 70 L82 68 C76 66 80 62 86 62 Z" />
      <path className="night__cut-line night__cut-line--thin" d="M170 68 C210 58 230 56 250 64" />
      <g transform="translate(230 18)">
        <Deer />
      </g>
      <g transform="translate(340 16)">
        <Deer />
      </g>
      <g transform="translate(448 18)">
        <Deer />
      </g>
    </>
  )
}

export function NightScene() {
  return (
    <div className="night" aria-hidden="true">
      <div className="night__glow" />
      <div className="night__moon">
        <span className="night__moon-halo" />
        <span className="night__moon-disc" />
      </div>

      <div className="night__flight">
        <svg viewBox="0 0 560 120" className="night__sleigh">
          <g className="night__rim">
            <SleighArt />
          </g>
          <g className="night__body">
            <SleighArt />
          </g>
        </svg>
      </div>
    </div>
  )
}

export function NightLand() {
  const back = TREES.filter((tree) => tree.back)
  const front = TREES.filter((tree) => !tree.back)

  return (
    <svg className="night__land" viewBox="0 90 1120 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <path
        d="M0 250 C 140 210, 260 280, 420 236 C 560 198, 700 286, 860 230 C 980 196, 1060 250, 1120 220 L1120 340 L0 340 Z"
        className="night__ground"
      />
      <path
        className="night__ground-line"
        d="M0 250 C 140 210, 260 280, 420 236 C 560 198, 700 286, 860 230 C 980 196, 1060 250, 1120 220"
      />

      {back.map((tree) => (
        <Fir key={tree.x} x={tree.x} s={tree.s} delay={tree.delay} />
      ))}
      {HOUSES.map((house) =>
        house.kind === 'kapelle' ? (
          <Kapelle key={house.x} x={house.x} delay={house.delay} />
        ) : (
          <Hof key={house.x} x={house.x} delay={house.delay} />
        ),
      )}
      {front.map((tree) => (
        <Fir key={tree.x} x={tree.x} s={tree.s} delay={tree.delay} />
      ))}
    </svg>
  )
}
