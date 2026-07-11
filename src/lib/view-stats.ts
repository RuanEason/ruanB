import { getRedisClient } from "@/lib/redis"

export type DailyViewPoint = {
  date: string
  views: number
}

function withPrefix(key: string) {
  const prefix = process.env.REDIS_KEY_PREFIX ?? "blog:"
  return `${prefix}${key}`
}

function getUtcDateKey(date: Date) {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function postViewsKey(postId: number) {
  return withPrefix(`post:views:${postId}`)
}

const totalViewsKey = withPrefix("stats:views:total")
const dailyViewsHashKey = withPrefix("stats:views:daily")

function addDays(date: Date, days: number) {
  const next = new Date(date.getTime())
  next.setUTCDate(next.getUTCDate() + days)
  return next
}

export async function recordPostView(postId: number) {
  const redis = await getRedisClient()
  const day = getUtcDateKey(new Date())

  await redis
    .multi()
    .incr(postViewsKey(postId))
    .incr(totalViewsKey)
    .hIncrBy(dailyViewsHashKey, day, 1)
    .exec()
}

export async function getPostViews(postIds: number[]) {
  if (postIds.length === 0) {
    return {} as Record<number, number>
  }

  const redis = await getRedisClient()
  const values = await Promise.all(postIds.map((postId) => redis.get(postViewsKey(postId))))

  return postIds.reduce<Record<number, number>>((acc, postId, index) => {
    const raw = values[index]
    const value = raw ? Number(raw) : 0
    acc[postId] = Number.isFinite(value) ? value : 0
    return acc
  }, {})
}

export async function getTotalViews() {
  const redis = await getRedisClient()
  const raw = await redis.get(totalViewsKey)
  const value = raw ? Number(raw) : 0

  if (Number.isFinite(value) && value > 0) {
    return value
  }

  const daily = await redis.hGetAll(dailyViewsHashKey)
  return Object.values(daily).reduce((sum, item) => {
    const parsed = Number(item)
    return sum + (Number.isFinite(parsed) ? parsed : 0)
  }, 0)
}

export async function getDailyViews(days: number) {
  const safeDays = Number.isInteger(days) && days > 0 ? days : 1
  const redis = await getRedisClient()
  const rawDailyViews = await redis.hGetAll(dailyViewsHashKey)

  const today = new Date()
  const start = addDays(today, -(safeDays - 1))
  const points: DailyViewPoint[] = []

  for (let i = 0; i < safeDays; i += 1) {
    const date = addDays(start, i)
    const key = getUtcDateKey(date)
    const raw = rawDailyViews[key]
    const views = raw ? Number(raw) : 0

    points.push({
      date: key,
      views: Number.isFinite(views) ? views : 0,
    })
  }

  return points
}
