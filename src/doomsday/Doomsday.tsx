import { useMemo } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { routes } from '../routes'
import Cinematic from './Cinematic'
import Planner from './Planner'
import Watchlists, { ProfileControls } from './Watchlists'
import { doomsdayPaths, officialSource } from './catalog'
import { parseScreeningTime, screeningDetails } from './preferences'
import { useDoomsdayProfile } from './profile'
import './doomsday.css'

export default function Doomsday({ reducedMotion }: { reducedMotion: boolean }) {
  const { preferences, entryFor, updateEntry, updatePreferences, ...profileControls } = useDoomsdayProfile()
  const { date, time, label } = screeningDetails(preferences.screening)
  const target = useMemo(() => parseScreeningTime(date, time)!, [date, time])

  return (
    <div className="doomsday" data-reduced-motion={reducedMotion}>
      <Cinematic target={target} screeningLabel={label} reducedMotion={reducedMotion} />
      <div className="doomsday-workspace">
        <Watchlists path={preferences.path} onPathChange={(path) => updatePreferences({ path })}
          paths={doomsdayPaths} entryFor={entryFor} updateEntry={updateEntry} officialSource={officialSource} />
        <Planner preferences={preferences} target={target} paths={doomsdayPaths} entryFor={entryFor} onChange={updatePreferences} />
        <ProfileControls path={preferences.path} paths={doomsdayPaths} entryFor={entryFor} {...profileControls} />
      </div>
      <footer className="dd-footer">
        <div>
          <Link to={routes.home}>TVA Archives <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <p>Unofficial fan project. Marvel characters, films, and related marks belong to their respective owners. Independent of Marvel and Disney.</p>
        </div>
      </footer>
    </div>
  )
}
