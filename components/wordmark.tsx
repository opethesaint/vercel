
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface WordmarkProps {
  className?: string
  stacked?: boolean
}

export function Wordmark({ className, stacked = false }: WordmarkProps) {
  if (stacked) {
    return (
      <span className={cn('block font-display leading-[0.95]', className)}>
        <span className="block text-4xl font-bold tracking-tight sm:text-5xl">
          FLEETNOVA
        </span>
        <span className="block text-lg font-medium tracking-[0.28em] text-accent sm:text-xl">
          TECHNOLOGIES LIMITED
        </span>
      </span>
    )
  }

  return (
    <Image
      src="/fleetnova-logo.png"
      alt="FleetNova Technologies Limited"
      width={280}
      height={70}
      priority
      className={cn(
        'h-10 w-auto max-w-[220px] object-contain',
        className,
      )}
    />
  )
}
