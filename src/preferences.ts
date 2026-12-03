export interface Preferences {
  sound: boolean
  crt: boolean
  motion: 'system' | 'reduced'
  textSize: 'standard' | 'large'
  boot: boolean
  spoilers: boolean
}

export const preferencesKey = 'tva-archives.preferences.v1'

export const defaults: Preferences = {
  sound: false,
  crt: true,
  motion: 'system',
  textSize: 'standard',
  boot: false,
  spoilers: false,
}

export function readPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(preferencesKey) ?? 'null')
    if (!saved || typeof saved !== 'object') return defaults
    return {
      sound: saved.sound === true,
      crt: saved.crt !== false,
      motion: saved.motion === 'reduced' ? 'reduced' : 'system',
      textSize: saved.textSize === 'large' ? 'large' : 'standard',
      boot: saved.boot === true,
      spoilers: saved.spoilers === true,
    }
  } catch {
    return defaults
  }
}

let audioContext: AudioContext | undefined

export function playTerminalTone() {
  try {
    const context = audioContext ??= new AudioContext()
    if (context.state === 'suspended') void context.resume().catch(() => undefined)
    const tone = context.createOscillator()
    const volume = context.createGain()
    const now = context.currentTime
    tone.type = 'triangle'
    tone.frequency.setValueAtTime(420, now)
    tone.frequency.exponentialRampToValueAtTime(640, now + 0.07)
    volume.gain.setValueAtTime(0.045, now)
    volume.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
    tone.connect(volume)
    volume.connect(context.destination)
    tone.start(now)
    tone.stop(now + 0.13)
  } catch {
    // Sound is optional, including in browsers that block Web Audio.
  }
}
