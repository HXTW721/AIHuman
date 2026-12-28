import { useEffect, useState, type CSSProperties } from 'react'
import { EMOTIONS } from './data/emotions'
import { mood } from './mood'
import { MoodDriver } from './MoodDriver'
import { useCompanion } from './store/companion'
import { DeskScene } from './ui/DeskScene'
import { Dock } from './ui/Dock'
import { TopBar } from './ui/TopBar'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

export default function App() {
  const emotion = useCompanion(s => s.emotion)
  const tint = useCompanion(s => s.tint)
  const light = useCompanion(s => s.light)
  const [still, setStill] = useState(reducedMotion.matches)
  const { theme } = EMOTIONS[emotion]

  useEffect(() => {
    const sync = () => setStill(reducedMotion.matches)
    reducedMotion.addEventListener('change', sync)
    return () => reducedMotion.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (still) return
    const onMove = (e: PointerEvent) => {
      mood.pointer.x = (e.clientX / window.innerWidth - 0.5) * 2
      mood.pointer.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    const reset = () => { mood.pointer.x = mood.pointer.y = 0 }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', reset)
    return () => {
      reset()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', reset)
    }
  }, [still])

  useEffect(() => {
    const timer = setTimeout(() => {
      const { logs, say } = useCompanion.getState()
      if (logs.length === 1) say('嗨，我是 NOVA。今天想怎么过？', false, '连接已建立。请开始。')
    }, 900)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main className="app-shell" data-still={still} style={{
      '--glow': theme.glow,
      '--accent': theme.accent,
      '--scene-glow': tint ?? theme.glow,
      '--light': light,
    } as CSSProperties}>
      <MoodDriver still={still} />
      <a href="#message" className="skip-link">跳到对话框</a>
      <TopBar still={still} toggle={() => setStill(!still)} />
      <DeskScene still={still} />
      <Dock />
    </main>
  )
}
