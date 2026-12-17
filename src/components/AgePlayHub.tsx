import { useState } from 'react'
import { HeartHandshake } from 'lucide-react'
import { AGE_GROUPS, type AgeGroup } from '../lib/types'
import { YouthGames } from './games/YouthGames'
import { AdultGames } from './games/AdultGames'
import { SeniorGames } from './games/SeniorGames'

export function AgePlayHub({
  initialAge,
  title,
  seniorBadge,
  almostReadyHint,
  isAlmostReady,
}: {
  initialAge: AgeGroup
  title: string
  seniorBadge: string
  almostReadyHint: string
  isAlmostReady: boolean
}) {
  const [age, setAge] = useState<AgeGroup>(initialAge)

  return (
    <section className="card animate-rise space-y-4 p-5 sm:p-6">
      <div>
        <h2 className="text-base font-extrabold text-navy-950">{title}</h2>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {(Object.keys(AGE_GROUPS) as AgeGroup[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setAge(g)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                age === g
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-navy-50 text-navy-700 ring-1 ring-navy-100 hover:bg-brand-50'
              }`}
            >
              {AGE_GROUPS[g].label}
            </button>
          ))}
        </div>
      </div>

      {age === 'senior' && (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 ring-1 ring-amber-200">
          <HeartHandshake size={14} className="text-amber-700" />
          <span>{seniorBadge}</span>
        </div>
      )}

      {isAlmostReady && (
        <div className="rounded-xl bg-brand-50 px-4 py-2.5 text-center text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
          {almostReadyHint}
        </div>
      )}

      {age === 'youth' && <YouthGames />}
      {age === 'adult' && <AdultGames />}
      {age === 'senior' && <SeniorGames />}
    </section>
  )
}
