import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { demo, openBroadcast } from './broadcast'
import { Header, Home } from './Station'
import { Studio } from './Studio'
import { Journey } from './Journey'
import { Icon } from './Icon'
import { Landscape } from './scene/Scene'
import './App.css'

function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
const currentHash = () => window.location.hash

export default function App() {
  const hash = useSyncExternalStore(subscribe, currentHash)
  const gift = useMemo(() => openBroadcast(hash), [hash])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = hash === '#studio' ? 'Broadcast studio · Between Us FM' : gift ? `A broadcast for ${gift.to} · Between Us FM` : 'Between Us FM · AquiraCraft'
  }, [hash, gift])
  if (gift) return <Journey key={hash} gift={gift}/>
  if (hash === '#demo') return <Journey key="demo" gift={demo} kind="demo" onExit={() => { window.location.hash = 'home' }}/>
  if (hash === '#studio') return <Studio/>
  if (hash && hash !== '#home') return <div className="error-page"><Header/><main><Landscape/><div className="error-copy wrap"><span className="micro copper"><Icon name="tower" size={17}/> BETWEEN US FM</span><h1>A break in<br/>the <em>signal.</em></h1><p>This broadcast link is incomplete or uses a format this station can’t read. Ask the sender to copy the full original link and send it again.</p><a href="#home" className="btn secondary">Station home <Icon name="arrow" size={16}/></a></div></main></div>
  return <Home/>
}
