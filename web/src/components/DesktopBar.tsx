import { useState } from 'react'
import type { Show } from '../types'
import type { Player } from '../hooks/usePlayer'
import { formatDate, formatTime } from '../lib/format'
import { Marquee } from './Marquee'
import { Slider } from './Slider'
import { RateMenu } from './RateMenu'
import {
  AirPlayIcon,
  Back15Icon,
  ForwardIcon,
  Forward30Icon,
  ListIcon,
  PauseIcon,
  PlayIcon,
  SpeakerHighIcon,
  SpeakerLowIcon,
} from './Icons'

interface Props {
  show: Show
  player: Player
  queueOpen: boolean
  onToggleQueue: () => void
  onOpenPlayer: () => void
}

/** PC 하단 재생 바 (맥 Apple Music / Podcasts 앱 상단 컨트롤 바를 아래로 옮긴 형태) */
export function DesktopBar({ show, player, queueOpen, onToggleQueue, onOpenPlayer }: Props) {
  const [preview, setPreview] = useState<number | null>(null)
  const ep = player.current
  const shown = preview ?? player.time
  const disabled = !ep

  return (
    <div className="dbar" role="region" aria-label="재생 컨트롤">
      <div className="dbar-now">
        {ep ? (
          <button className="dbar-now-btn" onClick={onOpenPlayer} title="크게 보기">
            <img className="dbar-cover" src={show.cover} alt="" width={52} height={52} />
            <span className="dbar-text">
              <Marquee className="dbar-title" text={player.isLoading && !player.isPlaying ? '로드 중...' : ep.title} />
              <span className="dbar-sub">
                {show.author}
                {ep.date && ` · ${formatDate(ep.date)}`}
              </span>
            </span>
          </button>
        ) : (
          <span className="dbar-empty">에피소드를 선택하세요</span>
        )}
      </div>

      <div className="dbar-center">
        <div className="dbar-transport">
          <button className="icon-btn" onClick={() => player.skip(-15)} disabled={disabled} aria-label="15초 뒤로" title="15초 뒤로 (←)">
            <Back15Icon size={26} />
          </button>
          <button
            className={`icon-btn dbar-play ${player.isLoading ? 'is-loading' : ''}`}
            onClick={player.toggle}
            disabled={disabled}
            aria-label={player.isPlaying ? '일시정지' : '재생'}
            title={player.isPlaying ? '일시정지 (Space)' : '재생 (Space)'}
          >
            {player.isPlaying ? <PauseIcon size={26} /> : <PlayIcon size={26} />}
          </button>
          <button className="icon-btn" onClick={() => player.skip(30)} disabled={disabled} aria-label="30초 앞으로" title="30초 앞으로 (→)">
            <Forward30Icon size={26} />
          </button>
          <button className="icon-btn" onClick={player.next} disabled={!player.hasNext} aria-label="다음 에피소드" title="다음 에피소드">
            <ForwardIcon size={22} />
          </button>
        </div>
        <div className="dbar-progress">
          <span className="dbar-time">{formatTime(shown)}</span>
          <Slider
            label="재생 위치"
            value={player.time}
            max={player.duration}
            onPreview={setPreview}
            onCommit={player.seek}
            disabled={!player.duration}
          />
          <span className="dbar-time">-{formatTime(Math.max(0, player.duration - shown))}</span>
        </div>
      </div>

      <div className="dbar-right">
        <RateMenu rate={player.rate} onChange={player.setRate} placement="above" alwaysShowRate />
        {player.canSetVolume && (
          <div className="dbar-volume">
            <button
              className="icon-btn"
              onClick={() => player.setVolume(player.volume > 0 ? 0 : 1)}
              aria-label={player.volume > 0 ? '음소거' : '음소거 해제'}
            >
              {player.volume > 0 ? <SpeakerHighIcon size={18} /> : <SpeakerLowIcon size={18} />}
            </button>
            <Slider
              label="볼륨"
              value={player.volume}
              max={1}
              onCommit={player.setVolume}
              onPreview={(v) => v != null && player.setVolume(v)}
            />
          </div>
        )}
        {player.airplayAvailable && (
          <button className="icon-btn" onClick={player.showAirplayPicker} aria-label="AirPlay" title="AirPlay">
            <AirPlayIcon size={20} />
          </button>
        )}
        <button
          className={`icon-btn dbar-queue ${queueOpen ? 'is-on' : ''}`}
          onClick={onToggleQueue}
          aria-label="재생 목록"
          aria-pressed={queueOpen}
          title="재생 목록"
        >
          <ListIcon size={20} />
        </button>
      </div>
    </div>
  )
}
