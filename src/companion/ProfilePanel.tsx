import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Download, Heart, ImageDown, Trash2, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { destinationById, franchiseById, productionById } from './catalog'
import { multiversePath } from './links'
import { buildViewingPlan } from './planning'
import { defaultViewingPlan, exportViewingProfile, importViewingProfile, useViewingProfile } from './profile'
import { downloadFile, renderProgressCard } from './ProgressCard'
import './profile.css'

const historyDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

export default function ProfilePanel({ revealSpoilers, onSpoilersChange }: {
  revealSpoilers: boolean
  onSpoilersChange: (reveal: boolean) => void
}) {
  const { profile, replaceProfile, resetProfile, storageUnavailable } = useViewingProfile()
  const fileInput = useRef<HTMLInputElement>(null)
  const resetDialog = useRef<HTMLDialogElement>(null)
  const resetButton = useRef<HTMLButtonElement>(null)
  const [message, setMessage] = useState('')
  const [makingCard, setMakingCard] = useState(false)
  const destination = destinationById.get(profile.plan.destinationId) ?? destinationById.get(defaultViewingPlan.destinationId)
  const favoriteFranchises = profile.favorites.flatMap((id) => {
    const franchise = franchiseById.get(id)
    return franchise ? [franchise] : []
  })
  const history = Object.entries(profile.watched).sort(([, a], [, b]) => b.localeCompare(a)).flatMap(([id, date]) => {
    const production = productionById.get(id)
    return production ? [{ production, date }] : []
  })

  function saveProfile() {
    downloadFile(new Blob([exportViewingProfile(profile, revealSpoilers)], { type: 'application/json' }), 'tva-viewing-profile.json')
    setMessage('Viewing profile exported.')
  }

  async function loadProfile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (file.size > 1024 * 1024) {
      setMessage('Choose a viewing profile JSON file under 1 MB.')
      return
    }
    try {
      const saved = importViewingProfile(await file.text())
      replaceProfile(saved.profile)
      onSpoilersChange(saved.spoilers)
      setMessage('Viewing profile imported.')
    } catch (error) {
      setMessage(error instanceof SyntaxError ? 'Choose a valid viewing profile JSON file.'
        : error instanceof Error ? error.message : 'The viewing profile could not be imported.')
    }
  }

  async function saveProgressCard() {
    if (!destination) return
    setMakingCard(true)
    setMessage('')
    try {
      const plan = buildViewingPlan({
        ...profile.plan, destination, watched: profile.watched, productions: productionById,
        budgetMinutes: 0,
      })
      const card = await renderProgressCard({
        destination: destination.name, path: profile.plan.path, watched: plan.watchedCount,
        total: plan.titles.length, remainingMinutes: plan.remainingMinutes,
      })
      downloadFile(card, `${destination.id}-watch-progress.png`)
      setMessage('Progress card downloaded.')
    } catch {
      setMessage('The progress card could not be downloaded. Try again.')
    } finally {
      setMakingCard(false)
    }
  }

  function clearProfile() {
    resetProfile()
    onSpoilersChange(false)
    resetDialog.current?.close()
    setMessage('Viewing profile reset.')
  }

  return (
    <section id="viewing-profile" className="viewing-profile" aria-labelledby="viewing-profile-title" tabIndex={-1}>
      <header>
        <p className="section-kicker">Saved on this device</p>
        <h2 id="viewing-profile-title">Viewing profile</h2>
        <p>Keep track of what you’ve watched and save the franchises you want to revisit.</p>
        {storageUnavailable && <p role="status">Browser storage is unavailable. Export your profile to keep this session’s progress.</p>}
      </header>
      <div className="profile-records">
        <section aria-labelledby="profile-favorites">
          <h3 id="profile-favorites"><Heart size={20} aria-hidden="true" /> Favorite franchises</h3>
          {favoriteFranchises.length ? <ul>
            {favoriteFranchises.map((franchise) => <li key={franchise.id}><Link to={multiversePath(franchise.id)}>{franchise.name}</Link></li>)}
          </ul> : <p>Save favorites in the <Link to={multiversePath()}>Multiverse Guide</Link>.</p>}
        </section>
        <section aria-labelledby="profile-history">
          <h3 id="profile-history">Viewing history</h3>
          {history.length ? <ul>
            {history.map(({ production, date }) => <li key={production.id}><strong>{production.title}</strong><time dateTime={date}>{historyDate.format(new Date(date))}</time></li>)}
          </ul> : <p>Mark a title as watched to add it to your history.</p>}
        </section>
      </div>
      <label className="profile-spoilers">
        <input type="checkbox" checked={revealSpoilers} onChange={(event) => onSpoilersChange(event.target.checked)} />
        Show spoilers across TVA Archives
      </label>
      <div className="profile-actions">
        <button className="terminal-button profile-card-button" type="button" onClick={saveProgressCard} disabled={makingCard || !destination}><ImageDown size={17} aria-hidden="true" /> Download progress card</button>
        <button className="terminal-button" type="button" onClick={saveProfile}><Download size={17} aria-hidden="true" /> Export profile</button>
        <button className="terminal-button" type="button" onClick={() => fileInput.current?.click()}><Upload size={17} aria-hidden="true" /> Import profile</button>
        <input ref={fileInput} type="file" aria-label="Import viewing profile JSON" accept=".json,application/json" onChange={loadProfile} hidden />
        <button ref={resetButton} className="terminal-button" type="button" onClick={() => resetDialog.current?.showModal()}><Trash2 size={17} aria-hidden="true" /> Reset profile</button>
      </div>
      <p className="profile-action-note">The progress card includes your selected path, completed title count, and remaining runtime.</p>
      <p className="profile-status" role="status">{message}</p>
      <dialog ref={resetDialog} className="profile-reset" aria-labelledby="profile-reset-title" onClose={() => resetButton.current?.focus()}>
        <h3 id="profile-reset-title">Reset your viewing profile?</h3>
        <p>This clears watched titles, favorites, and any Road to Doomsday profile data, restores the default viewing plan, and hides spoilers.</p>
        <div className="profile-actions">
          <button className="terminal-button" type="button" onClick={() => resetDialog.current?.close()}>Cancel</button>
          <button className="terminal-button profile-card-button" type="button" onClick={clearProfile}>Clear viewing profile</button>
        </div>
      </dialog>
    </section>
  )
}
