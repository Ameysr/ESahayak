type Hit = number

const buckets = new Map<string, Hit[]>()

export function rateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const windowStart = now - windowMs
  const hits = buckets.get(key) || []
  const recent = hits.filter((t) => t > windowStart)
  if (recent.length >= limit) {
    buckets.set(key, recent)
    return { allowed: false, remaining: 0 }
  }
  recent.push(now)
  buckets.set(key, recent)
  return { allowed: true, remaining: Math.max(0, limit - recent.length) }
}


