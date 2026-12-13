import { useLayoutEffect, useRef, useState } from 'react'

/** 원본 MarqueeText: 넘칠 때만 잠깐 멈췄다가 옆으로 흐르는 제목 */
export function Marquee({ text, className }: { text: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const measure = useRef<HTMLSpanElement>(null)
  const [overflow, setOverflow] = useState(0)

  useLayoutEffect(() => {
    const el = box.current
    const m = measure.current
    if (!el || !m) return
    const check = () => setOverflow(m.scrollWidth > el.clientWidth + 1 ? m.scrollWidth : 0)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [text])

  const gap = 48
  const style = overflow
    ? ({
        '--marquee-distance': `${overflow + gap}px`,
        '--marquee-duration': `${((overflow + gap) / 32 + 3).toFixed(1)}s`,
      } as React.CSSProperties)
    : undefined

  return (
    <div ref={box} className={`marquee ${overflow ? 'is-scrolling' : ''} ${className ?? ''}`} title={text}>
      <div className="marquee-track" style={style} key={text}>
        <span ref={measure}>{text}</span>
        {overflow > 0 && (
          <span aria-hidden="true" style={{ paddingLeft: gap }}>
            {text}
          </span>
        )}
      </div>
    </div>
  )
}
