import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="container-page grid min-h-[calc(100dvh-16rem)] content-center justify-items-start gap-6 py-16">
      <p className="text-sm font-medium text-brand tabular-nums">404</p>
      <h1 className="max-w-[18ch]">This page does not exist</h1>
      <p className="max-w-[48ch] text-lead text-muted-foreground">
        It moved, has not been written yet, or only the owner can see it.
      </p>
      <Button asChild size="lg" className="h-11 px-6 text-base">
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  )
}
