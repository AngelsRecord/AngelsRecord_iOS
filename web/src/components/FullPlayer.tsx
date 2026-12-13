import { useEffect, useRef, useState } from 'react'
import type { Episode, Show } from '../types'
import { RATES, type Player } from '../hooks/usePlayer'
import { formatDate, formatTime } from '../lib/format'
import { Marquee } from './Marquee'
import { Slider } from './Slider'
import {
  AirPlayIcon,
  Back15Icon,
  CheckIcon,
  EllipsisIcon,
  Forward30Icon,
  ListIcon,
  PauseIcon,
  PlayIcon,
  SpeakerHighIcon,
  SpeakerLowIcon,
} from './Icons'

interface Props {
  open: boolean
  onClose: () => void
  show: Show
  queue: Episode[]
  player: Player
}

export function FullPlayer({ open, onClose, show, queue, player }: Props) {
  const [showList, setShowList] = useState(false)
  const [rateMenu, setRateOpen] = useState(false)
  const [preview, setPreview] = useState<number | null>(null)
  const [dragY, setDragY] = useState(0)
  const sheet = useRef<HTMLDivElement>(null)
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null)

  const ep = player.current
  const rateOpen = rateMenu && open

  // 열려 있는 동안 뒤 페이지 스크롤 막기
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    sheet.current?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  // 아래로 끌어서 닫기 (원본 앱: 150pt 넘게 끌면 닫힘)
  const onTouchStart = (e: React.TouchEvent) => {
    // 메뉴·버튼 위에서 시작한 터치는 드래그로 보지 않음
    if ((e.target as HTMLElement).closest('.rate-wrap')) return
    drag.current = { y: e.touches[0].clientY, t: Date.now(), dy: 0 }
  }
  const onTouchMove = (e: React.TouchEvent) => {
    if (!drag.current) return
    const dy = Math.max(0, e.touches[0].clientY - drag.current.y)
    drag.current.dy = dy
    setDragY(dy)
  }
  const onTouchEnd = () => {
    if (!drag.current) return
    const { dy, t } = drag.current
    const velocity = dy / Math.max(1, Date.now() - t)
    drag.current = null
    if (dy > 150 || (dy > 60 && velocity > 0.6)) onClose()
    setDragY(0)
  }

  const shownTime = preview ?? player.time
  const remaining = Math.max(0, player.duration - shownTime)

  return (
    <>
      <div className={`fp-backdrop ${open ? 'is-open' : ''}`} onClick={onClose} aria-hidden="true" />
      <div
        ref={sheet}
        className={`fp ${open ? 'is-open' : ''} ${showList ? 'is-list' : ''} ${dragY ? 'is-dragging' : ''}`}
        style={dragY ? { transform: `translateY(${dragY}px)` } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label="재생 중"
        aria-hidden={!open}
        tabIndex={-1}
        inert={!open}
      >
        <div
          className="fp-top"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchEnd}
        >
          <button className="fp-grabber" onClick={onClose} aria-label="플레이어 닫기">
            <span />
          </button>

          <div className="fp-head">
            <div className="fp-art-wrap">
              <img
                className={`fp-art ${player.isPlaying ? 'is-playing' : ''}`}
                src={show.cover}
                alt=""
                draggable={false}
              />
            </div>

            <div className="fp-meta">
              {ep?.date && <span className="fp-date">{formatDate(ep.date)}</span>}
              <div className="fp-meta-row">
                <div className="fp-meta-text">
                  <Marquee className="fp-title" text={ep ? ep.title : ''} />
                  <span className="fp-author">{show.author}</span>
                </div>
                <div className="rate-wrap">
                  <button
                    className="chip-btn"
                    onClick={() => setRateOpen((v) => !v)}
                    aria-label={`재생 속도 ${player.rate}배`}
                    aria-expanded={rateOpen}
                  >
                    {player.rate === 1 ? <EllipsisIcon size={18} /> : <span className="rate-label">{player.rate}×</span>}
                  </button>
                  {rateOpen && (
                    <>
                      <div className="menu-scrim" onClick={() => setRateOpen(false)} />
                      <ul className="menu" role="menu">
                        <li className="menu-heading">재생 속도</li>
                        {RATES.map((r) => (
                          <li key={r}>
                            <button
                              role="menuitemradio"
                              aria-checked={player.rate === r}
                              onClick={() => {
                                player.setRate(r)
                                setRateOpen(false)
                              }}
                            >
                              <span className="menu-check">{player.rate === r && <CheckIcon />}</span>
                              {r}x
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {showList && (
          <Playlist queue={queue} currentFile={ep?.file ?? null} onPick={player.playEpisode} />
        )}

        <div className="fp-controls">
          <div className="fp-progress">
            <Slider
              label="재생 위치"
              value={player.time}
              max={player.duration}
              onPreview={setPreview}
              onCommit={player.seek}
              disabled={!player.duration}
            />
            <div className="fp-times">
              <span>{formatTime(shownTime)}</span>
              <span>-{formatTime(remaining)}</span>
            </div>
          </div>

          <div className="fp-transport">
            <button className="icon-btn" onClick={() => player.skip(-15)} aria-label="15초 뒤로">
              <Back15Icon size={34} />
            </button>
            <button
              className={`icon-btn fp-play ${player.isLoading ? 'is-loading' : ''}`}
              onClick={player.toggle}
              aria-label={player.isPlaying ? '일시정지' : '재생'}
            >
              {player.isPlaying ? <PauseIcon size={52} /> : <PlayIcon size={52} />}
            </button>
            <button className="icon-btn" onClick={() => player.skip(30)} aria-label="30초 앞으로">
              <Forward30Icon size={34} />
            </button>
          </div>

          {player.canSetVolume && (
            <div className="fp-volume">
              <SpeakerLowIcon />
              <Slider label="볼륨" value={player.volume} max={1} onCommit={player.setVolume} onPreview={(v) => v != null && player.setVolume(v)} />
              <SpeakerHighIcon />
            </div>
          )}

          <div className="fp-bottom">
            <button
              className="icon-btn"
              onClick={player.showAirplayPicker}
              aria-label="AirPlay"
              style={{ visibility: player.airplayAvailable ? 'visible' : 'hidden' }}
            >
              <AirPlayIcon />
            </button>
            <button
              className={`icon-btn fp-list-btn ${showList ? 'is-on' : ''}`}
              onClick={() => setShowList((v) => !v)}
              aria-label="재생 목록"
              aria-pressed={showList}
            >
              <ListIcon />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function Playlist({
  queue,
  currentFile,
  onPick,
}: {
  queue: Episode[]
  currentFile: string | null
  onPick: (file: string) => void
}) {
  const list = useRef<HTMLOListElement>(null)

  // 원본 PlaylistPanelView처럼 현재 회차로 자동 정렬
  useEffect(() => {
    list.current?.querySelector('.is-current')?.scrollIntoView({ block: 'center' })
  }, [currentFile])

  return (
    <div className="playlist">
      <h2 className="playlist-heading">재생 목록</h2>
      <ol ref={list}>
        {queue.map((ep) => {
          const current = ep.file === currentFile
          return (
            <li key={ep.file} className={current ? 'is-current' : ''}>
              <button onClick={() => onPick(ep.file)} aria-current={current ? 'true' : undefined}>
                <span className="pl-title">{ep.title}</span>
                {ep.date && <span className="pl-date">{formatDate(ep.date)}</span>}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
