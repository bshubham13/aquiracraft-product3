import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { paintLandscape } from './landscape'
import { paintIndicators, paintRadio } from './radioPainter'

function drawToSize(canvas: HTMLCanvasElement, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const { width, height } = canvas.getBoundingClientRect()
  if (!width || !height) return
  const scale = Math.min(window.devicePixelRatio || 1, 2, 2600 / Math.max(width, height))
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const g = canvas.getContext('2d')
  if (!g) return
  g.scale(canvas.width / width, canvas.height / height)
  draw(g, width, height)
}

export function Landscape({ dawn }: { dawn?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const morning = useRef<HTMLCanvasElement>(null)
  const changes = dawn !== undefined
  useLayoutEffect(() => {
    const canvas = ref.current!
    const draw = () => {
      drawToSize(canvas, (g, w, h) => paintLandscape(g, w, h, 0, w < 720))
      if (morning.current) drawToSize(morning.current, (g, w, h) => paintLandscape(g, w, h, 1, w < 720))
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [changes])
  return <div className="landscape" aria-hidden="true"><canvas ref={ref} />{changes && <canvas ref={morning} className="morning-sky" style={{ opacity: dawn }}/>}<div className="sky-grain" /></div>
}

type Knob = { type: 'tuning' | 'static'; value: number; change: (value: number) => void }

function DraggableKnob({ type, value, change }: Knob) {
  const drag = useRef<{ id: number; x: number; y: number; value: number } | null>(null)
  const isTuner = type === 'tuning'
  const min = isTuner ? 88 : 0, max = isTuner ? 108 : 100, step = isTuner ? .1 : 5
  const adjust = useCallback((v: number) => change(Number(Math.min(max, Math.max(min, Math.round(v / step) * step)).toFixed(1))), [change, max, min, step])
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const origin = drag.current
      if (origin?.id !== e.pointerId) return
      const distance = e.clientX - origin.x + origin.y - e.clientY
      adjust(origin.value + distance * (max - min) / 230)
    }
    const end = (e: PointerEvent) => { if (drag.current?.id === e.pointerId) drag.current = null }
    const blur = () => { drag.current = null }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      window.removeEventListener('blur', blur)
    }
  }, [adjust, min, max])
  return <div className={`physical-knob ${type}-knob`} role="slider" tabIndex={0}
    aria-label={isTuner ? 'Radio tuning knob' : 'Radio static knob'} aria-valuemin={min} aria-valuemax={max}
    aria-valuenow={value} aria-valuetext={isTuner ? `${value.toFixed(1)} megahertz` : `${value} percent static`}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, value }
      e.currentTarget.focus({ preventScroll: true })
    }}
    onKeyDown={e => {
      const positions: Record<string, number> = { Home: min, End: max, ArrowRight: value + step, ArrowUp: value + step, ArrowLeft: value - step, ArrowDown: value - step }
      if (e.key in positions) { e.preventDefault(); adjust(positions[e.key]) }
    }}
  />
}

type RadioProps = { frequency?: number; lit?: boolean; onUse?: () => void; actionLabel?: string; knob?: Knob }

export function Radio({ frequency = 96.8, lit = true, onUse, actionLabel, knob }: RadioProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const volume = knob?.type === 'static' ? knob.value / 100 : lit ? .28 : 0
  const dial = useRef({ frequency, volume })
  const repaint = useRef<(() => void) | null>(null)
  useLayoutEffect(() => {
    dial.current = { frequency, volume }
    repaint.current?.()
  }, [frequency, volume])
  useLayoutEffect(() => {
    const canvas = ref.current!
    const shell = document.createElement('canvas')
    const drawControls = () => {
      const g = canvas.getContext('2d')
      if (!g || !shell.width || !shell.height) return
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, canvas.width, canvas.height)
      g.drawImage(shell, 0, 0)
      g.scale(canvas.width / 610, canvas.height / 412)
      paintIndicators(g, dial.current.frequency, dial.current.volume)
    }
    // Only the needle and knob indicators move while someone is tuning.
    const draw = () => drawToSize(canvas, () => {
      shell.width = canvas.width
      shell.height = canvas.height
      const g = shell.getContext('2d')
      if (!g) return
      g.scale(shell.width / 610, shell.height / 412)
      paintRadio(g, 96.8, lit, false)
      drawControls()
    })
    repaint.current = drawControls
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => { observer.disconnect(); repaint.current = null }
  }, [lit])
  return <div className="radio-figure">
    <canvas ref={ref} role="img" aria-label={`An ivory portable radio with a stitched leather handle and an amber dial at ${frequency.toFixed(1)} MHz`}/>
    {onUse && !knob && <button className="radio-hit" type="button" aria-label={actionLabel} onClick={onUse}/>}
    {knob && <DraggableKnob {...knob}/>}
  </div>
}
