
import { Ratelimit } from '@upstash/ratelimit'
import { redis } from '@/lib/redis'

export const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '1 m'),
  analytics: true,
  prefix: 'fleetnova:ratelimit',
})
