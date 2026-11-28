import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Broadcast } from './broadcast'
import { frequencyFor } from './broadcast'
import { useRadioSound } from './audio'
import { Header, Waveform } from './Station'
import { Landscape, Radio } from './scene/Scene'
import { Icon } from './Icon'
import { saveStationCard } from './keepsake'

const movements = ['Sign-on', 'Memory reel', 'Station break', 'Quiet hour', 'Dedication', 'Daybreak']
const times = ['11:48 PM', '11:48 PM', '12:16 AM', '01:07 AM', '02:42 AM', '04:18 AM', '05:56 AM']

// Stop the reel at natural breaks without changing the sender's words.
function memoryStops(memory: string) {
  const chars = Array.from(memory), stops: number[] = []
  const count = Math.min(3, Math.ceil(chars.length / 45))
  for (let part = 1; part < count; part++) {
    const aim = Math.round(chars.length * part / count)
    let best = aim, score = -Infinity
    for (let i = Math.max((stops[stops.length - 1] || 0) + 1, aim - 19); i < Math.min(chars.length - 1, aim + 20); i++) {
      const weight = /[.!?…。！？]/u.test(chars[i]) ? 35 : /[,;，—]/u.test(chars[i]) ? 25 : /\s/u.test(chars[i]) ? 20 : 0
      if (weight - Math.abs(i - aim) > score) { best = i + 1; score = weight - Math.abs(i - aim) }
    }
    stops.push(best)
  }
  return [...stops, chars.length].map(end => chars.slice(0, end).join('').trimEnd())
}

function Tape({ turns, to, wind }: { turns: number; to: string; wind?: () => void }) {
  return <button type="button" className="tape-art" disabled={!wind} onClick={wind} aria-label="Turn the cassette reels" style={{ '--turn': `${turns * 143}deg` } as CSSProperties}>
    <div className="tape-label"><b>A</b><span>For {to}</span><small>C·60</small></div>
    <div className="reel-window"><i/><span/><i/></div><div className="tape-foot"/>
  </button>
}

type Props = { gift: Broadcast; kind?: 'demo' | 'preview'; onExit?: () => void }

export function Journey({ gift, kind, onExit }: Props) {
  const freq = Number(frequencyFor(gift.id).toFixed(1))
  const [stage, setStage] = useState(0)
  const [dial, setDial] = useState(88)
  const [turns, setTurns] = useState(0)
  const [bulletin, setBulletin] = useState(false)
  const [noise, setNoise] = useState(100)
  const [unfolded, setUnfolded] = useState(false)
  const [daylight, setDaylight] = useState(false)
  const [cardStatus, setCardStatus] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const sound = useRadioSound()
  const tune = sound.tune
  const stops = memoryStops(gift.memory)
  const locked = dial === freq
  const clarity = stage === 1 ? Math.max(.05, 1 - Math.abs(freq - dial) / 3) : stage === 4 ? 1 - noise / 100 : 1
  const scoreMovement = stage === 6 && daylight ? 7 : stage
  useEffect(() => { tune(clarity, scoreMovement) }, [clarity, scoreMovement, tune])
  useEffect(() => {
    if (moved.current) {
      heading.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [stage])

  function go(next: number) {
    moved.current = true
    sound.cue(next === 1 ? 'switch' : 'ident')
    setStage(next)
  }
  function rewind() { setTurns(n => Math.min(n + 1, stops.length)); sound.cue('reel') }
  function seek() { setDial(freq); sound.cue() }
  function replay() {
    setDial(88); setTurns(0); setBulletin(false); setNoise(100); setUnfolded(false); setDaylight(false); setCardStatus('')
    go(0)
  }
  async function keep() {
    try { await saveStationCard(gift); setCardStatus('Your station card is ready to save.') }
    catch { setCardStatus('The image could not be saved here. You can revisit your card with this link.') }
  }
  const action = (text: string, run: () => void, icon: 'arrow' | 'rewind' | 'air' | 'sun' | 'note' | 'save' = 'arrow') =>
    <button className="btn primary" onClick={run}>{text}<Icon name={icon} size={17}/></button>
  let title: ReactNode, description: ReactNode, controls: ReactNode, prop: ReactNode
  let useRadio: (() => void) | undefined, radioLabel: string | undefined
  const quote = (value: string) => <div className="on-air-words" dir="auto">{value}</div>

  if (stage === 0) {
    title = <>For <em dir="auto">{gift.to}.</em></>
    description = <>It’s late, and <bdi>{gift.from}</bdi> left a radio on the windowsill for you. There’s a whole night tucked inside it.</>
    useRadio = () => go(1); radioLabel = 'Switch on the radio'
    controls = <>{action('Switch on the radio', useRadio, 'air')}<span className="listening-hint"><Icon name="phones" size={15}/> Listen with sound or read along.</span></>
  } else if (stage === 1) {
    title = <>Find my <em>signal.</em></>
    description = <>Somewhere between the stations, <bdi>{gift.from}</bdi> is waiting. Drag the tuning knob or move the slider to <strong>{freq.toFixed(1)} MHz.</strong></>
    useRadio = seek; radioLabel = 'Tune the radio to the shared frequency'
    controls = <><div className="receiver-control"><label htmlFor="tuning">Tuning dial <output htmlFor="tuning">{dial.toFixed(1)} MHz</output></label>
      <input id="tuning" type="range" min="88" max="108" step=".1" value={dial} onChange={e => setDial(Number(e.target.value))} aria-valuetext={`${dial.toFixed(1)} megahertz`}/>
      <div className="ruler-ends"><span>88 MHz</span><span role="status">{locked ? '● Signal locked' : 'Seeking signal'}</span><span>108 MHz</span></div></div>
      {locked ? action('Listen in', () => go(2)) : action('Seek the station', seek, 'air')}</>
    prop = <div className="dial-overlay" aria-hidden="true"><i className={locked ? 'lit' : ''}/>{dial.toFixed(1)} <small>MHz</small></div>
  } else if (stage === 2) {
    title = <>The memory <em>reel.</em></>
    description = turns === 0 ? <>Listen past the opening hiss. <bdi>{gift.from}</bdi> kept a tape of a moment you’ll recognize. Wind it back to find the beginning.</> : null
    prop = <Tape turns={turns} to={gift.to} wind={turns < stops.length ? rewind : undefined}/>
    controls = <><div className="tape-counter"><Icon name="rewind" size={14}/> TAPE A <span/>{String(turns).padStart(2, '0')} / {String(stops.length).padStart(2, '0')}</div>
      <div aria-live="polite">{turns > 0 && quote(stops[turns - 1])}</div>
      {turns < stops.length ? action(turns ? 'Keep winding' : 'Wind the tape', rewind, 'rewind') : action('Stay for the station break', () => go(3))}</>
  } else if (stage === 3) {
    title = <>A very serious <em>bulletin.</em></>
    description = bulletin ? null : <>A light on the console is blinking. Apparently someone has requested an interruption of the utmost importance.</>
    const openMic = () => { setBulletin(true); sound.cue('mic') }
    controls = <><div aria-live="polite">{bulletin && <><div className="insert-label"><i/> MIC LIVE</div>{quote(gift.joke || `Tonight’s phone forecast: a very high chance of ${gift.from} checking the screen the second it lights up. Back to the music.`)}</>}</div>
      {bulletin ? action('Back to the night shift', () => go(4)) : action('Open the mic', openMic, 'air')}</>
    prop = <button className={`mic-sign ${bulletin ? 'lit' : ''}`} disabled={bulletin} onClick={openMic} aria-label="Switch on the station mic"><i/> ON AIR</button>
  } else if (stage === 4) {
    title = <>Under the <em>static.</em></>
    description = noise ? <>The city has gone quiet. Bring the static all the way down and one small thing comes through.</> : null
    useRadio = () => setNoise(0); radioLabel = 'Clear the static'
    controls = <><div className="receiver-control"><label htmlFor="static">Static level <output htmlFor="static">{noise}%</output></label>
      <input id="static" type="range" min="0" max="100" step="5" value={noise} onChange={e => setNoise(Number(e.target.value))}/></div>
      <div aria-live="polite">{noise === 0 && <><div className="insert-label">WHAT I MISS</div>{quote(gift.miss)}</>}</div>
      {noise ? action('Clear the static', useRadio) : action('Hear the dedication', () => go(5))}</>
    prop = <div className="signal-overlay" aria-hidden="true"><Icon name="air" size={16}/><Waveform progress={1 - noise / 100} active={noise > 0}/></div>
  } else if (stage === 5) {
    title = <>This one’s <em>for you.</em></>
    description = unfolded ? null : <>There’s a folded dedication under the microphone. <bdi>{gift.from}</bdi> saved these words for the quietest part of the night.</>
    const unfold = () => { setUnfolded(true); sound.cue('paper') }
    controls = <><div aria-live="polite">{unfolded && <article className="dedication-paper"><span className="paper-label">LATE-NIGHT DEDICATION</span><p dir="auto">{gift.note}</p><span className="signature" dir="auto">— {gift.from}</span></article>}</div>
      {unfolded ? action('Stay until daybreak', () => go(6)) : action('Unfold the dedication', unfold, 'note')}</>
    if (!unfolded) prop = <button className="folded-note" onClick={unfold} aria-label="Open the folded note"><span>For {gift.to}</span></button>
  } else {
    title = daylight ? <>Until <em>next time.</em></> : <>The morning <em>forecast.</em></>
    description = daylight ? null : <>The edge of the sky is starting to change. There’s one last transmission before <bdi>{gift.from}</bdi> signs off.</>
    useRadio = () => { setDaylight(true); sound.cue('dawn') }; radioLabel = 'Let the sun come up'
    controls = daylight ? <><div className="signoff-card" aria-live="polite"><span className="paper-label">{gift.future ? 'WHEN WE MEET AGAIN' : 'AT FIRST LIGHT'}</span>
      <p dir="auto">{gift.future || `Wherever this morning finds you, ${gift.to}, you have a place on this frequency. I’ll be here when you tune back in.`}</p><span className="signature" dir="auto">— {gift.from}</span></div>
      <div className="end-actions">{action('Save station card', keep, 'save')}<button className="text-control" onClick={replay}><Icon name="replay" size={15}/> Replay</button></div><span className="status-text" role="status">{cardStatus}</span></> : action('Let the sun come up', useRadio, 'sun')
    if (daylight) useRadio = undefined
  }

  return <div className="journey-page">
    <Header sound={sound}>{kind && <button className="nav-link exit-preview" onClick={onExit}><Icon name="back" size={15}/>{kind === 'demo' ? 'Leave demo' : 'Back to studio'}</button>}</Header>
    <main className={`journey-stage movement-${stage} ${stage === 6 && daylight ? 'daybreak' : ''}`}>
      <Landscape dawn={stage === 6 ? daylight ? 1 : .34 : stage === 5 ? .13 : 0}/>
      <div className="journey-layout wrap">
        <div className="journey-story" key={stage}>
          <div className="hero-eyebrow"><span className="on-air"><i/>{stage === 6 && daylight ? 'SIGN-OFF' : stage ? 'ON AIR' : kind === 'demo' ? 'DEMO' : 'FOR YOU'}</span><span className="eyebrow-divider"/><span>BETWEEN US FM</span></div>
          <h1 tabIndex={-1} ref={heading}>{title}</h1>
          {description && <p className="journey-description">{description}</p>}
          <div className="journey-controls">{controls}</div>
        </div>
        <div className="journey-art"><Radio frequency={stage === 1 ? dial : freq} lit={stage > 0 && !(stage === 6 && daylight)}
          knob={stage === 1 ? { type: 'tuning', value: dial, change: setDial } : stage === 4 ? { type: 'static', value: noise, change: setNoise } : undefined}
          onUse={useRadio} actionLabel={radioLabel}/>{prop}</div>
      </div>
    </main>
    <section className="progress-area wrap" aria-label="Broadcast progress"><div className="broadcast-meta"><span><Icon name="tower" size={16}/> FM {freq.toFixed(1)}</span><span>{times[stage]}</span></div>
      <div className="movement-list">{movements.map((m, i) => <div key={m} className={i + 1 <= stage ? 'reached' : ''} aria-current={stage === i + 1 ? 'step' : undefined}><i/><span>{m}</span></div>)}</div>
      <div className="progress-foot"><span>{stage ? `${stage} of 6 · ${movements[stage - 1]}` : `A broadcast from ${gift.from}`}</span>{stage > 0 && <button className="text-control" onClick={() => go(stage - 1)}><Icon name="back" size={14}/> Back</button>}</div>
    </section>
  </div>
}
