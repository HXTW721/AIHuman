import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useCompanion, type QuickAction } from '../store/companion'
import { Icon } from './Icons'

const QUICK: Array<{ action: QuickAction; label: string }> = [
  { action: 'pat', label: '摸摸头' },
  { action: 'praise', label: '夸夸它' },
  { action: 'lull', label: '哄它睡觉' },
]

export function Dock() {
  const submitText = useCompanion(s => s.submitText)
  const previewText = useCompanion(s => s.previewText)
  const quick = useCompanion(s => s.quick)
  const [value, setValue] = useState('')
  const [sending, setSending] = useState(false)
  const typingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const composing = useRef(false)

  useEffect(() => () => clearTimeout(typingTimer.current), [])

  const onChange = (next: string) => {
    setValue(next)
    clearTimeout(typingTimer.current)
    if (!composing.current && next.trim().length >= 2) {
      typingTimer.current = setTimeout(() => previewText(next), 380)
    }
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const text = value.trim()
    if (!text || composing.current || sending) return
    clearTimeout(typingTimer.current)
    setSending(true)
    setValue('')
    try {
      await submitText(text)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="dock" aria-label="与伙伴对话">
      <form onSubmit={onSubmit} className="composer">
        <Icon name="chat" size={25} />
        <input
          id="message"
          value={value}
          onChange={e => onChange(e.target.value)}
          onCompositionStart={() => { composing.current = true }}
          onCompositionEnd={e => {
            composing.current = false
            onChange(e.currentTarget.value)
          }}
          placeholder={sending ? '正在听你说…' : '和它们说点什么…'}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="send"
          aria-label="和角色对话"
        />
        <button type="submit" disabled={!value.trim() || sending} aria-label={sending ? '正在发送' : '发送消息'}>
          {sending ? <span className="pending" /> : <Icon name="send" size={22} />}
        </button>
      </form>

      <div className="dock__actions" role="group" aria-label="快速互动">
        {QUICK.map(q => (
          <button key={q.action} type="button" className={`quick-action quick-action--${q.action}`}
            onClick={() => {
              clearTimeout(typingTimer.current)
              quick(q.action)
            }}>
            <Icon name={q.action} size={20} />{q.label}
          </button>
        ))}
      </div>
    </section>
  )
}
