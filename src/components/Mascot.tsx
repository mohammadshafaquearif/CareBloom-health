export type MascotMood = 'wave' | 'cheer' | 'calm'

export function Mascot({ mood = 'wave', size = 84 }: { mood?: MascotMood; size?: number }) {
  return (
    <svg
      viewBox="0 0 100 110"
      width={size}
      height={size * 1.1}
      role="img"
      aria-label="Bloom, the CareBloom companion"
      className={mood === 'cheer' ? 'animate-bounce motion-reduce:animate-none' : 'animate-float motion-reduce:animate-none'}
    >
      <ellipse cx="50" cy="104" rx="24" ry="4" fill="#0a1628" opacity=".1" />
      <path d="M50 6C50 6 18 44 18 68a32 32 0 0 0 64 0C82 44 50 6 50 6z" fill="#14b8a6" />
      <path d="M32 64c0-14 8-27 14-36" stroke="#5eead4" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7" />
      <circle cx="39" cy="66" r="5.5" fill="#0a1628" />
      <circle cx="61" cy="66" r="5.5" fill="#0a1628" />
      <circle cx="41" cy="64" r="1.8" fill="#fff" />
      <circle cx="63" cy="64" r="1.8" fill="#fff" />
      <circle cx="30" cy="76" r="4.5" fill="#f9a8d4" opacity=".7" />
      <circle cx="70" cy="76" r="4.5" fill="#f9a8d4" opacity=".7" />
      {mood === 'cheer' ? (
        <path d="M40 76q10 14 20 0z" fill="#0a1628" />
      ) : (
        <path d="M42 77q8 7 16 0" stroke="#0a1628" strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
      {mood !== 'calm' && (
        <g
          className={mood === 'wave' ? 'origin-[84px_70px] animate-wave motion-reduce:animate-none' : ''}
          style={{ transformBox: 'view-box' }}
        >
          <path d="M82 70q10-6 11-18" stroke="#0d9488" strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
      )}
      <path d="M18 70q-10-4-11-14" stroke="#0d9488" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M44 44h12M50 38v12" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".9" />
    </svg>
  )
}

export function MascotSays({ mood, children }: { mood?: MascotMood; children: React.ReactNode }) {
  return (
    <div className="flex items-end gap-3">
      <Mascot mood={mood} size={62} />
      <div className="relative mb-3 rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-sm font-medium text-navy-900 shadow-card ring-1 ring-navy-100">
        {children}
      </div>
    </div>
  )
}
