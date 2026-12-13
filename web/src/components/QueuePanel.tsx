import type { Episode } from '../types'
import { Playlist } from './FullPlayer'

interface Props {
  open: boolean
  queue: Episode[]
  currentFile: string | null
  onPick: (file: string) => void
  onClose: () => void
}

/** PC 오른쪽 재생 목록 패널 */
export function QueuePanel({ open, queue, currentFile, onPick, onClose }: Props) {
  return (
    <aside className={`queue ${open ? 'is-open' : ''}`} aria-label="재생 목록" aria-hidden={!open} inert={!open}>
      <button className="queue-close" onClick={onClose} aria-label="재생 목록 닫기">
        닫기
      </button>
      {open && <Playlist queue={queue} currentFile={currentFile} onPick={onPick} />}
    </aside>
  )
}
