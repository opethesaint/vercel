
import Image from 'next/image'
import { Reveal } from '@/components/reveal'
import { cn } from '@/lib/utils'

interface FeatureBandProps {
  eyebrow: string
  heading: string
  body: string
  image: string
  alt: string
  tags?: string[]
  /** When true the image sits on the left on desktop. */
  reverse?: boolean
  tone?: 'light' | 'muted'
}

export function FeatureBand({
  eyebrow,
  heading,
  body,
  image,
  alt,
  tags,
  reverse = false,
  tone = 'light',
}: FeatureBandProps) {
  return (
    <section
      className={cn(
        tone === 'muted' ? 'bg-secondary' : 'bg-background'
      )}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 py-14 sm:gap-10 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">

        {/* Image */}
        <Reveal
          className={cn(
            'min-w-0',
            reverse ? 'lg:order-2' : 'lg:order-1'
          )}
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-muted sm:aspect-[5/4]">
            <Image
              src={image || '/placeholder.svg'}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
            />
          </div>
        </Reveal>

        {/* Content */}
        <Reveal
          delay={120}
          className={cn(
            'min-w-0',
            reverse ? 'lg:order-1' : 'lg:order-2'
          )}
        >
          <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground">
            <span
              className="h-px w-8 bg-accent"
              aria-hidden="true"
            />
            {eyebrow}
          </p>

          <h2 className="mt-4 text-balance font-display text-4xl font-bold leading-[1.03] tracking-tight text-foreground sm:mt-5 sm:text-5xl">
            {heading}
          </h2>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
            {body}
          </p>

          {tags && tags.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-2.5">
              {tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-sm border border-border bg-background px-3 py-2 text-sm font-medium text-foreground sm:px-4"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </Reveal>

      </div>
    </section>
  )
}
