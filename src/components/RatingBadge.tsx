import { formatRating, ratingBadgeClass, ratingLabel } from '@/lib/rating'
import { cn } from '@/lib/utils'

export function RatingBadge({ rating, withLabel = false, className }: {
  rating: number
  withLabel?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none',
        ratingBadgeClass(rating),
        className,
      )}
      title={ratingLabel(rating)}
    >
      {formatRating(rating)}
      {withLabel && <span>{ratingLabel(rating)}</span>}
    </span>
  )
}
