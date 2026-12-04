import { PanelsSkeleton, PublicFrame } from '@/components/Skeletons'

export default function Loading() {
  return (
    <PublicFrame>
      <PanelsSkeleton crumbs={false} />
    </PublicFrame>
  )
}
