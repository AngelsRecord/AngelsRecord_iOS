import { useEffect, useMemo, useState } from 'react'
import type { Episode, Show } from './types'
import { usePlayer } from './hooks/usePlayer'
import { Home } from './components/Home'
import { MiniPlayer } from './components/MiniPlayer'
import { FullPlayer } from './components/FullPlayer'
import { DesktopBar } from './components/DesktopBar'
import { QueuePanel } from './components/QueuePanel'
import { DESKTOP_QUERY, useMediaQuery } from './hooks/useMediaQuery'

/** 날짜가 모두 있으면 날짜순, 아니면 episodes.json 순서(= 회차순)를 따른다 */
function toQueue(episodes: Episode[]): Episode[] {
  if (episodes.length && episodes.every((e) => e.date)) {
    return [...episodes].sort((a, b) => a.date.localeCompare(b.date))
  }
  return episodes
}

export default function App() {
  const [show, setShow] = useState<Show | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [playerOpen, setPlayerOpen] = useState(false)
  const [queueOpen, setQueueOpen] = useState(false)
  const isDesktop = useMediaQuery(DESKTOP_QUERY)

  useEffect(() => {
    fetch('/episodes.json', { cache: 'no-cache' })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json() as Promise<Show>
      })
      .then((data) => {
        setShow(data)
        document.title = data.title
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  const queue = useMemo(() => toQueue(show?.episodes ?? []), [show])
  const newestFirst = useMemo(() => [...queue].reverse(), [queue])
  const player = usePlayer(show, queue)

  // 맥에서 쓰는 키보드 단축키
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [role="slider"]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === ' ' && !t.closest('button')) {
        e.preventDefault()
        player.toggle()
      } else if (e.key === 'ArrowLeft') player.skip(-15)
      else if (e.key === 'ArrowRight') player.skip(30)
      else if (e.key === 'Escape') {
        setPlayerOpen(false)
        setQueueOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [player])

  if (error) {
    return (
      <div className="state">
        <p>에피소드 목록을 불러오지 못했어요.</p>
        <p className="state-sub">{error}</p>
        <button className="hero-play" onClick={() => location.reload()}>
          다시 시도
        </button>
      </div>
    )
  }

  if (!show) {
    return <div className="state state-sub">에피소드 불러오는 중...</div>
  }

  return (
    <div
      className={`app ${isDesktop ? 'is-desktop has-bar' : player.current ? 'has-mini' : ''} ${
        isDesktop && queueOpen ? 'has-queue' : ''
      }`}
    >
      <Home
        show={show}
        episodes={newestFirst}
        currentFile={player.current?.file ?? null}
        isPlaying={player.isPlaying}
        onPlay={(file) => {
          player.playEpisode(file)
        }}
      />
      {isDesktop ? (
        <>
          <DesktopBar
            show={show}
            player={player}
            queueOpen={queueOpen}
            onToggleQueue={() => setQueueOpen((v) => !v)}
            onOpenPlayer={() => setPlayerOpen(true)}
          />
          <QueuePanel
            open={queueOpen}
            queue={queue}
            currentFile={player.current?.file ?? null}
            onPick={player.playEpisode}
            onClose={() => setQueueOpen(false)}
          />
        </>
      ) : (
        <MiniPlayer show={show} player={player} onOpen={() => setPlayerOpen(true)} />
      )}
      <FullPlayer
        open={playerOpen && !!player.current}
        onClose={() => setPlayerOpen(false)}
        show={show}
        queue={queue}
        player={player}
      />
    </div>
  )
}
