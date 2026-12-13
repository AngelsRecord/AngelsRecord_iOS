export function formatDate(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return iso
  const md = `${d.getMonth() + 1}월 ${d.getDate()}일`
  return d.getFullYear() === new Date().getFullYear() ? md : `${d.getFullYear()}년 ${md}`
}

export function formatTime(t: number): string {
  if (!Number.isFinite(t) || t < 0) t = 0
  const s = Math.floor(t)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

export function formatDuration(t: number): string {
  if (!t) return ''
  const h = Math.floor(t / 3600)
  const m = Math.round((t % 3600) / 60)
  return h ? `${h}시간 ${m}분` : `${m}분`
}
