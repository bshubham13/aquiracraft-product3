import { useRef } from 'react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'
import { previewLength, useRadioSound } from './audio'
import type { Sound } from './audio'
import { Landscape, Radio } from './scene/Scene'

export function Header({ children, sound, home = false }: { children?: ReactNode; sound?: Sound; home?: boolean }) {
  const brand = <><span className="brand-mark"><i/><i/><i/><i/><i/></span><span>AquiraCraft</span></>
  return <header className="site-header"><div className="header-inner wrap">
    {home ? <a className="brand" href="#home" aria-label="AquiraCraft, station home">{brand}</a> : <span className="brand">{brand}</span>}
    <nav aria-label="Station controls">{children}{sound && <button className="sound-button" aria-pressed={sound.on} aria-label={sound.on ? 'Turn sound off' : 'Turn sound on'} onClick={sound.toggle}>
      <Icon name={sound.on ? 'sound' : 'mute'} size={15}/><span>Sound {sound.on ? 'on' : 'off'}</span>
    </button>}</nav>
  </div>{sound?.error && <div className="audio-error" role="status">{sound.error}</div>}</header>
}

export function Footer() {
  return <footer className="site-footer wrap"><span>Some feelings deserve more than a message.</span><span><Icon name="phones" size={15}/> Best with headphones</span></footer>
}

const bars = Array.from({ length: 119 }, (_, i) => {
  const shape = .28 + .72 * Math.abs(Math.sin(i * .085 + .9) * Math.cos(i * .029 - .4))
  const peak = Math.abs(Math.sin(i * 7.83 + .2)) * .68 + Math.abs(Math.sin(i * 2.87)) * .32
  return Math.round(8 + 91 * shape * peak)
})

export function Waveform({ progress = 0, active = false }: { progress?: number; active?: boolean }) {
  return <div className={`wave-bars ${active ? 'wave-active' : ''}`} aria-hidden="true">
    {bars.map((h, i) => <i key={i} className={i / bars.length < progress ? 'played' : ''} style={{ height: `${h}%`, animationDelay: `${-(i % 8) * .13}s` }}/>)}
  </div>
}

export function Home() {
  const sound = useRadioSound()
  const guide = useRef<HTMLDialogElement>(null)
  const seconds = String(Math.floor(sound.elapsed)).padStart(2, '0')
  return <div className="home-page">
    <Header home sound={sound}><button className="nav-link" onClick={() => guide.current?.showModal()}>How it works</button></Header>
    <main>
      <section className="home-hero">
        <Landscape/>
        <div className="hero-inner wrap">
          <div className="hero-copy">
            <div className="hero-eyebrow"><span className="on-air"><i/> ON AIR</span><span className="eyebrow-divider"/><span>I MISS YOU EXPERIENCE</span></div>
            <h1>Between<br/>Us <em>FM.</em></h1>
            <p>A late-night radio broadcast for two. Send a shared memory, an inside joke, and the words you’d say if they were here.</p>
            <div className="hero-actions"><a className="btn primary" href="#studio">Create a broadcast <Icon name="arrow" size={18}/></a><a className="demo-link" href="#demo"><span className="play-outline"><Icon name="play" size={13}/></span> Listen to a demo</a></div>
          </div>
          <div className="hero-art"><Radio/><div className="radio-caption" aria-hidden="true"><span/><Icon name="signal" size={13}/> FM 96.8 MHz</div></div>
        </div>
      </section>
      <div className="player-area wrap">
        <section className="sample-player" aria-label="Station audio preview">
          <div className="record-art" aria-hidden="true"><i/></div>
          <div className="sample-title"><span className="micro">STATION PREVIEW</span><h2>Midnight airwaves</h2></div>
          <Waveform progress={sound.elapsed / previewLength} active={sound.playing}/>
          <span className="sample-time">0:{seconds} <span>/ 0:30</span></span>
          <button className="sample-play" aria-label={sound.playing ? 'Pause station preview' : 'Play station preview'} onClick={sound.preview}><Icon name={sound.playing ? 'pause' : 'play'} size={19}/></button>
        </section>
      </div>
    </main>
    <Footer/>
    <dialog ref={guide} className="guide-dialog" aria-labelledby="guide-heading" onClick={e => { if (e.target === guide.current) guide.current.close() }}>
      <div className="guide-content"><button className="icon-button dialog-close" aria-label="Close guide" onClick={() => guide.current?.close()}><Icon name="close"/></button>
        <span className="micro copper"><Icon name="tower" size={17}/> BETWEEN US FM</span><h2 id="guide-heading">How it works</h2>
        <div className="guide-step"><Icon name="edit"/><div><h3>Write the broadcast</h3><p>Bring a memory, something you miss, and a few words meant for one person.</p></div></div>
        <div className="guide-step"><Icon name="link"/><div><h3>Send their frequency</h3><p>The studio puts your words inside a shareable link. Anyone you send it to can listen.</p></div></div>
        <div className="guide-step"><Icon name="phones"/><div><h3>They take it from here</h3><p>They tune the radio, wind through your memory, and stay on the same station until daybreak. Sound is optional.</p></div></div>
        <a className="btn primary" href="#studio">Enter the studio <Icon name="arrow" size={17}/></a>
      </div>
    </dialog>
  </div>
}
