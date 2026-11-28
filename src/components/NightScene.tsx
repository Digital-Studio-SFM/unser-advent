import { SleighPass } from './SleighPass'
import { VillagePass } from './VillagePass'

const STARS = Array.from({ length: 56 }, (_, i) => {
  const n = (i * 47 + 13) % 97
  return {
    id: i,
    left: `${(i * 17 + n) % 100}%`,
    top: `${(i * 13 + n * 3) % 78}%`,
    size: i % 9 === 0 ? 2.6 : i % 4 === 0 ? 1.8 : 1.15,
    delay: `${(i % 11) * 0.37}s`,
    duration: `${2.6 + (i % 6) * 0.55}s`,
  }
})

export function NightScene() {
  return (
    <div className="night" aria-hidden="true">
      <div className="night__stars">
        {STARS.map((star) => (
          <span
            key={star.id}
            className="night__star"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>
      <div className="night__clouds">
        <span className="night__cloud night__cloud--a" />
        <span className="night__cloud night__cloud--b" />
        <span className="night__cloud night__cloud--c" />
      </div>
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
  return <VillagePass />
}
