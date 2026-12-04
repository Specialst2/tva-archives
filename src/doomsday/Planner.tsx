import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight, CalendarDays, Clapperboard, Clock3, Timer } from 'lucide-react'
import { formatRuntime } from '../companion/planning'
import { buildDoomsdaySchedule, requiredDailyMinutes, screeningWindow, summarizePath, viewingCapacity } from './planning'
import { parseScreeningTime, screeningDetails, screeningPresets } from './preferences'
import { pathIds, pathNames } from './types'
import type { DoomsdayPreferences, PathId, Production, Screening, ViewingEntry } from './types'

const dayLabel = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', weekday: 'short' })

type Schedule = NonNullable<ReturnType<typeof buildDoomsdaySchedule>>

function DailySchedule({ days }: { days: Schedule }) {
  const [visibleDays, setVisibleDays] = useState(7)
  return (
    <section className="dd-schedule" aria-labelledby="dd-schedule-title">
      <header>
        <h3 id="dd-schedule-title">Daily schedule</h3>
        <p>Long titles can continue the next day. The timeline shows where to resume.</p>
      </header>
      <ol className="dd-schedule-days">
        {days.slice(0, visibleDays).map(({ date, minutes, sessions }) => (
          <li key={+date}>
            <strong>{dayLabel.format(date)}</strong>
            <ul>
              {sessions.map(({ production, startMinute, endMinute }) => (
                <li key={production.id}>
                  <span>{production.title}</span>
                  <small>{startMinute === 0 && endMinute === production.runtimeMinutes
                    ? 'Full title' : `${formatRuntime(startMinute)} to ${formatRuntime(endMinute)}`}</small>
                </li>
              ))}
            </ul>
            <span className="dd-schedule-runtime">{formatRuntime(minutes)}</span>
          </li>
        ))}
      </ol>
      {days.length > visibleDays && (
        <button className="dd-text-button" type="button" onClick={() => setVisibleDays(visibleDays + 7)}>
          Show {Math.min(7, days.length - visibleDays)} more days <ArrowDown size={16} aria-hidden="true" />
        </button>
      )}
    </section>
  )
}

interface PlannerProps {
  preferences: DoomsdayPreferences
  target: Date
  paths: Record<PathId, Production[]>
  entryFor: (production: Production) => ViewingEntry
  onChange: (updates: Partial<Pick<DoomsdayPreferences, 'screening' | 'dailyMinutes' | 'path'>>) => void
}

export default function Planner({ preferences, target, paths, entryFor, onChange }: PlannerProps) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const updateNow = () => {
      const current = new Date()
      setNow((previous) => Math.floor(+current / 60_000) !== Math.floor(+previous / 60_000)
        || (previous < target && current >= target) ? current : previous)
    }
    const timer = window.setInterval(updateNow, 1000)
    window.addEventListener('focus', updateNow)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', updateNow)
    }
  }, [target])

  const { path, screening, dailyMinutes } = preferences
  const screeningInfo = screeningDetails(screening)
  const summaries = pathIds.map((id) => ({ id, ...summarizePath(paths[id], entryFor) }))
  const progress = summaries.find(({ id }) => id === path)!
  const { remaining, remainingMinutes, remainingMovies, remainingCount, unknownRuntimeCount, estimatedRuntimeCount } = progress
  const timeWindow = screeningWindow(now, target, Math.max(...summaries.map((summary) => summary.remainingMinutes)))
  const dailyTarget = unknownRuntimeCount ? null : requiredDailyMinutes(timeWindow, remainingMinutes)
  const capacity = viewingCapacity(timeWindow, dailyMinutes)
  const schedule = buildDoomsdaySchedule(remaining, timeWindow, dailyMinutes)
  const alternatives = summaries.filter(({ id, unknownRuntimeCount: unknown, remainingMinutes: minutes }) =>
    id !== path && unknown === 0 && (unknownRuntimeCount > 0 || minutes < remainingMinutes))
    .sort((first, second) => first.remainingMinutes - second.remainingMinutes)
  const alternative = alternatives.find((item) => item.remainingCount > 0 && item.remainingMinutes <= capacity) ?? alternatives[0]
  const next = remaining[0]

  function selectScreening(mode: Screening['mode']) {
    setNow(new Date())
    onChange({ screening: mode === 'personal' ? { mode, date: screeningInfo.date, time: screeningInfo.time } : { mode } })
  }

  return (
    <section className="dd-planner" id="planner" tabIndex={-1} aria-labelledby="dd-planner-title">
      <header className="dd-planner-heading">
        <div><p className="dd-kicker">Before your screening</p><h2 id="dd-planner-title">Viewing planner</h2></div>
        <p>Set a deadline and see how much of {pathNames[path]} you can watch.</p>
      </header>
      <div className="dd-planner-body">
        <div className="dd-planner-settings">
          <label>Viewing path
            <select value={path} onChange={(event) => onChange({ path: event.currentTarget.value as PathId })}>
              {pathIds.map((id) => <option key={id} value={id}>{pathNames[id]}</option>)}
            </select>
          </label>
          <label>Screening date
            <select value={screening.mode} onChange={(event) => selectScreening(event.target.value as Screening['mode'])}>
              <option value="default">{screeningPresets.default.name} (default)</option>
              <option value="us">{screeningPresets.us.name} (U.S.)</option>
              <option value="uk">{screeningPresets.uk.name} (U.K.)</option>
              <option value="personal">Personal screening</option>
            </select>
          </label>
          {screening.mode === 'personal' && (
            <label>Personal date and time
              <input type="datetime-local" value={`${screening.date}T${screening.time}`} onChange={(event) => {
                const [date, time] = event.target.value.split('T')
                if (parseScreeningTime(date, time)) {
                  setNow(new Date())
                  onChange({ screening: { mode: 'personal', date, time } })
                }
              }} />
            </label>
          )}
          <label>Daily viewing availability (minutes)
            <input type="number" min="0" max="1440" step="1" placeholder="0" value={dailyMinutes || ''} onChange={(event) => {
              const minutes = event.target.valueAsNumber
              onChange({ dailyMinutes: Number.isFinite(minutes) ? Math.min(1440, Math.max(0, Math.floor(minutes))) : 0 })
            }} />
          </label>
          <p>The countdown and plan use your device’s time zone. Date presets count down to midnight at the start of the date.</p>
          {'source' in screeningInfo && <a className="dd-text-button" href={screeningInfo.source}>Official release date <ArrowUpRight size={14} aria-hidden="true" /></a>}
        </div>
        <div className="dd-planner-results">
          <dl className="dd-metrics">
            <div><dt><CalendarDays size={16} aria-hidden="true" /> Calendar days remaining</dt><dd>{timeWindow.daysRemaining}</dd></div>
            <div><dt><Clapperboard size={16} aria-hidden="true" /> Movies remaining</dt><dd>{remainingMovies}
              {remainingCount > remainingMovies && <small>+ {remainingCount - remainingMovies} series</small>}</dd></div>
            <div><dt><Clock3 size={16} aria-hidden="true" /> Viewing time left</dt><dd>{(estimatedRuntimeCount > 0 || unknownRuntimeCount > 0) && '≈'}{formatRuntime(remainingMinutes)}</dd></div>
            <div><dt><Timer size={16} aria-hidden="true" /> Required per day</dt><dd>{dailyTarget === null ? '—' : formatRuntime(dailyTarget)}</dd></div>
          </dl>
          {next && <div className="dd-next"><p className="dd-kicker">Next recommended title</p><strong>{next.title}</strong><p>{next.whyItMatters}</p></div>}
          {!remainingCount && <p className="dd-planner-outcome" role="status">You’re ready for your screening. Your selected path has no titles left to watch.</p>}
          {remainingCount > 0 && schedule !== null && <p className="dd-planner-outcome" role="status">This path fits in {schedule.length} viewing {schedule.length === 1 ? 'day' : 'days'} at your daily availability.</p>}
          {remainingCount > 0 && schedule === null && (
            <div className="dd-planner-outcome" data-state="unavailable" role="status">
              <p>{target <= now ? 'Your screening time has passed. Choose a later screening date.' : unknownRuntimeCount
                ? 'At least one runtime is unavailable, so this path cannot be scheduled accurately.'
                : 'This path needs more time than you have before your screening.'}</p>
              {target > now && (alternative ? <p>
                {pathNames[alternative.id]} is shorter with {formatRuntime(alternative.remainingMinutes)} left to watch.
                {alternative.remainingMinutes > capacity && ' It still needs more time at your current availability.'}
              </p> : <p>Choose a later screening or increase your daily viewing availability.</p>)}
              {target > now && alternative && <button className="dd-text-button" type="button" onClick={() => onChange({ path: alternative.id })}>Switch to {pathNames[alternative.id]} <ArrowUpRight size={15} aria-hidden="true" /></button>}
            </div>
          )}
        </div>
      </div>
      {schedule && schedule.length > 0 && <DailySchedule key={`${path}-${+target}-${dailyMinutes}`} days={schedule} />}
    </section>
  )
}
