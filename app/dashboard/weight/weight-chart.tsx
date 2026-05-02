'use client'

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

type Point = { date: string; weight_kg: number }

export function WeightChart({
  data,
  goal,
}: {
  data: Point[]
  goal: number | null
}) {
  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-fg-muted bg-surface border border-border rounded-xl">
        Log a weight to see your trend.
      </div>
    )
  }

  // Chart wants ascending dates
  const chartData = [...data].sort((a, b) => a.date.localeCompare(b.date))

  const values = chartData.map((p) => p.weight_kg)
  const min = Math.min(...values, goal ?? Infinity)
  const max = Math.max(...values, goal ?? -Infinity)
  // Padding so the line doesn't ride the top/bottom of the chart
  const padding = Math.max(0.5, (max - min) * 0.1)

  return (
    <div className="bg-surface border border-border rounded-xl p-4 pt-6">
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
            <XAxis
              dataKey="date"
              stroke="#888"
              fontSize={10}
              tickFormatter={(d: string) => d.slice(5)} // MM-DD
            />
            <YAxis
              stroke="#888"
              fontSize={10}
              domain={[min - padding, max + padding]}
              tickFormatter={(v: number) => v.toFixed(0)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#141414',
                border: '1px solid #262626',
                borderRadius: '6px',
                fontSize: '12px',
              }}
              labelStyle={{ color: '#888' }}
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
              dot={{ fill: '#c8ff00', r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
