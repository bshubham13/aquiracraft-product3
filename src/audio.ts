import { useCallback, useEffect, useRef, useState } from 'react'

export const previewLength = 30
type SoundMode = 'off' | 'room' | 'preview'
type Cue = 'ident' | 'switch' | 'reel' | 'mic' | 'paper' | 'dawn'
const chords = [[55, 59, 62, 66], [52, 55, 59, 62], [48, 55, 59, 64], [50, 57, 60, 66]]
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)

// A quiet electric-piano motif over filtered radio room tone. Everything is local.
class RadioScore {
  context: AudioContext
  private master: GainNode
  private filter: BiquadFilterNode
  private hiss: GainNode
  private texture: AudioBuffer
  private timer: number | undefined
  private beat = 0
  private movement = 0

  constructor() {
    this.context = new AudioContext()
    const ctx = this.context
    this.master = ctx.createGain()
    this.master.gain.value = .55
    this.master.connect(ctx.destination)
    this.filter = ctx.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.frequency.value = 1700
    this.filter.connect(this.master)
    this.hiss = ctx.createGain()
    this.hiss.gain.value = .009
    this.hiss.connect(this.master)
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    this.texture = buf
    const values = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < values.length; i++) {
      last = (last + .13 * (Math.random() * 2 - 1)) / 1.1
      values[i] = last
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buf
    noise.loop = true
    noise.connect(this.hiss)
    noise.start()
  }

  private tone(note: number, start: number, duration: number, volume: number) {
    const ctx = this.context, voice = ctx.createOscillator(), envelope = ctx.createGain()
    voice.type = 'sine'
    voice.frequency.value = hz(note)
    envelope.gain.setValueAtTime(.0001, start)
    envelope.gain.exponentialRampToValueAtTime(volume, start + .055)
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration)
    voice.connect(envelope); envelope.connect(this.filter)
    voice.start(start); voice.stop(start + duration + .025)
    voice.onended = () => { voice.disconnect(); envelope.disconnect() }
  }

  start(offset: number) {
    this.beat = Math.floor(offset / 1.25)
    const tick = () => {
      const now = this.context.currentTime + .035
      if (this.movement === 7) {
        if (this.beat % 5 === 0) {
          this.tone(89, now, .19, .017)
          this.tone(93, now + .18, .26, .013)
        }
        this.beat++
        return
      }
      const bar = Math.floor(this.beat / 4)
      const chord = chords[(bar + (this.movement >= 5 ? 2 : 0)) % chords.length]
      if (this.beat % 4 === 0) {
        chord.forEach((note, i) => this.tone(note, now + i * .07, 4.7, .049))
        this.tone(chord[0] - 12, now, 4.3, .07)
      }
      const motif = [2, 1, 3, 0, 1, 2, 0, 3]
      this.tone(chord[motif[this.beat % motif.length]] + 12, now + .12, 2.9, .066)
      this.beat++
    }
    tick()
    this.timer = window.setInterval(tick, 1250)
  }

  tune(clarity: number, movement: number) {
    const t = this.context.currentTime
    this.filter.frequency.setTargetAtTime(340 + clarity * 1900, t, .15)
    this.hiss.gain.setTargetAtTime(.008 + (1 - clarity) * .24, t, .12)
    this.movement = movement
  }

  cue(kind: Cue) {
    const ctx = this.context, t = ctx.currentTime
    if (kind === 'reel' || kind === 'switch' || kind === 'paper') {
      const source = ctx.createBufferSource(), band = ctx.createBiquadFilter(), gain = ctx.createGain()
      const duration = kind === 'switch' ? .095 : kind === 'paper' ? .44 : .62
      source.buffer = this.texture
      source.playbackRate.setValueAtTime(kind === 'reel' ? 2.4 : 1, t)
      source.playbackRate.exponentialRampToValueAtTime(.63, t + duration)
      band.type = 'bandpass'
      band.frequency.value = kind === 'switch' ? 850 : 2400
      gain.gain.setValueAtTime(.25, t)
      gain.gain.exponentialRampToValueAtTime(.0001, t + duration)
      source.connect(band); band.connect(gain); gain.connect(this.master)
      source.start(t); source.stop(t + duration)
      source.onended = () => { source.disconnect(); band.disconnect(); gain.disconnect() }
      return
    }
    const notes = kind === 'dawn' ? [67, 71, 74, 78, 79] : kind === 'mic' ? [74, 81] : [71, 74, 78]
    notes.forEach((note, i) => this.tone(note, t + i * (kind === 'dawn' ? .38 : .2), kind === 'dawn' ? 2.2 : .8, .058))
  }

  close() {
    window.clearInterval(this.timer)
    const ctx = this.context
    this.master.gain.setTargetAtTime(.0001, ctx.currentTime, .025)
    window.setTimeout(() => { if (ctx.state !== 'closed') void ctx.close().catch(() => {}) }, 120)
  }
}

export function useRadioSound() {
  const score = useRef<RadioScore | null>(null)
  const position = useRef(0)
  const started = useRef(0)
  const settings = useRef({ clarity: 1, movement: 0 })
  const [mode, setMode] = useState<SoundMode>('off')
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState('')
  const tune = useCallback((clarity: number, movement: number) => {
    settings.current = { clarity, movement }
    score.current?.tune(clarity, movement)
  }, [])

  function stop() {
    score.current?.close()
    score.current = null
    setMode('off')
  }

  function play(next: Exclude<SoundMode, 'off'>) {
    stop()
    setError('')
    const offset = next === 'preview' && position.current < previewLength ? position.current : 0
    try {
      const engine = new RadioScore()
      score.current = engine
      engine.tune(settings.current.clarity, settings.current.movement)
      engine.start(offset)
      void engine.context.resume().catch(() => {
        if (score.current === engine) { stop(); setError('Audio is unavailable in this browser.') }
      })
      if (next === 'preview') {
        position.current = offset
        setElapsed(offset)
        started.current = performance.now() - offset * 1000
      }
      setMode(next)
    } catch { stop(); setError('Audio is unavailable in this browser.') }
  }

  useEffect(() => {
    const hide = () => { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      score.current?.close()
      score.current = null
    }
  }, [])

  useEffect(() => {
    if (mode !== 'preview') return
    const timer = window.setInterval(() => {
      const t = Math.min(previewLength, (performance.now() - started.current) / 1000)
      position.current = t
      setElapsed(t)
      if (t >= previewLength) stop()
    }, 150)
    return () => window.clearInterval(timer)
  }, [mode])

  return {
    on: mode !== 'off', playing: mode === 'preview', elapsed, error,
    toggle: () => mode === 'off' ? play('room') : stop(),
    preview: () => mode === 'preview' ? stop() : play('preview'),
    tune,
    cue: (kind: Cue = 'ident') => score.current?.cue(kind),
  }
}

export type Sound = ReturnType<typeof useRadioSound>
