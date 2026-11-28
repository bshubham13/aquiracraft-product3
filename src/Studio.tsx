import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { frequencyFor, limits, makeBroadcast, readDraft, saveDraft, shareLink } from './broadcast'
import type { Broadcast, Words } from './broadcast'
import { Footer, Header } from './Station'
import { Icon } from './Icon'
import { Journey } from './Journey'
import { Landscape, Radio } from './scene/Scene'

type Field = { key: keyof Words; label: string; hint: string; placeholder: string; optional?: boolean }
const steps: { tab: string; title: string; emphasis: string; intro: string; fields: Field[] }[] = [
  { tab: 'The two of you', title: 'Who’s', emphasis: 'listening?', intro: 'Set up a private station for the person on your mind.', fields: [
    { key: 'to', label: 'Their name', hint: 'What do you call them?', placeholder: 'A name or nickname' },
    { key: 'from', label: 'Your name', hint: 'How would you sign off?', placeholder: 'The voice behind the radio' },
  ] },
  { tab: 'On the air', title: 'Fill the', emphasis: 'airwaves.', intro: 'Small, specific things sound the most like you.', fields: [
    { key: 'memory', label: 'A moment you’d rewind', hint: 'They’ll wind a tape to uncover this memory.', placeholder: 'We missed the last bus and split those fries on the curb…' },
    { key: 'joke', label: 'Your station bulletin', hint: 'Slip an inside joke or a very unserious announcement onto the air.', placeholder: 'Breaking news from the kitchen…', optional: true },
    { key: 'miss', label: 'The little thing you miss', hint: 'This comes through when they turn down the static.', placeholder: 'The two taps on my wrist when you spot something…' },
  ] },
  { tab: 'Sign-off', title: 'Before', emphasis: 'daybreak.', intro: 'Leave them something to carry into the morning.', fields: [
    { key: 'note', label: 'Your late-night dedication', hint: 'A few words in your own voice. Your line breaks will carry through.', placeholder: 'I almost called you on the walk home today…' },
    { key: 'future', label: 'When you meet again', hint: 'A real plan or a small wish for the next time you’re together.', placeholder: 'Two coffees and the long way home.', optional: true },
  ] },
]

function Ready({ gift, url, edit }: { gift: Broadcast; url: string; edit: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState('')
  const freq = frequencyFor(gift.id).toFixed(1)
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link copied.')
    } catch {
      input.current?.focus(); input.current?.select()
      try { if (document.execCommand('copy')) { setStatus('Link copied.'); return } } catch { /* Keep the link selected for manual copying. */ }
      setStatus('The link is selected. Use your device’s copy command.')
    }
  }
  async function share() {
    try { await navigator.share({ title: 'Between Us FM', text: `A private broadcast for ${gift.to}.`, url }) }
    catch (error) { if (!(error instanceof Error && error.name === 'AbortError')) setStatus('Use Copy link to share this broadcast.') }
  }
  return <div className="ready-page"><Header home><button className="nav-link" onClick={edit}><Icon name="edit" size={15}/> Edit broadcast</button></Header>
    <main className="ready-stage"><Landscape/><div className="ready-layout wrap">
      <section className="ready-copy"><div className="hero-eyebrow"><span className="on-air"><i/> ON AIR</span><span className="eyebrow-divider"/>STUDIO SIGN-OFF</div>
        <h1>Your station<br/>is <em>ready.</em></h1>
        <p>Send this frequency to <bdi>{gift.to}</bdi>. Their broadcast opens straight from the link.</p>
        <label className="field-label" htmlFor="share-link">Their broadcast link</label>
        <div className="share-box"><Icon name="link" size={17}/><input id="share-link" ref={input} readOnly value={url} onFocus={e => e.target.select()} spellCheck={false}/><button onClick={copy}><Icon name="copy" size={16}/> Copy link</button></div>
        <div className="ready-actions"><a className="btn primary" href={url}>Open their broadcast <Icon name="arrow" size={17}/></a>{typeof navigator.share === 'function' && <button className="text-control" onClick={share}><Icon name="share" size={16}/> Share</button>}</div>
        <div className="status-text" role="status">{status}</div><p className="privacy-note">Anyone with this link can open the broadcast.</p>
      </section>
      <div className="hero-art"><Radio frequency={Number(freq)}/><div className="radio-caption"><span/><Icon name="signal" size={14}/> FM {freq} MHz</div></div>
    </div></main><Footer/></div>
}

export function Studio() {
  const [draft] = useState(readDraft)
  const [words, setWords] = useState(draft.words)
  const [step, setStep] = useState(draft.step)
  const [saved, setSaved] = useState(true)
  const [error, setError] = useState<{ key?: keyof Words; message: string } | null>(null)
  const [prepared, setPrepared] = useState<Broadcast | null>(null)
  const [previewing, setPreviewing] = useState(false)
  const [url, setUrl] = useState('')
  const [writing, setWriting] = useState<keyof Words>('to')
  const heading = useRef<HTMLHeadingElement>(null)
  const previewButton = useRef<HTMLButtonElement>(null)
  const section = steps[step]
  const monitorField = section.fields.find(field => field.key === writing) ?? section.fields[0]
  useEffect(() => { setSaved(saveDraft(words, step)) }, [words, step])

  function move(next: number) {
    setStep(next); setError(null)
    requestAnimationFrame(() => { heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }) })
  }
  function update(key: keyof Words, value: string) {
    setWords(prev => ({ ...prev, [key]: value })); setPrepared(null)
    if (error?.key === key) setError(null)
  }
  function validate(end: number) {
    for (let i = 0; i <= end; i++) {
      const bad = steps[i].fields.find(field => !field.optional && !words[field.key].trim())
      if (bad) {
        setStep(i)
        setError({ key: bad.key, message: `Add ${bad.label.toLowerCase()} to continue.` })
        requestAnimationFrame(() => document.getElementById(`field-${bad.key}`)?.focus())
        return false
      }
    }
    return true
  }
  function finish(preview: boolean) {
    if (!validate(steps.length - 1)) return
    try {
      const gift = prepared ?? makeBroadcast(words)
      setPrepared(gift)
      if (preview) setPreviewing(true)
      else setUrl(shareLink(gift))
      window.scrollTo({ top: 0, behavior: 'instant' })
    } catch { setError({ message: 'Your link could not be created. Shorten the longest field and try again.' }) }
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    if (step === 2) finish(false)
    else if (validate(step)) move(step + 1)
  }
  if (previewing && prepared) return <Journey gift={prepared} kind="preview" onExit={() => {
    setPreviewing(false)
    requestAnimationFrame(() => previewButton.current?.focus())
  }}/>
  if (url && prepared) return <Ready gift={prepared} url={url} edit={() => { setUrl(''); move(2) }}/>
  return <div className="studio-page"><Header home><a className="nav-link" href="#home"><Icon name="back" size={15}/> Station home</a></Header>
    <main className="studio-layout wrap"><section className="studio-form">
      <div className="studio-topline"><span className="micro copper"><Icon name="tower" size={16}/> BROADCAST STUDIO</span><span className="save-state"><i/>{saved ? 'Draft saved on this device' : 'Draft in this tab only'}</span></div>
      <nav className="stepper" aria-label="Studio steps">{steps.map((s, i) => <button key={s.tab} disabled={i > step} aria-current={i === step ? 'step' : undefined} className={i <= step ? 'available' : ''} onClick={() => move(i)}><small>{i < step ? <Icon name="check" size={13}/> : `0${i + 1}`}</small>{s.tab}</button>)}</nav>
      <h1 ref={heading} tabIndex={-1}>{section.title} <em>{section.emphasis}</em></h1><p className="studio-intro">{section.intro}</p>
      <form onSubmit={submit} noValidate>
        {section.fields.map(field => {
          const id = `field-${field.key}`, isName = field.key === 'to' || field.key === 'from'
          const attrs = { id, value: words[field.key], maxLength: limits[field.key], placeholder: field.placeholder, required: !field.optional, dir: 'auto', onFocus: () => setWriting(field.key), 'aria-invalid': error?.key === field.key || undefined, 'aria-describedby': `${id}-hint${error?.key === field.key ? ' studio-error' : ''}` }
          return <div className="studio-field" key={id}><div className="field-title"><label htmlFor={id}>{field.label}</label>{field.optional && <span>Optional</span>}</div>
            <p className="field-hint" id={`${id}-hint`}>{field.hint}</p>
            {isName ? <input {...attrs} autoComplete="off" onChange={e => update(field.key, e.target.value)}/> : <textarea {...attrs} rows={field.key === 'note' ? 5 : 3} onChange={e => update(field.key, e.target.value)}/>}
            {!isName && <small className="field-counter">{words[field.key].length} / {limits[field.key]}</small>}
          </div>
        })}
        {error && <p id="studio-error" className="form-error" role="alert">{error.message}</p>}
        <div className="studio-actions">{step > 0 && <button type="button" className="text-control" onClick={() => move(step - 1)}><Icon name="back" size={15}/> Back</button>}
          {step === 2 && <button type="button" ref={previewButton} className="btn secondary" onClick={() => finish(true)}><Icon name="play" size={14}/> Preview</button>}
          <button className="btn primary" type="submit">{step === 2 ? 'Create share link' : 'Continue'}<Icon name={step === 2 ? 'link' : 'arrow'} size={17}/></button></div>
        {step === 2 && <p className="privacy-note">Your words travel inside the link. Anyone who has it can tune in.</p>}
      </form>
    </section>
    <aside className="studio-monitor" aria-label="Station artwork preview"><div className="monitor-scene"><Landscape/><span className="monitor-bug"><i/> STUDIO MONITOR</span><Radio frequency={prepared ? frequencyFor(prepared.id) : 96.8}/></div>
      <div className="monitor-caption"><span className="micro copper">BETWEEN US FM</span><h2>{words.to.trim() ? <>For <em dir="auto">{words.to}</em></> : <>A station <em>for two.</em></>}</h2><p>{words.from.trim() ? <>Broadcasting from <bdi>{words.from}</bdi>.</> : 'Your dedication takes shape here.'}</p></div>
      {step > 0 && words[monitorField.key].trim() && <div className="monitor-excerpt"><span className="micro">{monitorField.label}</span><p dir="auto">{words[monitorField.key]}</p></div>}
    </aside></main><Footer/></div>
}
