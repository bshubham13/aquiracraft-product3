import type { CSSProperties } from 'react'

const paths = {
  air: <><path d="M4.8 6.4a8.4 8.4 0 0 0 0 11.2m14.4-11.2a8.4 8.4 0 0 1 0 11.2M8 9a4.5 4.5 0 0 0 0 6m8-6a4.5 4.5 0 0 1 0 6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></>,
  tower: <><path d="m8.5 21 3.5-11 3.5 11m-6-3h5M7.8 6.4a5.7 5.7 0 0 0 0 7.2m8.4-7.2a5.7 5.7 0 0 1 0 7.2M5.1 3.7a9.4 9.4 0 0 0 0 12.6M18.9 3.7a9.4 9.4 0 0 1 0 12.6"/><circle cx="12" cy="9.5" r="1.4" fill="currentColor"/></>,
  arrow: <><path d="M4 12h15m-5.5-5.5L19 12l-5.5 5.5"/></>,
  back: <><path d="M20 12H5m5.5-5.5L5 12l5.5 5.5"/></>,
  play: <path d="M7.5 4.8 19 12 7.5 19.2Z" fill="currentColor" stroke="none"/>,
  pause: <><path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z" fill="currentColor" stroke="none"/></>,
  sound: <><path d="m11 5-5 4H3v6h3l5 4zM15 8a5.5 5.5 0 0 1 0 8m3-11a9.5 9.5 0 0 1 0 14"/></>,
  mute: <><path d="m11 5-5 4H3v6h3l5 4zm5 5 4 4m0-4-4 4"/></>,
  phones: <><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="12" width="4.5" height="8" rx="2"/><rect x="16.5" y="12" width="4.5" height="8" rx="2"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  link: <><path d="m9 15 6-6m-5 0 2-2 2-2a4 4 0 0 1 6 6l-4 4m-2 0-2 2-2 2a4 4 0 0 1-6-6l4-4"/></>,
  copy: <><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
  check: <path d="m4 12 5 5L20 6"/>,
  rewind: <><path d="M11.5 6 4 12l7.5 6zm8.5 0-7.5 6 7.5 6z"/></>,
  edit: <><path d="m5 15 10-10 4 4L9 19l-5 1zM13 7l4 4"/></>,
  share: <><path d="M12 15V3m-4 4 4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></>,
  save: <><path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3"/></>,
  replay: <><path d="M4 6v5h5M5 10a7.5 7.5 0 1 1 .5 6"/></>,
  sun: <><circle cx="12" cy="13" r="4"/><path d="M2 18h20M12 3v3M4 8l2 2m14-2-2 2"/></>,
  signal: <><path d="M4 18v-3m5 3v-6m5 6V9m5 9V5"/></>,
  note: <><path d="M6 3h9l3 3v15H6zM9 10h6m-6 4h6m-6 3h3"/></>,
}

export function Icon({ name, size = 20, style }: { name: keyof typeof paths; size?: number; style?: CSSProperties }) {
  return <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={style}>{paths[name]}</svg>
}
