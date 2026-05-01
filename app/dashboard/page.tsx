import { redirect } from 'next/navigation'
import { Droplet, Flame, Dumbbell, Moon, Scale, Ruler } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { signout } from '@/app/(auth)/actions'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('name, daily_calorie_target, daily_water_glasses_target')
    .eq('id', user.id)
    .single()

  const greetingName = profile?.name ?? user.email?.split('@')[0] ?? 'there'
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  })

  const cards = [
    { icon: Droplet,  label: 'Water',     value: '0',  unit: `/ ${profile?.daily_water_glasses_target ?? 16} glasses` },
    { icon: Flame,    label: 'Calories',  value: '0',  unit: `/ ${profile?.daily_calorie_target ?? 2290} kcal` },
    { icon: Dumbbell, label: 'Workout',   value: '—',  unit: 'not logged' },
    { icon: Moon,     label: 'Sleep',     value: '—',  unit: 'hours' },
    { icon: Scale,    label: 'Weight',    value: '—',  unit: 'kg' },
    { icon: Ruler,    label: 'Body',      value: '—',  unit: 'measurements' },
  ]

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <header className="flex items-start justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-widest text-fg-muted mb-1">{today}</p>
            <h1 className="text-3xl font-bold tracking-tight">Hey, {greetingName}.</h1>
          </div>
          <form action={signout}>
            <button
              type="submit"
              className="text-xs uppercase tracking-widest text-fg-muted hover:text-fg transition-colors"
            >
              Sign out
            </button>
          </form>
        </header>

        <section className="grid grid-cols-2 gap-3">
          {cards.map(({ icon: Icon, label, value, unit }) => (
            <div
              key={label}
              className="bg-surface border border-border rounded-xl p-4 min-h-[110px] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-fg-muted">{label}</span>
                <Icon size={16} className="text-fg-muted" />
              </div>
              <div>
                <span className="font-mono text-3xl font-bold leading-none">{value}</span>
                <span className="text-xs text-fg-muted ml-2">{unit}</span>
              </div>
            </div>
          ))}
        </section>

        <p className="mt-10 text-xs text-fg-muted text-center">
          Trackers coming in the next session.
        </p>
      </div>
    </main>
  )
}
