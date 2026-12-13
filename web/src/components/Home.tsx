import { useEffect, useRef, useState } from 'react'
import type { Episode, Show } from '../types'
import { formatDate, formatDuration } from '../lib/format'
import { PlayIcon } from './Icons'

interface Props {
  show: Show
  /** 최신 회차가 먼저 오는 표시용 목록 */
  episodes: Episode[]
  currentFile: string | null
  isPlaying: boolean
  onPlay: (file: string) => void
}

export function Home({ show, episodes, currentFile, isPlaying, onPlay }: Props) {
  const heroTitle = useRef<HTMLHeadingElement>(null)
  const [compact, setCompact] = useState(false)

  // 큰 제목이 화면 밖으로 나가면 상단 바에 작은 제목 표시 (애플 뮤직 내비게이션 바)
  useEffect(() => {
    const el = heroTitle.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting), {
      rootMargin: '-44px 0px 0px 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const latest = episodes[0]

  return (
    <div className="home">
      <div className={`navbar ${compact ? 'is-compact' : ''}`} aria-hidden={!compact}>
        <span className="navbar-title">{show.title}</span>
      </div>

      <header className="hero">
        <div className="hero-gradient" aria-hidden="true" />
        <img className="hero-cover" src={show.cover} alt={`${show.title} 커버`} width={200} height={200} />
        <h1 ref={heroTitle} className="hero-title">
          {show.title}
        </h1>
        <p className="hero-author">{show.author}</p>
        <button className="hero-play" onClick={() => latest && onPlay(latest.file)} disabled={!latest}>
          <PlayIcon size={16} />
          최신 에피소드
        </button>
        {show.description && <p className="hero-desc">{show.description}</p>}
      </header>

      <section className="episodes" aria-label="에피소드 목록">
        <h2 className="episodes-head">
          에피소드 <span>{episodes.length}개</span>
        </h2>
        {episodes.length === 0 && <p className="episodes-empty">아직 에피소드가 없어요.</p>}
        <ul>
          {episodes.map((ep) => {
            const active = ep.file === currentFile
            return (
              <li key={ep.file}>
                <button
                  className={`ep-row ${active ? 'is-active' : ''}`}
                  onClick={() => onPlay(ep.file)}
                  aria-current={active ? 'true' : undefined}
                >
                  {ep.date && <span className="ep-date">{formatDate(ep.date)}</span>}
                  <span className="ep-title">
                    {active && <NowPlayingBars playing={isPlaying} />}
                    {ep.title}
                  </span>
                  {ep.description && <span className="ep-desc">{ep.description}</span>}
                  {ep.duration > 0 && <span className="ep-meta">{formatDuration(ep.duration)}</span>}
                  <span className="ep-hover-play" aria-hidden="true">
                    <PlayIcon size={14} />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

function NowPlayingBars({ playing }: { playing: boolean }) {
  return (
    <span className={`np-bars ${playing ? 'is-playing' : ''}`} aria-label="재생 중">
      <i />
      <i />
      <i />
    </span>
  )
}
