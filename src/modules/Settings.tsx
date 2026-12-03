import { useState } from 'react'
import { Aperture, ArrowUpRight, Play, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { hrefFor, routes } from '../routes'
import { defaults, playTerminalTone } from '../preferences'
import type { Preferences } from '../preferences'

interface SettingsProps {
  preferences: Preferences
  onChange: (next: Preferences) => void
  onBoot: () => void
}

export default function Settings({ preferences, onChange, onBoot }: SettingsProps) {
  const [status, setStatus] = useState('')
  function update<Key extends keyof Preferences>(key: Key, value: Preferences[Key]) {
    onChange({ ...preferences, [key]: value })
    setStatus('')
  }

  return (
    <section className="system-settings">
      <header className="module-heading">
        <p className="section-kicker"><Aperture size={15} aria-hidden="true" /> Reading preferences</p>
        <h1>System Settings</h1>
        <p>Choose how this copy of the archive looks and behaves on your device.</p>
      </header>
      <fieldset className="setting-group">
        <legend>Display</legend>
        <label className="setting-row">
          <span>Print texture<small>Show the halftone pattern behind the cover illustration.</small></span>
          <input type="checkbox" role="switch" checked={preferences.crt}
            onChange={(event) => update('crt', event.currentTarget.checked)} />
        </label>
        <label className="setting-row">
          <span>Motion<small>Limit motion across the field guide and timeline.</small></span>
          <select value={preferences.motion} onChange={(event) =>
            update('motion', event.currentTarget.value === 'reduced' ? 'reduced' : 'system')}>
            <option value="system">Follow device</option>
            <option value="reduced">Reduced motion</option>
          </select>
        </label>
        <label className="setting-row">
          <span>Text size<small>Change the base size of interface text.</small></span>
          <select value={preferences.textSize} onChange={(event) =>
            update('textSize', event.currentTarget.value === 'large' ? 'large' : 'standard')}>
            <option value="standard">Standard</option>
            <option value="large">Large</option>
          </select>
        </label>
      </fieldset>
      <fieldset className="setting-group">
        <legend>Experience</legend>
        <label className="setting-row">
          <span>Sound<small>Play a short tone when using the main navigation.</small></span>
          <input type="checkbox" role="switch" checked={preferences.sound} onChange={(event) => {
            const enabled = event.currentTarget.checked
            update('sound', enabled)
            if (enabled) playTerminalTone()
          }} />
        </label>
        <label className="setting-row">
          <span>Play opening on return<small>Replay the skippable opening on future visits.</small></span>
          <input type="checkbox" role="switch" checked={preferences.boot}
            onChange={(event) => update('boot', event.currentTarget.checked)} />
        </label>
        <div className="setting-row">
          <span>Preview the opening<small>Replay the cover animation once.</small></span>
          <button type="button" className="terminal-button" onClick={onBoot}><Play size={15} aria-hidden="true" /> Play opening</button>
        </div>
        <label className="setting-row">
          <span>Reveal spoilers<small>Show protected details throughout the archives.</small></span>
          <input type="checkbox" role="switch" checked={preferences.spoilers}
            onChange={(event) => update('spoilers', event.currentTarget.checked)} />
        </label>
      </fieldset>
      <section className="settings-gallery">
        <h2>Archive tools</h2>
        <Link className="terminal-button" to={hrefFor(routes.emblems)}>Open Emblem Gallery <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </section>
      <div className="settings-actions">
        <button type="button" className="terminal-button" onClick={() => {
          onChange(defaults)
          setStatus('Preferences restored.')
        }}><RotateCcw size={15} aria-hidden="true" /> Reset preferences</button>
        <p role="status">{status}</p>
      </div>
    </section>
  )
}
