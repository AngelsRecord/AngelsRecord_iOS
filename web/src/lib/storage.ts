// 사파리 개인정보 보호 모드 등에서 localStorage가 막혀 있어도 앱이 죽지 않도록 감싼다
export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value)
    } catch {
      /* 저장 불가 환경은 무시 */
    }
  },
}

export const keys = {
  position: (file: string) => `acast:pos:${file}`,
  last: 'acast:last',
  rate: 'acast:rate',
}
