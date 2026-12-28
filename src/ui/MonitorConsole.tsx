import { useRef, useState, type CSSProperties } from 'react'
import { EMOTIONS, EMOTION_ORDER } from '../data/emotions'
import { SCENE_TINTS, useCompanion } from '../store/companion'
import { Face, Icon } from './Icons'
import './monitor.css'

const sourceLabels = { user: '对话', quick: '互动', system: '系统', debug: '调试' }
const time = new Intl.DateTimeFormat('zh-CN', { timeStyle: 'medium', hour12: false })

function RouteDetails() {
  const status = useCompanion(s => s.llmStatus)
  const route = useCompanion(s => s.lastRoute)
  const summary = { idle: '模型待命', ok: '模型在线', fallback: '本地模式' }[status]

  return (
    <details className="route" onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false
    }} onKeyDown={e => {
      if (e.key === 'Escape' && e.currentTarget.open) {
        e.preventDefault()
        e.currentTarget.open = false
        e.currentTarget.querySelector('summary')?.focus()
      }
    }}>
      <summary data-state={status}>{summary}<Icon name="chevron" size={15} /></summary>
      <div className="route__body" tabIndex={0}>
        {status === 'fallback' && <p>决策模型暂不可用，已切换到本地规则。</p>}
        {route ? <>
          <strong>上次对话判定</strong>
          <p>“{route.text}”</p>
          <p>{EMOTIONS[route.emotion].label}，置信度 {route.score.toFixed(2)}</p>
          <code>{route.engine}</code>
          {route.tokens != null && <p>输入 {route.tokens} tokens，模型判定 {route.decisionMs ?? '—'} ms</p>}
          <p>往返 {route.ms.toFixed(0)} ms</p>
        </> : <p>发送消息后，可在这里查看判定引擎、置信度和耗时。</p>}
      </div>
    </details>
  )
}

function MoodControls() {
  const emotion = useCompanion(s => s.emotion)
  const forceEmotion = useCompanion(s => s.forceEmotion)
  const config = EMOTIONS[emotion]
  const meters: Array<[string, string, number]> = [
    ['愉悦度', 'Valence', config.valence],
    ['唤醒度', 'Arousal', config.arousal],
    ['能量值', 'Energy', config.energy],
  ]

  return (
    <section className="mood-controls" aria-label="情绪状态">
      <div className="readout">
        <div className="readout__face" key={emotion}><Face emotion={emotion} size={44} /></div>
        <div><strong>{config.label}</strong><code>{config.code}</code></div>
      </div>
      <table className="meters" aria-label="情绪参数，范围 0 到 1">
        <tbody>{meters.map(([label, name, value]) => (
          <tr key={name} title={`${name} · ${label} ${value.toFixed(2)} / 1`}>
            <th scope="row">{label}</th>
            <td><div className="meter-track"><i style={{ transform: `scaleX(${value})` }} /></div></td>
            <td>{value.toFixed(2)}</td>
          </tr>
        ))}</tbody>
      </table>
      <h3><Icon name="sliders" size={16} />切换情绪</h3>
      <div className="emotion-grid">
        {EMOTION_ORDER.map(key => (
          <button key={key} type="button" aria-pressed={key === emotion}
            title={EMOTIONS[key].desc} onClick={() => forceEmotion(key)}>
            <Face emotion={key} size={16} />{EMOTIONS[key].label}
          </button>
        ))}
      </div>
    </section>
  )
}

function Lighting() {
  const light = useCompanion(s => s.light)
  const tint = useCompanion(s => s.tint)
  const setLight = useCompanion(s => s.setLight)
  const setTint = useCompanion(s => s.setTint)

  return (
    <section className="lighting">
      <h3><Icon name="sun" size={17} />场景灯光<output>{light.toFixed(2)}</output></h3>
      <input type="range" min={0} max={1.4} step={0.01} value={light}
        onChange={e => setLight(Number(e.target.value))} aria-label="光强"
        style={{ '--level': `${(light / 1.4) * 100}%` } as CSSProperties} />
      <div className="tints" role="group" aria-label="场景灯光颜色">
        {SCENE_TINTS.map(t => (
          <button type="button" key={t.key} title={t.label} aria-label={`场景色：${t.label}`}
            aria-pressed={t.color === tint} onClick={() => setTint(t.color)}>
            {t.color ? <span style={{ background: t.color }}>
              {t.color === tint && <Icon name="check" size={14} />}
            </span> : '自动'}
          </button>
        ))}
      </div>
    </section>
  )
}

function EventLog() {
  const logs = useCompanion(s => s.logs)
  return (
    <section className="log-area">
      <h3><Icon name="logs" size={16} />事件日志<output>{logs.length}</output></h3>
      <div className="event-log" tabIndex={0} aria-label="事件日志" role="region">
        {logs.map(entry => (
          <div key={entry.id} className="event-log__row">
            <time>{time.format(entry.time)}</time>
            <span data-source={entry.source}>{sourceLabels[entry.source]}</span>
            <span>{entry.text}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function MonitorConsole() {
  const emotion = useCompanion(s => s.emotion)
  const sendSystem = useCompanion(s => s.sendSystem)
  const [message, setMessage] = useState('')
  const [expanded, setExpanded] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const expand = () => {
    setExpanded(true)
    dialog.current?.showModal()
  }
  const send = () => {
    if (!message.trim()) return
    sendSystem(message.trim())
    setMessage('')
  }

  const panel = (large: boolean) => (
    <div className="console">
      <div className="console__bar">
        <h2><Icon name="activity" size={20} />情绪监测</h2>
        <RouteDetails />
        <button type="button" aria-label={large ? '关闭调试台' : '放大调试台'}
          onClick={large ? () => dialog.current?.close() : expand}>
          <Icon name={large ? 'close' : 'expand'} />
        </button>
      </div>
      <div className="console__body">
        <MoodControls />
        <div className="console__tools">
          <Lighting />
          <section className="system">
            <h3><Icon name="terminal" size={16} />系统消息</h3>
            <div className="system__input">
              <input value={message} onChange={e => setMessage(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault()
                    send()
                  }
                }} placeholder="输入系统提示…" aria-label="系统提示内容" />
              <button type="button" disabled={!message.trim()} onClick={send}>发送</button>
            </div>
          </section>
          <EventLog />
        </div>
      </div>
    </div>
  )

  return (
    <>
      <div className="monitor">
        <div className="monitor__frame">
          {panel(false)}
          <div className="monitor__chin" aria-hidden="true">NOVA</div>
        </div>
        <div className="monitor__foot" aria-hidden="true" />
      </div>
      <button type="button" className="mini-monitor" onClick={expand} aria-label="打开调试台">
        <Icon name="activity" size={22} />
        <span>{EMOTIONS[emotion].desc}</span>
        调试台<Icon name="expand" size={16} />
      </button>
      <dialog ref={dialog} aria-label="情绪调试台" className="console-dialog" onClose={() => setExpanded(false)}>
        {expanded && panel(true)}
      </dialog>
    </>
  )
}
