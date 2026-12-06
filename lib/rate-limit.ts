
import { Ratelimit } from '@upstash/ratelimit'
import { getRedis } from '@/lib/redis'

let ratelimit: Ratelimit | null = null

export function getRateLimit(): Ratelimit {
  if (!ratelimit) {
    ratelimit = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(5, '1 m'),
      analytics: true,
      prefix: 'fleetnova:ratelimit',
    })
  }

  return ratelimit
}
