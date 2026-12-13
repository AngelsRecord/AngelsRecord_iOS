import { useState } from 'react'
import { RATES } from '../hooks/usePlayer'
import { CheckIcon, EllipsisIcon } from './Icons'

interface Props {
  rate: number
  onChange: (r: number) => void
  /** 메뉴가 버튼 아래로 열릴지(전체 화면 플레이어) 위로 열릴지(PC 하단 바) */
  placement?: 'below' | 'above'
  /** 1배속일 때도 숫자로 보여줄지 (PC 바) */
  alwaysShowRate?: boolean
  /** 부모가 닫혀 있으면 메뉴도 강제로 닫음 */
  enabled?: boolean
}

export function RateMenu({ rate, onChange, placement = 'below', alwaysShowRate, enabled = true }: Props) {
  const [menu, setMenu] = useState(false)
  const open = menu && enabled

  return (
    <div className={`rate-wrap rate-${placement}`}>
      <button
        className="chip-btn"
        onClick={() => setMenu((v) => !v)}
        aria-label={`재생 속도 ${rate}배`}
        aria-haspopup="menu"
        aria-expanded={open}
        title="재생 속도"
      >
        {rate === 1 && !alwaysShowRate ? <EllipsisIcon size={18} /> : <span className="rate-label">{rate}×</span>}
      </button>
      {open && (
        <>
          <div className="menu-scrim" onClick={() => setMenu(false)} />
          <ul className="menu" role="menu">
            <li className="menu-heading">재생 속도</li>
            {RATES.map((r) => (
              <li key={r}>
                <button
                  role="menuitemradio"
                  aria-checked={rate === r}
                  onClick={() => {
                    onChange(r)
                    setMenu(false)
                  }}
                >
                  <span className="menu-check">{rate === r && <CheckIcon />}</span>
                  {r}x
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
