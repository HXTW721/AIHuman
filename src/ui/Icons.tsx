import type { EmotionKey } from '../types'

const paths = {
  activity: 'M2 12h5l3-9 4 18 3-9h5',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  close: 'm6 6 12 12M18 6 6 18',
  pause: 'M8 5v14m8-14v14',
  play: 'M6 4v16l13-8Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19',
  logs: 'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  check: 'm5 12 4.5 4.5L19 7',
  chevron: 'm6 9 6 6 6-6',
  sliders: 'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  terminal: 'm4 6 6 6-6 6m9 0h7',
  chat: 'M21 11.5c0 4.6-4 8.2-9 8.2-1.4 0-2.8-.3-4-.8L3 21l1.2-4.9A7.7 7.7 0 0 1 3 11.5c0-4.6 4-8.3 9-8.3s9 3.7 9 8.3ZM8.8 10v1.5m6.4-1.5v1.5',
  send: 'M4 11.8 20.5 4 16 20l-4.5-6.5L4 11.8Zm7.5 1.7L20.5 4',
  pat: 'M6 12V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a6.8 6.8 0 0 1-12.4 3.9l-3-4.4c-1.3-2 1-3.9 2.6-2L8 15m12-11 1.5 1.5M20 1l2 1',
  praise: 'm12 2 3 6.4 7 1-5.1 5 .9 7-5.8-3.3-6 3.3 1-7L2 9.5l7-1Z',
  lull: 'M19.8 14.3A8.8 8.8 0 0 1 9.7 3.5a9 9 0 1 0 10.1 10.8ZM18 2v6m-3-3h6',
}

export function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={name === 'pause' ? 3.5 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

// 调试台上的表情与球里的眼睛、嘴形对应，颜色不是唯一的状态提示。
const expressions: Record<EmotionKey, string> = {
  idle: 'M8.5 10v1m7-1v1M9 14q3 3 6 0',
  happy: 'M6.5 11q2-4 4 0m3 0q2-4 4 0M8 14q4 6 8 0',
  shy: 'm7 8 3 2-3 2m10-4-3 2 3 2M11 15h2',
  sleepy: 'M6 10q2 2 4 0m4 0q2 2 4 0m-7 5q1-1 2 0',
  curious: 'M8 10v2m8-3v2m-5 5q1-2 3-1',
  sad: 'm7 11 2-1m6 0 2 1M9 16q3-3 6 0',
  angry: 'm6 9 4 2m4 0 4-2M9 16q3-3 6 0',
  surprised: 'M8 9v1m8-1v1m-2 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  thinking: 'M7 9v1m7-1v1m-4 5 4-1',
  bored: 'M6 11h4m4 0h4m-8 4h4',
  clingy: 'M8 9v2m8-2v2m-8 3q2 3 4 0 2 3 4 0',
}

export function Face({ emotion, size = 18 }: { emotion: EmotionKey; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity=".1" />
      <path d={expressions[emotion]} />
    </svg>
  )
}
