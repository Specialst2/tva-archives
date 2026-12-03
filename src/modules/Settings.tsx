import { useState } from 'react'
import { Monitor, RotateCcw, Terminal } from 'lucide-react'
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
        <p className="section-kicker"><Monitor size={15} /> Terminal configuration</p>
        <h1>System Settings</h1>
        <p>Adjust the terminal display and archive behavior on this device.</p>
      </header>
      <fieldset className="setting-group">
        <legend>Display</legend>
        <label className="setting-row">
          <span>CRT effects<small>Show faint scanlines and phosphor glow.</small></span>
          <input type="checkbox" role="switch" checked={preferences.crt}
            onChange={(event) => update('crt', event.currentTarget.checked)} />
        </label>
        <label className="setting-row">
          <span>Motion<small>Limit timeline and terminal animations.</small></span>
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
        <legend>Terminal</legend>
        <label className="setting-row">
          <span>Sound<small>Play a short tone when opening archive modules.</small></span>
          <input type="checkbox" role="switch" checked={preferences.sound} onChange={(event) => {
            const enabled = event.currentTarget.checked
            update('sound', enabled)
            if (enabled) playTerminalTone()
          }} />
        </label>
        <label className="setting-row">
          <span>Boot sequence<small>Show the skippable sequence when opening the terminal.</small></span>
          <input type="checkbox" role="switch" checked={preferences.boot}
            onChange={(event) => update('boot', event.currentTarget.checked)} />
        </label>
        <div className="setting-row">
          <span>Preview startup<small>Run the boot sequence once.</small></span>
          <button type="button" className="terminal-button" onClick={onBoot}><Terminal size={15} /> Run sequence</button>
        </div>
        <label className="setting-row">
          <span>Reveal spoilers<small>Show protected details throughout the archives.</small></span>
          <input type="checkbox" role="switch" checked={preferences.spoilers}
            onChange={(event) => update('spoilers', event.currentTarget.checked)} />
        </label>
      </fieldset>
      <div className="settings-actions">
        <button type="button" className="terminal-button" onClick={() => {
          onChange(defaults)
          setStatus('Preferences restored.')
        }}><RotateCcw size={15} /> Reset preferences</button>
        <p role="status">{status}</p>
      </div>
    </section>
  )
}
