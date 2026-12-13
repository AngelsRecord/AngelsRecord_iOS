export interface Episode {
  /** R2에 올라간 파일 이름 (고유 키로 사용) */
  file: string
  title: string
  description: string
  /** YYYY-MM-DD, 비어 있으면 날짜 표시 안 함 */
  date: string
  /** 초 단위 */
  duration: number
  bytes: number
  /** 오디오 전체 URL */
  url: string
}

export interface Show {
  title: string
  author: string
  description: string
  cover: string
  episodes: Episode[]
}
