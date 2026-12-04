import { ArrowDown, ArrowUpRight, CalendarDays, Clock3, LockKeyhole, Star } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Emblem } from '../emblems/Emblem'
import { hrefFor, recordPath, routes } from '../routes'
import { catalog, characterById, destinationById, franchiseById, productionById } from './catalog'
import { multiversePath, watchPath } from './links'
import { buildViewingPlan, formatRuntime } from './planning'
import type { PlannedTitle, ViewingDay } from './planning'
import { useViewingProfile } from './profile'
import { viewingPaths } from './types'
import type { ViewingDestination, ViewingPath, ViewingPlan } from './types'
import './watch.css'

interface WatchCompanionProps {
  revealSpoilers: boolean
  onRevealSpoilers: () => void
}

const choices: Record<ViewingPath, { name: string; description: string }> = {
  essential: { name: 'Essential', description: 'Shortest route through the main stories.' },
  recommended: { name: 'Recommended', description: 'More context for the characters and crossovers.' },
  completionist: { name: 'Completionist', description: 'Every title on this destination’s reading list.' },
}

const dailyOptions = [30, 45, 60, 90, 120, 180, 240]
const releaseDateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })

function displayDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : releaseDateFormat.format(date)
}

function RouteGraphic() {
  return (
    <svg className="wc-route-graphic" viewBox="0 0 420 210" vectorEffect="non-scaling-stroke" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor">
        <circle cx="290" cy="104" r="77" strokeWidth="1" opacity=".5" />
        <circle cx="290" cy="104" r="61" strokeWidth="1" strokeDasharray="2 7" opacity=".7" />
        <path d="M22 112h165c40 0 42-53 80-53h83 M98 112h99c40 0 47 43 78 43h103 M76 112h291" strokeWidth="2" />
        <path d="M290 16v18m0 140v18M195 104h17m155 0h18" strokeWidth="2" />
      </g>
      <path d="m291 69 16 16-16 16-16-16Zm-49 59 9 9-9 9-9-9Zm-131-26 10 10-10 10-10-10Z" fill="currentColor" />
      <circle cx="367" cy="112" r="7" fill="var(--ochre)" />
      <circle cx="350" cy="59" r="5" fill="var(--ochre)" />
      <circle cx="378" cy="155" r="5" fill="var(--temporal)" />
    </svg>
  )
}

function PlanControls({
  destination, plan, onChange, onDestination, revealSpoilers, onRevealSpoilers,
}: {
  destination: ViewingDestination
  plan: ViewingPlan
  onChange: (updates: Partial<ViewingPlan>) => void
  onDestination: (id: string) => void
} & WatchCompanionProps) {
  const labelId = useId()
  const budgetId = useId()
  const dailyId = useId()
  const [editCustomDailyTime, setEditCustomDailyTime] = useState(false)
  const [dailyDraft, setDailyDraft] = useState<string | null>(null)
  const customDailyTime = editCustomDailyTime || !dailyOptions.includes(plan.dailyMinutes)

  return (
    <section className="wc-plan" aria-labelledby={labelId}>
      <header className="wc-section-heading">
        <p className="wc-kicker">Personal watchlist</p>
        <h2 id={labelId}>Set your route</h2>
      </header>
      <label className="wc-field wc-field-destination">
        Destination
        <select value={destination.id} onChange={(event) => onDestination(event.currentTarget.value)}>
          {catalog.destinations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <fieldset className="wc-paths">
        <legend>Viewing path</legend>
        <div className="wc-path-options">
          {viewingPaths.map((path) => (
            <label key={path} htmlFor={`${labelId}-${path}`} className="wc-path-choice" data-current={plan.path === path}>
              <input type="radio" id={`${labelId}-${path}`} aria-labelledby={`${labelId}-${path}-name`} aria-describedby={`${labelId}-${path}-description`} name="watch-path" value={path} checked={plan.path === path} onChange={() => onChange({ path })} />
              <span><strong id={`${labelId}-${path}-name`}>{choices[path].name}</strong><small id={`${labelId}-${path}-description`}>{choices[path].description}</small></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="wc-time-fields">
        <label className="wc-field">
          <span id={`${budgetId}-label`}>Total budget in minutes</span>
          <input
            type="number"
            min={0}
            max={525600}
            step={1}
            inputMode="numeric"
            placeholder="Unlimited"
            value={plan.budgetMinutes ?? ''}
            aria-labelledby={`${budgetId}-label`}
            aria-describedby={budgetId}
            onChange={(event) => {
              const value = event.currentTarget.value
              const minutes = event.currentTarget.valueAsNumber
              if (value === '') onChange({ budgetMinutes: null })
              else if (Number.isInteger(minutes) && minutes >= 0 && minutes <= 525600) onChange({ budgetMinutes: minutes })
            }}
          />
          <small id={budgetId}>Leave blank to schedule the whole path.</small>
        </label>
        <div className="wc-daily-field">
          <label className="wc-field">
            <span id={`${dailyId}-label`}>Daily viewing time</span>
            <select value={customDailyTime ? 'custom' : plan.dailyMinutes} aria-labelledby={`${dailyId}-label`} aria-describedby={dailyId} onChange={(event) => {
              const option = event.currentTarget.value
              setEditCustomDailyTime(option === 'custom')
              if (option !== 'custom') onChange({ dailyMinutes: Number(option) })
            }}>
              {dailyOptions.map((minutes) => <option key={minutes} value={minutes}>{formatRuntime(minutes)} per day</option>)}
              <option value="custom">Custom duration</option>
            </select>
            <small id={dailyId}>Long titles can continue the next day.</small>
          </label>
          {customDailyTime && (
            <label className="wc-field">
              Custom minutes per day
              <input type="number" min={1} max={1440} step={1} inputMode="numeric" value={dailyDraft ?? plan.dailyMinutes} onChange={(event) => {
                const minutes = event.currentTarget.valueAsNumber
                if (Number.isInteger(minutes) && minutes >= 1 && minutes <= 1440) {
                  setDailyDraft(null)
                  onChange({ dailyMinutes: minutes })
                } else {
                  setDailyDraft(event.currentTarget.value)
                }
              }} onBlur={() => setDailyDraft(null)} />
            </label>
          )}
        </div>
      </div>
      <div className="wc-plan-links">
        <a href="#watch-schedule-heading">Jump to schedule <ArrowDown aria-hidden="true" size={15} /></a>
        {destination.returning.length > 0 && <a href="#returning-cast">Returning cast <ArrowDown aria-hidden="true" size={15} /></a>}
        <a href="#viewing-profile">Viewing profile <ArrowDown aria-hidden="true" size={15} /></a>
        {revealSpoilers
          ? <Link to={hrefFor(routes.settings)}>Manage spoiler settings <ArrowUpRight aria-hidden="true" size={15} /></Link>
          : <button type="button" className="wc-text-button" onClick={onRevealSpoilers}>Reveal spoilers across the archives</button>}
      </div>
    </section>
  )
}

type PlanResult = ReturnType<typeof buildViewingPlan>

function Readiness({ plan, path }: { plan: PlanResult; path: ViewingPath }) {
  return (
    <section className="wc-readiness" aria-labelledby="watch-readiness-heading">
      <header className="wc-section-heading">
        <p className="wc-kicker">{choices[path].name} path</p>
        <h2 id="watch-readiness-heading">Viewing readiness</h2>
      </header>
      <p className="wc-readiness-score" aria-live="polite"><strong>{plan.watchedCount}</strong><span> / {plan.titles.length} watched</span></p>
      <progress max={Math.max(1, plan.titles.length)} value={plan.watchedCount} aria-label="Viewing path progress" />
      <dl className="wc-readiness-stats">
        <div><dt>Estimated time remaining</dt><dd>{formatRuntime(plan.remainingMinutes)}</dd></div>
        <div><dt>Completion</dt><dd>{plan.progressPercent}%</dd></div>
        <div><dt>Time in schedule</dt><dd>{formatRuntime(plan.scheduledMinutes)}</dd></div>
        <div><dt>Viewing days</dt><dd>{plan.days.length}</dd></div>
      </dl>
      <p>Progress counts titles on your selected path. Season totals marked as estimates can vary.</p>
    </section>
  )
}

function WatchChecklist({
  titles, scheduledIds, revealSpoilers, onSetWatched,
}: {
  titles: PlannedTitle[]
  scheduledIds: Set<string>
  revealSpoilers: boolean
  onSetWatched: (id: string, value: boolean) => void
}) {
  return (
    <section className="wc-checklist-section" aria-labelledby="watch-checklist-heading">
      <header className="wc-section-heading">
        <p className="wc-kicker">In viewing order</p>
        <h2 id="watch-checklist-heading" tabIndex={-1}>Preparation checklist</h2>
      </header>
      <p>The archive’s editorial recommendations explain why each story belongs on this path. Any official prerequisite is labeled with its source.</p>
      <ol className="wc-checklist" aria-label="Preparation checklist">
        {titles.map(({ production, recommendation, watched }) => (
          <li key={production.id} className="wc-checklist-entry" data-watched={watched}>
            <div className="wc-checklist-info">
              <h3>{production.title}</h3>
              <p className="wc-production-meta">
                {production.scope ?? (production.format === 'series' ? 'Series' : 'Film')} · {displayDate(production.releaseDate)} · {formatRuntime(production.runtimeMinutes)}
                {production.runtimeKind === 'estimate' && ' estimated'} · {choices[recommendation.tier].name}
              </p>
              <p>{recommendation.reason}</p>
              {recommendation.spoilerDetail && revealSpoilers && <p>{recommendation.spoilerDetail}</p>}
              <div className="wc-production-sources">
                {recommendation.officialPrerequisite
                  ? <a href={recommendation.officialPrerequisite.url} className="wc-tag">Official prerequisite <ArrowUpRight size={13} aria-hidden="true" /></a>
                  : <span className="wc-tag">Editorial recommendation</span>}
                <a href={production.source.url}>Production source<span className="sr-only"> for {production.title}</span> <ArrowUpRight size={13} aria-hidden="true" /></a>
              </div>
            </div>
            <div className="wc-watch-state">
              <label className="wc-mark-watched">
                <input type="checkbox" checked={watched} onChange={(event) => onSetWatched(production.id, event.currentTarget.checked)} />
                <span>Watched<span className="sr-only"> {production.title}</span></span>
              </label>
              {!watched && !scheduledIds.has(production.id) && <small>Outside current budget</small>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function DaySchedule({ days }: { days: ViewingDay[] }) {
  return (
    <ol className="wc-schedule-days" aria-label="Scheduled days" start={days[0]?.day}>
      {days.map(({ day, minutes, sessions }) => (
        <li key={day}>
          <div className="wc-day-title"><h3>Day {day}</h3><span>{formatRuntime(minutes)}</span></div>
          <ul aria-label={`Day ${day} sessions`}>
            {sessions.map(({ production, startMinute, endMinute }) => (
              <li key={`${production.id}-${startMinute}`}>
                <span>{production.title}</span>
                <span>{formatRuntime(endMinute - startMinute)}
                  {(startMinute > 0 || endMinute < production.runtimeMinutes) && (
                    <small> Minutes {startMinute}–{endMinute}</small>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

function ViewingSchedule({ plan }: { plan: PlanResult }) {
  const dayBatch = 7
  const [daysShown, setDaysShown] = useState(dayBatch)
  const waiting = plan.titles.find(({ watched }) => !watched)
  return (
    <section className="wc-schedule" aria-labelledby="watch-schedule-heading">
      <header className="wc-section-heading">
        <p className="wc-kicker"><CalendarDays size={15} aria-hidden="true" /> Daily viewing</p>
        <h2 id="watch-schedule-heading" tabIndex={-1}>Viewing schedule</h2>
      </header>
      {plan.remainingCount === 0 ? (
        <p>{plan.titles.length ? 'Your selected path is complete.' : 'This path has no titles in the archive yet.'}</p>
      ) : plan.scheduledTitles.length === 0 ? (
        <p>The next title, <strong>{waiting?.production.title}</strong>, needs {formatRuntime(waiting?.production.runtimeMinutes ?? 0)}. Increase the total budget to add it to your schedule.</p>
      ) : (
        <>
          <p>{plan.scheduledTitles.length} scheduled {plan.scheduledTitles.length === 1 ? 'title' : 'titles'} · {formatRuntime(plan.scheduledMinutes)} across {plan.days.length} viewing {plan.days.length === 1 ? 'day' : 'days'}.</p>
          {plan.remainingAfterBudgetCount > 0 && (
            <p>{plan.remainingAfterBudgetCount} {plan.remainingAfterBudgetCount === 1 ? 'title stays' : 'titles stay'} on your checklist for later. The budget schedules whole titles in viewing order.</p>
          )}
          <DaySchedule days={plan.days.slice(0, daysShown)} />
          {plan.days.length > daysShown && (
            <button type="button" className="wc-schedule-more wc-text-button" onClick={() => setDaysShown((shown) => shown + dayBatch)}>
              View {plan.days.length === daysShown + 1 ? `day ${daysShown + 1}` : `days ${daysShown + 1}–${Math.min(daysShown + dayBatch, plan.days.length)}`}
            </button>
          )}
        </>
      )}
    </section>
  )
}

function ReturningCast({
  destination, selectedCharacter, revealSpoilers, onRevealSpoilers,
}: {
  destination: ViewingDestination
  selectedCharacter: string | null
} & WatchCompanionProps) {
  return (
    <section className="wc-cast" aria-labelledby="returning-cast">
      <header className="wc-section-heading">
        <p className="wc-kicker">Verified cast</p>
        <h2 id="returning-cast" tabIndex={-1}>Confirmed returning characters</h2>
      </header>
      <p>Marvel has confirmed these casting pairings and hasn’t specified which incarnation will appear for every role. The background guides use earlier appearances to provide viewing context.</p>
      <ul className="wc-cast-grid">
        {destination.returning.map(({ characterId, actor, source, roleLabel }) => {
          const character = characterById.get(characterId)
          if (!character) return null
          const name = roleLabel ?? character.name

          return (
            <li key={characterId} className="wc-cast-entry" id={`character-${characterId}`} tabIndex={-1}>
              <header>
                {character.emblemId && <Emblem id={character.emblemId} size={48} decorative />}
                <div><h3>{name}</h3><p>{actor}</p></div>
              </header>
              <p>{character.summary}</p>
              <details open={selectedCharacter === characterId || undefined}>
                <summary>Background guide<span className="sr-only"> for {name}</span></summary>
                {character.spoilerDetail && (
                  revealSpoilers ? <p>{character.spoilerDetail}</p> : (
                    <button className="terminal-button" type="button" onClick={onRevealSpoilers}>
                      <LockKeyhole aria-hidden="true" size={15} /> Reveal spoilers<span className="sr-only"> for {name}</span>
                    </button>
                  )
                )}
                <ul className="wc-cast-titles" aria-label={`Earlier appearances of ${name}`}>
                  {character.productionIds.map((id) => {
                    const production = productionById.get(id)
                    return production ? <li key={id}><a href={production.source.url}>{production.title} <ArrowUpRight aria-hidden="true" size={12} /></a></li> : null
                  })}
                </ul>
                {character.archiveCharacterId && (
                  <Link to={recordPath.character(character.archiveCharacterId)} className="wc-source-link">Open character record <ArrowUpRight aria-hidden="true" size={14} /></Link>
                )}
                <a className="wc-source-link" href={character.source.url}>Background source<span className="sr-only"> for {name}</span> <ArrowUpRight aria-hidden="true" size={14} /></a>
              </details>
              <a className="wc-source-link" href={source.url}>Casting source<span className="sr-only"> for {name}</span> <ArrowUpRight aria-hidden="true" size={14} /></a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function LinkedFranchises({ destination }: { destination: ViewingDestination }) {
  const { profile, toggleFavorite } = useViewingProfile()
  const guides = destination.franchiseIds
    .flatMap((id) => franchiseById.get(id) ?? [])
    .sort((a, b) => Number(profile.favorites.includes(b.id)) - Number(profile.favorites.includes(a.id)))

  return (
    <section className="wc-related" aria-labelledby="watch-franchises-heading">
      <header className="wc-section-heading">
        <p className="wc-kicker">Multiverse guide</p>
        <h2 id="watch-franchises-heading">Connected branches</h2>
      </header>
      <ul>
        {guides.map((guide) => (
          <li key={guide.id}>
            <Link to={`${multiversePath(guide.id)}?destination=${encodeURIComponent(destination.id)}`}>
              {guide.emblemId && <Emblem id={guide.emblemId} size={32} decorative />}
              <span>{guide.name}</span><ArrowUpRight aria-hidden="true" size={17} />
            </Link>
            <button type="button" aria-pressed={profile.favorites.includes(guide.id)} onClick={() => toggleFavorite(guide.id)} aria-label={`Favorite ${guide.name}`}>
              <Star aria-hidden="true" size={18} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function WatchCompanion({ revealSpoilers, onRevealSpoilers }: WatchCompanionProps) {
  const { profile, updatePlan, setWatched } = useViewingProfile()
  const { destinationId } = useParams<{ destinationId?: string }>()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const destination = destinationId
    ? destinationById.get(destinationId)
    : destinationById.get(profile.plan.destinationId) ?? catalog.destinations[0]
  const currentId = destination?.id
  const pageTitle = destinationId ? destination?.pageTitle ?? 'Destination unavailable' : 'Marvel Watch Companion'

  useEffect(() => {
    if (currentId && profile.plan.destinationId !== currentId) updatePlan({ destinationId: currentId })
  }, [currentId, profile.plan.destinationId, updatePlan])

  useEffect(() => {
    document.title = `${pageTitle} | TVA Archives`
  }, [pageTitle])

  if (!destination) {
    const hasDestinations = catalog.destinations.length > 0
    return (
      <section className="folio-heading">
        <p className="wc-kicker">Watch Companion</p>
        <h1>{hasDestinations ? 'Destination unavailable' : 'Viewing destinations'}<span>.</span></h1>
        <p>{hasDestinations ? 'The selected viewing destination could not be found in the archive.' : 'The Watch Companion has no viewing destinations yet.'}</p>
        {hasDestinations && <Link className="ink-link" to={watchPath()}>Open the Watch Companion</Link>}
      </section>
    )
  }

  const plan = buildViewingPlan({
    destination,
    path: profile.plan.path,
    budgetMinutes: profile.plan.budgetMinutes,
    dailyMinutes: profile.plan.dailyMinutes,
    watched: profile.watched,
    productions: productionById,
  })
  const inSchedule = new Set(plan.scheduledTitles.map(({ production }) => production.id))
  const isDoomsday = destination.id === 'avengers-doomsday'

  return (
    <div className="watch-companion">
      <header className="wc-masthead">
        <div className="wc-masthead-copy">
          <p className="wc-kicker">TVA Watch Companion</p>
          <h1>{isDoomsday ? 'Road to ' : null}<span>{isDoomsday ? 'Doomsday' : destination.name}</span></h1>
          <p>{destination.summary}</p>
          <div className="wc-release-line">
            <Clock3 aria-hidden="true" size={17} />
            US release <time dateTime={destination.releaseDate}>{displayDate(destination.releaseDate)}</time>
            <a href={destination.source.url}>Release source <ArrowUpRight aria-hidden="true" size={14} /></a>
          </div>
          {isDoomsday && <Link className="wc-full-watchlist ink-link" to={`${routes.doomsday}#watchlists`}>
            Open the full Doomsday watchlist <ArrowUpRight aria-hidden="true" size={16} />
          </Link>}
        </div>
        <div className="wc-masthead-plate">
          <RouteGraphic />
          <a href="#watch-checklist-heading">Go to checklist <ArrowDown aria-hidden="true" size={18} /></a>
        </div>
      </header>
      <div className="wc-planning-grid">
        <PlanControls
          destination={destination}
          plan={profile.plan}
          onChange={updatePlan}
          onDestination={(id) => navigate(watchPath(id))}
          revealSpoilers={revealSpoilers}
          onRevealSpoilers={onRevealSpoilers}
        />
        <Readiness plan={plan} path={profile.plan.path} />
      </div>
      <div className="wc-content-grid">
        <WatchChecklist titles={plan.titles} scheduledIds={inSchedule} revealSpoilers={revealSpoilers} onSetWatched={setWatched} />
        <ViewingSchedule plan={plan} />
      </div>
      {destination.franchiseIds.length > 0 && <LinkedFranchises destination={destination} />}
      {destination.returning.length > 0 && (
        <ReturningCast destination={destination} selectedCharacter={params.get('character')} revealSpoilers={revealSpoilers} onRevealSpoilers={onRevealSpoilers} />
      )}
    </div>
  )
}
