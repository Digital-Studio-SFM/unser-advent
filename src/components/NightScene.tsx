import { SleighPass } from './SleighPass'
import { VillagePass } from './VillagePass'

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
  return <VillagePass />
}
