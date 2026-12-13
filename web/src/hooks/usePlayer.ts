import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Episode, Show } from '../types'
import { keys, storage } from '../lib/storage'

export const RATES = [2, 1.75, 1.5, 1.25, 1, 0.75] as const

/** iOS 사파리는 audio.volume이 읽기 전용이라 볼륨 슬라이더를 숨긴다 */
function detectVolumeControl(): boolean {
  try {
    const a = new Audio()
    a.volume = 0.5
    return a.volume === 0.5
  } catch {
    return false
  }
}

/** 앱 전체에 플레이어는 하나뿐이라 오디오 요소도 하나만 만든다 */
const audio = new Audio()
audio.preload = 'metadata'

interface LoadOptions {
  autoplay: boolean
  startAt?: number
}

/**
 * 원본 앱의 AudioPlayerManager + PlayQueueManager 역할.
 * 큐는 에피소드 순서(오래된 것 → 최신) 그대로이고, '다음'은 그다음 회차.
 */
export function usePlayer(show: Show | null, queue: Episode[]) {

  const [index, setIndex] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [rate, setRateState] = useState(() => {
    const r = parseFloat(storage.get(keys.rate) ?? '1')
    return RATES.includes(r as (typeof RATES)[number]) ? r : 1
  })
  const [volume, setVolumeState] = useState(1)
  const [airplayAvailable, setAirplayAvailable] = useState(false)
  const [canSetVolume] = useState(detectVolumeControl)

  const current = index !== null ? (queue[index] ?? null) : null
  const hasNext = index !== null && index < queue.length - 1
  const hasPrev = index !== null && index > 0

  // 최신 값을 이벤트 핸들러에서 읽기 위한 ref
  const state = useRef({ index, queue, current, rate })
  useLayoutEffect(() => {
    state.current = { index, queue, current, rate }
  })

  const savePosition = useCallback(() => {
    const ep = state.current.current
    if (!ep || !Number.isFinite(audio.currentTime)) return
    storage.set(keys.position(ep.file), String(Math.floor(audio.currentTime)))
  }, [])

  const load = useCallback(
    (i: number, { autoplay, startAt }: LoadOptions) => {
      const ep = state.current.queue[i]
      if (!ep) return
      savePosition()
      setIndex(i)
      setTime(startAt ?? 0)
      setDuration(ep.duration || 0)
      storage.set(keys.last, ep.file)

      audio.src = ep.url
      audio.defaultPlaybackRate = state.current.rate
      audio.playbackRate = state.current.rate

      const saved = startAt ?? parseFloat(storage.get(keys.position(ep.file)) ?? '0')
      if (saved > 5) {
        audio.addEventListener(
          'loadedmetadata',
          () => {
            if (saved < audio.duration - 10) audio.currentTime = saved
          },
          { once: true },
        )
        setTime(saved)
      }
      if (autoplay) {
        setIsLoading(true)
        audio.play().catch(() => setIsLoading(false))
      }
    },
    [savePosition],
  )

  const playEpisode = useCallback(
    (file: string) => {
      const i = state.current.queue.findIndex((e) => e.file === file)
      if (i < 0) return
      if (i === state.current.index) {
        if (audio.paused) audio.play().catch(() => {})
        return
      }
      load(i, { autoplay: true })
    },
    [load],
  )

  const toggle = useCallback(() => {
    if (state.current.index === null) return
    if (audio.paused) audio.play().catch(() => {})
    else audio.pause()
  }, [])

  const skip = useCallback(
    (sec: number) => {
      const d = Number.isFinite(audio.duration) ? audio.duration : Infinity
      audio.currentTime = Math.max(0, Math.min(audio.currentTime + sec, d))
      setTime(audio.currentTime)
    },
    [],
  )

  const seek = useCallback(
    (t: number) => {
      audio.currentTime = t
      setTime(t)
    },
    [],
  )

  const next = useCallback(() => {
    const { index: i, queue: q } = state.current
    if (i !== null && i < q.length - 1) load(i + 1, { autoplay: true })
  }, [load])

  const prev = useCallback(() => {
    const { index: i } = state.current
    // 애플 뮤직처럼: 3초 넘게 들었으면 처음으로, 아니면 이전 회차
    if (audio.currentTime > 3 || i === null || i === 0) seek(0)
    else load(i - 1, { autoplay: true })
  }, [load, seek])

  const setRate = useCallback(
    (r: number) => {
      audio.defaultPlaybackRate = r
      audio.playbackRate = r
      setRateState(r)
      storage.set(keys.rate, String(r))
    },
    [],
  )

  const setVolume = useCallback(
    (v: number) => {
      audio.volume = v
      setVolumeState(v)
    },
    [],
  )

  const showAirplayPicker = useCallback(() => {
    const a = audio as HTMLAudioElement & { webkitShowPlaybackTargetPicker?: () => void }
    a.webkitShowPlaybackTargetPicker?.()
  }, [])

  // 오디오 이벤트 연결
  useEffect(() => {
    let raf = 0
    let lastSave = 0
    const tick = () => {
      setTime(audio.currentTime)
      if (Date.now() - lastSave > 5000) {
        lastSave = Date.now()
        savePosition()
      }
      raf = requestAnimationFrame(tick)
    }
    const onPlay = () => {
      setIsPlaying(true)
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    }
    const onPause = () => {
      setIsPlaying(false)
      setIsLoading(false)
      cancelAnimationFrame(raf)
      setTime(audio.currentTime)
      savePosition()
    }
    const onWaiting = () => setIsLoading(true)
    const onPlaying = () => setIsLoading(false)
    const onDuration = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration)
    }
    const onEnded = () => {
      const ep = state.current.current
      if (ep) storage.set(keys.position(ep.file), '0')
      const { index: i, queue: q } = state.current
      if (i !== null && i < q.length - 1) load(i + 1, { autoplay: true, startAt: 0 })
    }
    const onAirplay = (e: Event) => {
      setAirplayAvailable((e as Event & { availability?: string }).availability === 'available')
    }

    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('playing', onPlaying)
    audio.addEventListener('canplay', onPlaying)
    audio.addEventListener('durationchange', onDuration)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('webkitplaybacktargetavailabilitychanged', onAirplay)
    window.addEventListener('pagehide', savePosition)
    return () => {
      cancelAnimationFrame(raf)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('playing', onPlaying)
      audio.removeEventListener('canplay', onPlaying)
      audio.removeEventListener('durationchange', onDuration)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('webkitplaybacktargetavailabilitychanged', onAirplay)
      window.removeEventListener('pagehide', savePosition)
    }
  }, [load, savePosition])

  // 마지막으로 듣던 에피소드를 미니 플레이어에 복원 (원본 앱의 재생 상태 복원)
  const restored = useRef(false)
  useEffect(() => {
    if (restored.current || queue.length === 0) return
    restored.current = true
    const last = storage.get(keys.last)
    const i = last ? queue.findIndex((e) => e.file === last) : -1
    if (i >= 0) load(i, { autoplay: false })
  }, [queue, load])

  // 잠금화면 · 제어센터 · 블루투스 이어폰 컨트롤
  useEffect(() => {
    if (!('mediaSession' in navigator) || !current || !show) return
    const art = new URL(show.cover, location.href).href
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: show.author,
      album: show.title,
      artwork: [{ src: art, sizes: '800x800', type: 'image/jpeg' }],
    })
  }, [current, show])

  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    const ms = navigator.mediaSession
    const set = (a: MediaSessionAction, h: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(a, h)
      } catch {
        /* 지원 안 하는 액션 */
      }
    }
    set('play', () => audio.play())
    set('pause', () => audio.pause())
    set('seekbackward', (d) => skip(-(d.seekOffset ?? 15)))
    set('seekforward', (d) => skip(d.seekOffset ?? 30))
    set('seekto', (d) => d.seekTime != null && seek(d.seekTime))
    set('previoustrack', hasPrev ? prev : null)
    set('nexttrack', hasNext ? next : null)
  }, [skip, seek, next, prev, hasNext, hasPrev])

  useEffect(() => {
    if (!('mediaSession' in navigator) || !duration || !Number.isFinite(duration)) return
    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: rate,
        position: Math.min(time, duration),
      })
    } catch {
      /* 일부 브라우저 미지원 */
    }
    // time은 1초 단위로만 반영해도 충분
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration, rate, Math.floor(time / 5)])

  return {
    current,
    index,
    isPlaying,
    isLoading,
    time,
    duration,
    rate,
    volume,
    canSetVolume,
    airplayAvailable,
    hasNext,
    hasPrev,
    playEpisode,
    toggle,
    skip,
    seek,
    next,
    prev,
    setRate,
    setVolume,
    showAirplayPicker,
  }
}

export type Player = ReturnType<typeof usePlayer>
