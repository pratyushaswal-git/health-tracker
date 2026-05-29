'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { Play, Pause, Square, Check } from 'lucide-react'
import { logTimerSession } from './actions'
import { enqueueWrite, isOnline } from '@/lib/offline/queue'
import { todayIST } from '@/lib/date'
import { success } from '@/lib/haptics'

const PRESETS = [3, 5, 10, 15, 20] as const

type Status = 'idle' | 'running' | 'paused' | 'finished'

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function MeditationTimer() {
  const [duration, setDuration] = useState(10) // minutes
  const [secsLeft, setSecsLeft] = useState(10 * 60)
  const [status, setStatus] = useState<Status>('idle')
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const [isLogging, startLogging] = useTransition()
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // When idle and user changes preset, sync the countdown
  useEffect(() => {
    if (status === 'idle') setSecsLeft(duration * 60)
  }, [duration, status])

  // Tick
  useEffect(() => {
    if (status !== 'running') {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setSecsLeft((s) => {
        if (s <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current)
          // Defer state transitions to next tick
          queueMicrotask(() => finish())
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  function start() {
    if (status === 'finished') {
      setSecsLeft(duration * 60)
      setSavedMessage(null)
    }
    setStatus('running')
  }

  function pause() {
    setStatus('paused')
  }

  function stop() {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setStatus('idle')
    setSecsLeft(duration * 60)
    setSavedMessage(null)
  }

  function finish() {
    setStatus('finished')
    success() // two-pulse haptic on session complete
    // Try a gentle audio cue (no-op if blocked)
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = 528
      gain.gain.setValueAtTime(0.0001, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.05)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5)
      osc.start()
      osc.stop(ctx.currentTime + 1.5)
    } catch {
      // ignore
    }
    // Auto-log. If offline (or the call throws), queue locally instead.
    startLogging(async () => {
      const queue = async () => {
        await enqueueWrite({
          table: 'meditation_logs',
          op: 'insert',
          payload: { date: todayIST(), minutes: Math.round(duration), source: 'timer' },
          description: `Meditation · ${duration} min`,
        })
      }
      if (!isOnline()) {
        await queue()
        setSavedMessage(`Logged ${duration} min (offline)`)
        return
      }
      try {
        await logTimerSession(duration)
        setSavedMessage(`Logged ${duration} min`)
      } catch {
        await queue()
        setSavedMessage(`Logged ${duration} min (offline)`)
      }
    })
  }

  const elapsedSecs = duration * 60 - secsLeft
  const progress = duration > 0 ? (elapsedSecs / (duration * 60)) * 100 : 0
  const ringDeg = Math.min(360, (progress / 100) * 360)

  return (
    <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted text-center">
        Meditation timer
      </h2>

      {/* Duration presets — only enabled when idle */}
      <div className="grid grid-cols-5 gap-2">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            disabled={status === 'running' || status === 'paused'}
            onClick={() => setDuration(p)}
            className={`py-2 rounded-md text-sm font-mono border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              duration === p
                ? 'bg-accent text-bg border-accent font-semibold'
                : 'bg-bg border-border hover:border-accent'
            }`}
          >
            {p}m
          </button>
        ))}
      </div>

      {/* Ring + countdown */}
      <div className="flex items-center justify-center py-4">
        <div
          className="relative w-48 h-48 rounded-full flex items-center justify-center"
          style={{
            background: `conic-gradient(#c8ff00 ${ringDeg}deg, #262626 ${ringDeg}deg)`,
          }}
        >
          <div className="absolute inset-2 rounded-full bg-surface flex flex-col items-center justify-center">
            <span className="font-mono text-4xl font-bold tabular-nums">{formatTime(secsLeft)}</span>
            <span className="mt-1 text-xs uppercase tracking-widest text-fg-muted">
              {status === 'idle' && 'Ready'}
              {status === 'running' && 'Breathing'}
              {status === 'paused' && 'Paused'}
              {status === 'finished' && 'Done'}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-3">
        {status === 'idle' && (
          <button
            type="button"
            onClick={start}
            className="flex items-center gap-2 bg-accent text-bg font-semibold rounded-md px-6 py-2.5 hover:opacity-90 transition-opacity"
          >
            <Play size={18} /> Start
          </button>
        )}
        {status === 'running' && (
          <>
            <button
              type="button"
              onClick={pause}
              className="flex items-center gap-2 bg-bg border border-border rounded-md px-6 py-2.5 hover:border-accent transition-colors"
            >
              <Pause size={18} /> Pause
            </button>
            <button
              type="button"
              onClick={stop}
              className="flex items-center gap-2 bg-bg border border-border rounded-md px-4 py-2.5 hover:border-red-400 hover:text-red-400 transition-colors"
            >
              <Square size={18} /> Stop
            </button>
          </>
        )}
        {status === 'paused' && (
          <>
            <button
              type="button"
              onClick={start}
              className="flex items-center gap-2 bg-accent text-bg font-semibold rounded-md px-6 py-2.5 hover:opacity-90 transition-opacity"
            >
              <Play size={18} /> Resume
            </button>
            <button
              type="button"
              onClick={stop}
              className="flex items-center gap-2 bg-bg border border-border rounded-md px-4 py-2.5 hover:border-red-400 hover:text-red-400 transition-colors"
            >
              <Square size={18} /> Stop
            </button>
          </>
        )}
        {status === 'finished' && (
          <button
            type="button"
            onClick={() => { setStatus('idle'); setSecsLeft(duration * 60); setSavedMessage(null) }}
            className="flex items-center gap-2 bg-accent text-bg font-semibold rounded-md px-6 py-2.5 hover:opacity-90 transition-opacity"
          >
            <Play size={18} /> Again
          </button>
        )}
      </div>

      {/* Status messages */}
      {(isLogging || savedMessage) && (
        <div
          className={`flex items-center justify-center gap-2 text-sm ${
            isLogging ? 'text-fg-muted' : 'text-accent'
          }`}
        >
          {!isLogging && <Check size={16} />}
          <span>{isLogging ? 'Saving…' : savedMessage}</span>
        </div>
      )}
    </div>
  )
}
