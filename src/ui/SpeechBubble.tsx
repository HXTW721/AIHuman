import { useEffect, useState } from 'react'
import { useCompanion } from '../store/companion'

export function SpeechBubble({ side }: { side: 'left' | 'right' }) {
  const bubble = useCompanion(s => s.bubble)
  const text = side === 'left' ? bubble?.text : bubble?.robot
  const [last, setLast] = useState(bubble)

  // 退场时保留上一句话，避免文字消失后空壳才开始淡出。
  useEffect(() => {
    if (text) setLast(bubble)
  }, [bubble, text])

  const line = text ? bubble : last
  return (
    <div className={`speech ${text ? 'speech--visible' : ''}`} role="status" aria-live="polite">
      {line && <div key={line.id} className="speech__bubble" aria-hidden={!text}>
        <span className="sr-only">{line.system ? '系统' : side === 'left' ? 'NOVA' : 'UNIT-07'}：</span>
        <div className="speech__text" tabIndex={line.system && text ? 0 : undefined}>
          {side === 'left' ? line.text : line.robot}
        </div>
      </div>}
    </div>
  )
}
