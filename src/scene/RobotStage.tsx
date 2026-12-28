import { Component, lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { useCompanion } from '../store/companion'
import { EMOTIONS } from '../data/emotions'

type StageProps = { still: boolean }

// lazy 缓存探测结果；不支持 WebGL 2 时跳过渲染器和模型下载。
const RobotScene = lazy<ComponentType<StageProps>>(async () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return { default: RobotSilhouette }
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    return { default: RobotSilhouette }
  }
  return import('./RobotScene')
})

// 无 WebGL 或模型加载失败时，用同一副面板显示情绪，而非留下一个空球。
function RobotSilhouette() {
  const emotion = useCompanion(s => s.emotion)
  const eyes = EMOTIONS[emotion].eye
  const sleepy = eyes === 'sleepy' || eyes === 'bored'
  const angle = eyes === 'angry' ? 30 : eyes === 'sad' ? -25 : 0
  return (
    <svg viewBox="0 0 200 200" className="robot-poster" aria-hidden="true">
      <g fill="#ffc05b" stroke="#533f38" strokeWidth="2">
        <rect x="75" y="103" width="50" height="45" rx="17" />
        <rect x="55" y="107" width="16" height="38" rx="8" transform="rotate(15 63 126)" />
        <rect x="129" y="107" width="16" height="38" rx="8" transform="rotate(-15 137 126)" />
        <rect x="73" y="145" width="23" height="16" rx="6" />
        <rect x="104" y="145" width="23" height="16" rx="6" />
        <rect x="48" y="42" width="104" height="66" rx="26" />
      </g>
      <rect fill="#172841" x="57" y="54" width="86" height="45" rx="19" />
      <g fill="var(--accent)">
        <circle cx="100" cy="127" r="8" />
        {[81, 119].map(x => <ellipse key={x} cx={x} cy="76" rx={sleepy ? 10 : 6} ry={sleepy ? 2 : 11}
          transform={`rotate(${x < 100 ? -angle : angle} ${x} 76)`} />)}
      </g>
    </svg>
  )
}

class ModelBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <RobotSilhouette /> : this.props.children }
}

export function RobotStage({ still }: StageProps) {
  return (
    <ModelBoundary>
      <Suspense fallback={<RobotSilhouette />}>
        <RobotScene still={still} />
      </Suspense>
    </ModelBoundary>
  )
}
