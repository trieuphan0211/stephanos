'use client'

import { useOptimistic, useTransition } from 'react'
import { toggleHabitAction } from '@/app/admin/actions'
import { Checkbox } from '@/components/ui/checkbox'

export function HabitToggle({ date, habit, done, label }: { date: string; habit: string; done: boolean; label: string }) {
  const [optimistic, setOptimistic] = useOptimistic(done)
  const [, start] = useTransition()
  return (
    <Checkbox
      aria-label={label}
      checked={optimistic}
      className="size-5"
      onCheckedChange={(v) => {
        const next = v === true
        start(async () => {
          setOptimistic(next)
          await toggleHabitAction(date, habit, next)
        })
      }}
    />
  )
}
