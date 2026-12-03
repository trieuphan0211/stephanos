'use client'

import { useOptimistic, useTransition } from 'react'
import { toggleHabitAction } from '@/app/admin/actions'

export function HabitToggle({ date, habit, done, label }: { date: string; habit: string; done: boolean; label: string }) {
  const [optimistic, setOptimistic] = useOptimistic(done)
  const [, start] = useTransition()
  return (
    <input
      type="checkbox"
      aria-label={label}
      checked={optimistic}
      onChange={(e) => {
        const next = e.target.checked
        start(async () => {
          setOptimistic(next)
          await toggleHabitAction(date, habit, next)
        })
      }}
    />
  )
}
