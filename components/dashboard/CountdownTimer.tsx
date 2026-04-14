'use client'

import { useState, useEffect } from 'react'
import { Clock } from 'lucide-react'

export function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 }
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 }
        return prev
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const f = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/20 font-mono text-sm">
      <Clock className="h-4 w-4 text-yellow-400 animate-pulse" />
      <span className="font-bold tracking-wider">
        {f(timeLeft.hours)}:{f(timeLeft.minutes)}:{f(timeLeft.seconds)}
      </span>
    </div>
  )
}
