import type { ReactNode } from 'react'
import { CanvasCreature } from '../scene/CanvasCreature'
import { RobotStage } from '../scene/RobotStage'
import { useCompanion, type QuickAction } from '../store/companion'
import { MonitorConsole } from './MonitorConsole'
import { SpeechBubble } from './SpeechBubble'
import './scene.css'

function Projector({ side, children }: { side: 'left' | 'right'; children: ReactNode }) {
  const quick = useCompanion(s => s.quick)
  const emotion = useCompanion(s => s.emotion)
  const action: QuickAction = side === 'left' ? 'pat' : 'praise'
  const label = side === 'left' ? '摸摸 NOVA 的头' : '夸夸 UNIT-07'

  return (
    <div className={`projector projector--${side}`}>
      <SpeechBubble side={side} />
      <div className="orb">
        <div className="orb__stars" />
        <div className="orb__floor" />
        <div className="orb__beam" />
        <div className="orb__character" aria-hidden="true">{children}</div>
        <div className="orb__glass" />
        <div className="orb__wave" key={emotion} />
        <button className="orb__touch" type="button" onClick={() => quick(action)} title={label} aria-label={label} />
      </div>
      <div className="pedestal" aria-hidden="true">
        <span>{side === 'left' ? 'NOVA' : 'UNIT-07'}</span>
      </div>
    </div>
  )
}

export function DeskScene({ still }: { still: boolean }) {
  return (
    <>
      <div className="window" aria-hidden="true">
        <div className="sky" />
        <div className="balloon" />
        <div className="window__frame" />
      </div>
      <div className="desk" aria-hidden="true">
        <div className="plant" />
        <div className="coffee"><i /><i /><i /></div>
        <div className="journal" />
      </div>
      <div className="diorama">
        <Projector side="left"><CanvasCreature still={still} /></Projector>
        <Projector side="right"><RobotStage still={still} /></Projector>
        <MonitorConsole />
      </div>
    </>
  )
}
