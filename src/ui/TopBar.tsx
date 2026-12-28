import { EMOTIONS } from '../data/emotions'
import { useCompanion } from '../store/companion'
import { Face, Icon } from './Icons'

export function TopBar({ still, toggle }: { still: boolean; toggle: () => void }) {
  const emotion = useCompanion(s => s.emotion)
  const motionLabel = still ? '播放动画' : '暂停动画'

  return (
    <header className="topbar">
      <h1 className="brand">
        <svg width="50" height="44" viewBox="0 0 50 44" fill="none" aria-hidden="true">
          <circle cx="25" cy="22" r="17.5" fill="currentColor" />
          <path d="M8 22Q-9 43 26 30T43 13" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M8 33Q22 35 42 21" stroke="#a4dfff" strokeWidth="2.3" />
          <path d="M20 17v5m10-5v5" stroke="white" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="43" cy="5" r="3" fill="#3777f6" />
        </svg>
        NOVA <span>情绪工作台</span>
      </h1>
      <div className="topbar__tools">
        <div role="status" className="mood-status">
          <Face emotion={emotion} size={22} />
          <span>当前心情</span>
          <strong>{EMOTIONS[emotion].label}</strong>
        </div>
        <button type="button" title={motionLabel} aria-label={motionLabel} onClick={toggle}>
          <Icon name={still ? 'play' : 'pause'} />
        </button>
      </div>
    </header>
  )
}
