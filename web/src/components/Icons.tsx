// SF Symbols 느낌의 아이콘 (원본 앱에서 쓰던 심볼만)
type P = { size?: number; className?: string }

const svg = (size: number, className: string | undefined, children: React.ReactNode) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
)

export const PlayIcon = ({ size = 24, className }: P) =>
  svg(
    size,
    className,
    <path
      fill="currentColor"
      d="M7 4.6v14.8c0 .95 1.03 1.54 1.85 1.05l12.2-7.4a1.22 1.22 0 0 0 0-2.1L8.85 3.55C8.03 3.06 7 3.65 7 4.6z"
    />,
  )

export const PauseIcon = ({ size = 24, className }: P) =>
  svg(
    size,
    className,
    <>
      <rect fill="currentColor" x="5.5" y="3.5" width="4.6" height="17" rx="1.3" />
      <rect fill="currentColor" x="13.9" y="3.5" width="4.6" height="17" rx="1.3" />
    </>,
  )

export const ForwardIcon = ({ size = 24, className }: P) =>
  svg(
    size,
    className,
    <path
      fill="currentColor"
      d="M1.5 6.5v11c0 .86.96 1.37 1.67.88L11 13v4.5c0 .86.96 1.37 1.67.88l8.4-5.5a1.05 1.05 0 0 0 0-1.76l-8.4-5.5C11.96 5.13 11 5.64 11 6.5V11L3.17 5.62C2.46 5.13 1.5 5.64 1.5 6.5z"
    />,
  )

function SkipIcon({ size = 28, className, seconds, forward }: P & { seconds: number; forward: boolean }) {
  return svg(
    size,
    className,
    <>
      <g transform={forward ? 'translate(24 0) scale(-1 1)' : undefined}>
        <path
          d="M12 3.6a8.6 8.6 0 1 1-7.9 5.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path fill="currentColor" d="M8.4 3.6 12.6 1v5.2z" />
      </g>
      <text
        x="12"
        y="15.6"
        textAnchor="middle"
        fontSize="7.4"
        fontWeight="700"
        fill="currentColor"
        fontFamily="-apple-system, system-ui, sans-serif"
      >
        {seconds}
      </text>
    </>,
  )
}

export const Back15Icon = (p: P) => <SkipIcon {...p} seconds={15} forward={false} />
export const Forward30Icon = (p: P) => <SkipIcon {...p} seconds={30} forward />

export const EllipsisIcon = ({ size = 20, className }: P) =>
  svg(
    size,
    className,
    <>
      <circle fill="currentColor" cx="5.5" cy="12" r="1.9" />
      <circle fill="currentColor" cx="12" cy="12" r="1.9" />
      <circle fill="currentColor" cx="18.5" cy="12" r="1.9" />
    </>,
  )

export const ListIcon = ({ size = 22, className }: P) =>
  svg(
    size,
    className,
    <>
      {[6, 12, 18].map((y) => (
        <g key={y}>
          <circle fill="currentColor" cx="4.5" cy={y} r="1.5" />
          <rect fill="currentColor" x="8.5" y={y - 0.9} width="12" height="1.8" rx="0.9" />
        </g>
      ))}
    </>,
  )

export const AirPlayIcon = ({ size = 22, className }: P) =>
  svg(
    size,
    className,
    <>
      <path
        d="M7.2 17.2A8 8 0 1 1 16.8 17.2M9.4 14.6a4.6 4.6 0 1 1 5.2 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path fill="currentColor" d="M12 15.2 7.6 21.2h8.8z" />
    </>,
  )

export const SpeakerLowIcon = ({ size = 16, className }: P) =>
  svg(size, className, <path fill="currentColor" d="M4 9h3.5L12 5v14l-4.5-4H4z" />)

export const SpeakerHighIcon = ({ size = 16, className }: P) =>
  svg(
    size,
    className,
    <>
      <path fill="currentColor" d="M3 9h3.5L11 5v14l-4.5-4H3z" />
      <path
        d="M14.5 9a4 4 0 0 1 0 6M17 6.5a7.5 7.5 0 0 1 0 11"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </>,
  )

export const CheckIcon = ({ size = 16, className }: P) =>
  svg(
    size,
    className,
    <path
      d="M5 12.5l4.2 4.2L19 7"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />,
  )
