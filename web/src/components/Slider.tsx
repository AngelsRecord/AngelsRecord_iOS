import { useRef, useState } from 'react'

interface Props {
  value: number
  max: number
  /** 드래그 중 미리보기 값 (라벨 표시용) */
  onPreview?: (v: number | null) => void
  onCommit: (v: number) => void
  label: string
  className?: string
  disabled?: boolean
}

/** 애플 뮤직식 슬라이더: 손잡이 없이 트랙만, 잡으면 굵어짐 */
export function Slider({ value, max, onPreview, onCommit, label, className, disabled }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<number | null>(null)
  const safeMax = max > 0 ? max : 1
  const shown = drag ?? value
  const pct = Math.max(0, Math.min(1, shown / safeMax)) * 100

  const valueAt = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect()
    return Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * safeMax
  }

  const onDown = (e: React.PointerEvent) => {
    if (disabled) return
    ref.current!.setPointerCapture(e.pointerId)
    const v = valueAt(e.clientX)
    setDrag(v)
    onPreview?.(v)
  }
  const onMove = (e: React.PointerEvent) => {
    if (drag === null) return
    const v = valueAt(e.clientX)
    setDrag(v)
    onPreview?.(v)
  }
  const onUp = () => {
    if (drag === null) return
    onCommit(drag)
    setDrag(null)
    onPreview?.(null)
  }

  const onKey = (e: React.KeyboardEvent) => {
    const step = safeMax / 50
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onCommit(Math.min(safeMax, value + step))
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onCommit(Math.max(0, value - step))
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <div
      ref={ref}
      className={`slider ${drag !== null ? 'is-dragging' : ''} ${disabled ? 'is-disabled' : ''} ${className ?? ''}`}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(safeMax)}
      aria-valuenow={Math.round(shown)}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
    >
      <div className="slider-track">
        <div className="slider-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
