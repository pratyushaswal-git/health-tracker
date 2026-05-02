'use client'

import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts'

const TOOLTIP_STYLE = {
  backgroundColor: '#141414',
  border: '1px solid #262626',
  borderRadius: '6px',
  fontSize: '12px',
} as const

const TOOLTIP_LABEL_STYLE = { color: '#888' } as const

const X_TICK_FORMAT = (d: string) => d.slice(5) // MM-DD

// ============================================================================

export function WeightTrendChart({
  data,
  goal,
}: {
  data: { date: string; weight_kg: number }[]
  goal: number | null
}) {
  if (data.length === 0) {
    return <Empty label="No weight data in this range." />
  }

  const values = data.map((d) => d.weight_kg)
  const min = Math.min(...values, goal ?? Infinity)
  const max = Math.max(...values, goal ?? -Infinity)
  const padding = Math.max(0.5, (max - min) * 0.1)

  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 8, bottom: 5, left: -20 }}>
          <XAxis dataKey="date" stroke="#888" fontSize={10} tickFormatter={X_TICK_FORMAT} />
          <YAxis
            stroke="#888"
            fontSize={10}
            domain={[min - padding, max + padding]}
            tickFormatter={(v: number) => v.toFixed(0)}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            formatter={(v) => [`${v} kg`, 'Weight']}
          />
          {goal != null && (
            <ReferenceLine
              y={goal}
              stroke="#c8ff00"
              strokeDasharray="4 4"
              strokeOpacity={0.5}
              label={{ value: 'Goal', position: 'right', fill: '#c8ff00', fontSize: 10 }}
            />
          )}
          <Line
            type="monotone"
            dataKey="weight_kg"
            stroke="#c8ff00"
            strokeWidth={2}
            dot={{ fill: '#c8ff00', r: 2 }}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// ============================================================================

export function CaloriesChart({
  data,
  target,
}: {
  data: { date: string; kcal: number }[]
  target: number
}) {
  if (data.length === 0) {
    return <Empty label="No meals logged in this range." />
  }

  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 8, bottom: 5, left: -20 }}>
          <XAxis dataKey="date" stroke="#888" fontSize={10} tickFormatter={X_TICK_FORMAT} />
          <YAxis stroke="#888" fontSize={10} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            cursor={{ fill: '#262626', opacity: 0.3 }}
            formatter={(v) => [`${Math.round(Number(v))} kcal`, 'Total']}
          />
          <ReferenceLine
            y={target}
            stroke="#c8ff00"
            strokeDasharray="4 4"
            strokeOpacity={0.5}
            label={{ value: `Target ${target}`, position: 'right', fill: '#c8ff00', fontSize: 10 }}
          />
          <Bar dataKey="kcal" radius={[3, 3, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.kcal > target ? '#ff8a4c' : '#c8ff00'} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ============================================================================

export function SleepChart({
  data,
  target = 7,
}: {
  data: { date: string; hours: number }[]
  target?: number
}) {
  if (data.length === 0) {
    return <Empty label="No sleep logged in this range." />
  }

  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 8, bottom: 5, left: -25 }}>
          <XAxis dataKey="date" stroke="#888" fontSize={10} tickFormatter={X_TICK_FORMAT} />
          <YAxis
            stroke="#888"
            fontSize={10}
            domain={[0, 12]}
            ticks={[0, 4, 8, 12]}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            formatter={(v) => [`${v} h`, 'Sleep']}
          />
          <ReferenceLine
            y={target}
            stroke="#c8ff00"
            strokeDasharray="4 4"
            strokeOpacity={0.5}
            label={{ value: `${target}h`, position: 'right', fill: '#c8ff00', fontSize: 10 }}
          />
          <Line
            type="monotone"
            dataKey="hours"
            stroke="#c8ff00"
            strokeWidth={2}
            dot={{ fill: '#c8ff00', r: 2 }}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// ============================================================================

function Empty({ label }: { label: string }) {
  return (
    <div className="h-44 flex items-center justify-center text-sm text-fg-muted">
      {label}
    </div>
  )
}
