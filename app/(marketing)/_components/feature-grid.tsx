import {
  Droplet, UtensilsCrossed, Dumbbell, Moon, Scale,
  Ruler, Battery, Brain, Pill,
} from 'lucide-react'

const FEATURES = [
  { icon: Droplet, name: 'Water', desc: 'Tap a glass icon to log up to 16 a day. Auto-resets at midnight (IST).' },
  { icon: UtensilsCrossed, name: 'Meals', desc: 'Search the seeded library or USDA FoodData Central. Save custom foods.' },
  { icon: Dumbbell, name: 'Workouts', desc: 'Strength, yoga, cardio, HIIT, mobility, striking. Duration + notes.' },
  { icon: Moon, name: 'Sleep', desc: 'Hours plus quality (deep / good / okay / broken). Daily, 1-tap.' },
  { icon: Scale, name: 'Weight', desc: 'Daily kg with a 60-day trend chart and goal-weight reference line.' },
  { icon: Ruler, name: 'Body', desc: 'Waist, chest, arms — optional, backdate-friendly, history-aware.' },
  { icon: Battery, name: 'Energy', desc: 'How you feel today: high / medium / low. One tap, one row.' },
  { icon: Brain, name: 'Meditation', desc: 'Built-in circular timer with chime, or log manually. 3–20 min presets.' },
  { icon: Pill, name: 'Supplements', desc: 'Daily checklist of your pills. Add your own, tap to mark taken.' },
]

export function FeatureGrid() {
  return (
    <section id="features" className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
      <div className="text-center mb-14 max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-[0.2em] text-accent mb-3">What it tracks</p>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
          Nine daily signals. One dashboard.
        </h2>
        <p className="text-fg-muted leading-relaxed">
          Every tracker is designed for one-handed logging in 1–3 taps. No setup,
          no friction — just tap, log, move on.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map(({ icon: Icon, name, desc }) => (
          <div
            key={name}
            className="group rounded-2xl border border-border bg-surface p-5 hover:border-accent/50 hover:-translate-y-0.5 transition-all"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center group-hover:bg-accent/20 transition">
                <Icon className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-semibold tracking-tight">{name}</h3>
            </div>
            <p className="text-sm text-fg-muted leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
