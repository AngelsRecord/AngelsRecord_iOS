import type { Show } from '../types'
import type { Player } from '../hooks/usePlayer'
import { formatDate } from '../lib/format'
import { ForwardIcon, PauseIcon, PlayIcon } from './Icons'

interface Props {
  show: Show
  player: Player
  onOpen: () => void
}

export function MiniPlayer({ show, player, onOpen }: Props) {
  const ep = player.current
  if (!ep) return null
  const progress = player.duration ? Math.min(1, player.time / player.duration) : 0

  return (
    <div className="mini" role="region" aria-label="미니 플레이어">
      <button className="mini-open" onClick={onOpen} aria-label="플레이어 열기">
        <img className="mini-cover" src={show.cover} alt="" width={44} height={44} />
        <span className="mini-text">
          <span className="mini-title">{player.isLoading && !player.isPlaying ? '로드 중...' : ep.title}</span>
          {ep.date && <span className="mini-date">{formatDate(ep.date)}</span>}
        </span>
      </button>
      <button
        className={`icon-btn mini-play ${player.isLoading ? 'is-loading' : ''}`}
        onClick={player.toggle}
        aria-label={player.isPlaying ? '일시정지' : '재생'}
      >
        {player.isPlaying ? <PauseIcon size={22} /> : <PlayIcon size={22} />}
      </button>
      <button
        className="icon-btn mini-next"
        onClick={player.next}
        disabled={!player.hasNext}
        aria-label="다음 에피소드"
      >
        <ForwardIcon size={24} />
      </button>
      <div className="mini-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
    </div>
  )
}
