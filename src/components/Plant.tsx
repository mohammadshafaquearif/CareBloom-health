/** Growth is 0..1 (real queue progress). `bloom` is true only once the ticket is called. */
export function Plant({ growth, bloom, size = 210 }: { growth: number; bloom: boolean; size?: number }) {
  const s = bloom ? 1 : 0.22 + 0.73 * Math.min(Math.max(growth, 0), 1)
  const leaves = [
    { y: 150, t: 0.33, side: -1 },
    { y: 125, t: 0.54, side: 1 },
    { y: 100, t: 0.75, side: -1 },
    { y: 85, t: 0.875, side: 1 },
  ]
  const ease = 'transform 900ms cubic-bezier(.3,1.4,.5,1), opacity 600ms'
  return (
    <svg
      viewBox="0 0 200 240"
      width={size}
      height={size * 1.2}
      role="img"
      aria-label={bloom ? 'Your plant has bloomed' : `Your plant is ${Math.round(growth * 100)}% grown`}
    >
      <ellipse cx="100" cy="236" rx="52" ry="5" fill="#10264a" opacity=".08" />
      <g className="origin-[100px_190px] animate-sway motion-reduce:animate-none" style={{ transformBox: 'view-box' }}>
        <rect
          x="97"
          y="70"
          width="6"
          height="122"
          rx="3"
          fill="#10b981"
          style={{ transform: `scaleY(${s})`, transformOrigin: '100px 190px', transition: ease }}
        />
        {leaves.map((l, i) => {
          const on = s >= l.t
          return (
            <g
              key={i}
              style={{
                transform: `scale(${on ? 1 : 0})`,
                transformOrigin: `100px ${l.y}px`,
                transition: ease,
                opacity: on ? 1 : 0,
              }}
            >
              <path
                d={`M100 ${l.y} q${l.side * 38} -26 ${l.side * 46} 2 q${-l.side * 30} 22 ${-l.side * 46} -2z`}
                fill={i % 2 ? '#34d399' : '#14b8a6'}
              />
            </g>
          )
        })}
        <g style={{ transform: `scale(${s >= 0.95 && !bloom ? 1 : 0})`, transformOrigin: '100px 72px', transition: ease }}>
          <ellipse cx="100" cy="64" rx="9" ry="13" fill="#f472b6" />
        </g>
        <g
          style={{
            transform: `scale(${bloom ? 1 : 0}) rotate(${bloom ? 0 : -60}deg)`,
            transformOrigin: '100px 62px',
            transition: ease,
          }}
        >
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="100" cy="42" rx="11" ry="20" fill="#f472b6" transform={`rotate(${a} 100 62)`} />
          ))}
          <circle cx="100" cy="62" r="11" fill="#fbbf24" />
        </g>
      </g>
      <path d="M60 190h80l-9 42a8 8 0 0 1-8 6H77a8 8 0 0 1-8-6z" fill="#0d9488" />
      <rect x="54" y="184" width="92" height="12" rx="6" fill="#0f766e" />
    </svg>
  )
}

export function Confetti() {
  const colors = ['#14b8a6', '#10b981', '#f472b6', '#fbbf24', '#0a1628']
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className="animate-confetti absolute top-0 h-3 w-2 rounded-sm"
          style={{
            left: `${(i * 97) % 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${(i % 9) * 0.12}s`,
            animationDuration: `${2.2 + (i % 5) * 0.3}s`,
          }}
        />
      ))}
    </div>
  )
}
