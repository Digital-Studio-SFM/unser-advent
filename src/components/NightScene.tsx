import { SleighPass } from './SleighPass'

const GROUND = 400
const BASE = 220

const FIR =
  'M54 2 L63 18 L50 24 L72 40 L52 46 L82 64 L52 70 L94 92 L52 98 L106 122 L54 128 L118 156 L60 156 L60 176 L44 176 L44 156 L-6 156 L16 128 L10 122 L24 98 L16 92 L30 70 L22 64 L32 46 L24 40 L36 24 L34 18 Z'

function Fir({ x, y, s, delay }: { x: number; y: number; s: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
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
      rx={1}
      style={{ animationDuration: props.duration, animationDelay: props.delay }}
    />
  )
}

function Smoke({ x, y }: { x: number; y: number }) {
  return (
    <g className="night__smoke" transform={`translate(${x} ${y})`}>
      <circle r="3.5" style={{ animationDelay: '0s' }} />
      <circle r="5.5" style={{ animationDelay: '-3.2s' }} />
    </g>
  )
}

function Cluster({ delay }: { delay: string }) {
  const later = (seconds: number) => `calc(${delay} - ${seconds}s)`
  return (
    <g>
      <Fir x={-8} y={BASE - 176 * 1.12} s={1.12} delay={delay} />
      <Fir x={168} y={BASE - 176 * 0.62} s={0.62} delay={later(1.6)} />
      <Fir x={268} y={BASE - 176 * 0.84} s={0.84} delay={later(2.4)} />

      <Lamp x={58} y={150} w={7} h={16} duration="13s" delay={delay} />
      <Lamp x={78} y={150} w={7} h={16} duration="17s" delay={later(5)} />
      <Lamp x={92} y={186} w={12} h={34} duration="19s" delay={later(2)} />
      <Lamp x={186} y={158} w={7} h={15} duration="12s" delay={later(4)} />
      <Lamp x={286} y={158} w={7} h={15} duration="16s" delay={later(8)} />
      <Lamp x={228} y={184} w={14} h={36} duration="21s" delay={later(3)} />
      <circle className="night__lamp" cx="236" cy="108" r="5.5" style={{ animationDuration: '9s', animationDelay: later(6) }} />
      <Lamp x={348} y={146} w={7} h={16} duration="14s" delay={later(1)} />
      <Lamp x={368} y={146} w={7} h={16} duration="11s" delay={later(7)} />
      <Lamp x={430} y={146} w={7} h={16} duration="15s" delay={later(4)} />
      <Lamp x={450} y={146} w={7} h={16} duration="18s" delay={later(9)} />
      <Lamp x={392} y={184} w={14} h={36} duration="20s" delay={later(2)} />
      <Lamp x={520} y={156} w={7} h={14} duration="13s" delay={later(6)} />
      <Lamp x={542} y={156} w={7} h={14} duration="16s" delay={later(3)} />
      <Lamp x={586} y={156} w={7} h={14} duration="12s" delay={later(8)} />
      <Lamp x={548} y={188} w={12} h={32} duration="18s" delay={later(1)} />
      <Lamp x={650} y={162} w={7} h={14} duration="15s" delay={later(5)} />
      <Lamp x={674} y={162} w={7} h={14} duration="11s" delay={later(9)} />
      <Lamp x={720} y={162} w={7} h={14} duration="17s" delay={later(2)} />
      <Lamp x={688} y={190} w={12} h={30} duration="19s" delay={later(7)} />

      <g className="night__ink">
        <path
          fillRule="evenodd"
          d="M28 136 L96 58 L168 132 L168 220 L28 220 Z
             M58 150 h7 v16 h-7 Z M78 150 h7 v16 h-7 Z M92 186 h12 v34 h-12 Z"
        />
        <path d="M124 92 h14 v28 h-14 Z" />
        <path
          fillRule="evenodd"
          d="M132 146 L236 64 L332 142 L332 220 L132 220 Z
             M186 158 h7 v15 h-7 Z M286 158 h7 v15 h-7 Z
             M228 184 h14 v36 h-14 Z
             M236 108 m-5.5 0 a5.5 5.5 0 1 0 11 0 a5.5 5.5 0 1 0 -11 0"
        />
        <path d="M220 64 L220 14 L236 -16 L252 14 L252 64 Z" />
        <path d="M230 -28 h12 v16 h14 v9 h-14 v14 h-12 v-14 h-14 v-9 h14 Z" />
        <path d="M292 96 h14 v26 h-14 Z" />
        <path
          fillRule="evenodd"
          d="M286 132 L392 42 L512 128 L512 220 L286 220 Z
             M348 146 h7 v16 h-7 Z M368 146 h7 v16 h-7 Z
             M430 146 h7 v16 h-7 Z M450 146 h7 v16 h-7 Z
             M392 184 h14 v36 h-14 Z"
        />
        <path d="M352 96 L372 72 L392 96 Z" />
        <path d="M448 78 h16 v34 h-16 Z" />
        <path
          fillRule="evenodd"
          d="M470 140 L548 74 L640 136 L640 220 L470 220 Z
             M520 156 h7 v14 h-7 Z M542 156 h7 v14 h-7 Z M586 156 h7 v14 h-7 Z
             M548 188 h12 v32 h-12 Z"
        />
        <path d="M590 98 h14 v30 h-14 Z" />
        <path
          fillRule="evenodd"
          d="M600 150 L692 86 L778 148 L778 220 L600 220 Z
             M650 162 h7 v14 h-7 Z M674 162 h7 v14 h-7 Z M720 162 h7 v14 h-7 Z
             M688 190 h12 v30 h-12 Z"
        />
      </g>

      <path className="night__snow" d="M112 78 L158 122 L146 132 L100 88 Z" />
      <path className="night__snow" d="M168 108 L214 78 L228 90 L184 124 Z" />
      <path className="night__snow" d="M260 92 L318 136 L304 148 L246 104 Z" />
      <path className="night__snow" d="M424 72 L496 124 L482 136 L410 84 Z" />
      <path className="night__snow" d="M568 98 L622 132 L608 144 L554 110 Z" />
      <path className="night__snow" d="M712 112 L760 146 L746 156 L698 122 Z" />

      <Smoke x={131} y={88} />
      <Smoke x={299} y={92} />
      <Smoke x={456} y={74} />
      <Smoke x={597} y={94} />

      <Fir x={488} y={BASE - 176 * 1.2} s={1.2} delay={later(0.8)} />
      <Fir x={630} y={BASE - 176 * 1.02} s={1.02} delay={later(2.1)} />
      <Fir x={735} y={BASE - 176 * 0.7} s={0.7} delay={later(3.3)} />
    </g>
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
      <SleighPass />
    </div>
  )
}

export function NightLand() {
  return (
    <svg className="night__land" viewBox="0 30 1600 390" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path
        d="M0 280 C 200 230, 380 340, 560 270 C 760 200, 980 350, 1200 260 C 1380 210, 1500 320, 1600 250 L1600 420 L0 420 Z"
        className="night__ground"
      />
      <g transform={`translate(0 ${GROUND - BASE})`}>
        <Cluster delay="0s" />
      </g>
      <g transform={`translate(800 ${GROUND - BASE})`}>
        <Cluster delay="7s" />
      </g>
      <path
        className="night__snowbank"
        d="M0 388 C 40 360, 90 382, 140 352 C 190 328, 240 376, 300 348 C 360 322, 420 378, 490 346 C 560 318, 620 376, 700 344 C 780 316, 840 374, 920 342 C 1000 314, 1060 376, 1140 344 C 1220 316, 1280 378, 1360 346 C 1440 320, 1500 376, 1560 350 C 1580 342, 1590 370, 1600 358 L1600 420 L0 420 Z"
      />
    </svg>
  )
}
