export type Sentiment = 'positive' | 'neutral' | 'negative'

export type Post = {
  id: string
  platform: string
  handle: string
  authorName: string
  text: string
  timestamp: string
  sentiment: Sentiment
  sentimentConfidence: number | null
  likes: number
  shares: number
  comments: number
  isInfluencer: boolean
  createdAt: string
}

export type AlertSeverity = 'high' | 'medium' | 'low'

export type Alert = {
  id: string
  type: 'spike' | 'outage' | 'influencer' | string
  title: string
  message: string
  timestamp: string
  platform: string | null
  severity: AlertSeverity
  acknowledged: boolean
  createdAt: string
}

export type PostsListResponse = {
  items: Post[]
  total: number
  limit: number
  offset: number
}

export type SentimentSnapshot = {
  id: string
  timestamp: string
  positive: number
  neutral: number
  negative: number
  timeRange: '1H' | '24H' | '7D' | string
}

export type StatsResponse = {
  totalPosts: number
  sentimentBreakdown: Record<string, number>
}

export type ApiError = Error & { status?: number; details?: unknown }

import { getStoredToken } from './token'

function getApiBaseUrl() {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined
  if (raw && raw.trim()) return raw.replace(/\/+$/, '')
  return ''
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const base = getApiBaseUrl()
  const url = `${base}${path}`
  const token = getStoredToken()
  const resp = await fetch(url, {
    ...init,
    headers: {
      ...(init?.headers ?? {}),
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  })

  const isJson = resp.headers.get('content-type')?.includes('application/json')
  const body = isJson ? await resp.json().catch(() => null) : await resp.text().catch(() => null)

  if (!resp.ok) {
    const errorFromBody =
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof (body as Record<string, unknown>).error === 'string'
        ? String((body as Record<string, unknown>).error)
        : null
    const err = new Error(
      errorFromBody ?? resp.statusText,
    ) as ApiError
    err.status = resp.status
    err.details = body
    throw err
  }

  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in (body as Record<string, unknown>) &&
    typeof (body as Record<string, unknown>).error === 'string'
  ) {
    const err = new Error(String((body as Record<string, unknown>).error)) as ApiError
    err.status = resp.status
    err.details = body
    throw err
  }

  return body as T
}

type CacheEntry<T> = { expiresAt: number; value: T }
const trendCache = new Map<string, CacheEntry<SentimentSnapshot[]>>()
const trendInflight = new Map<string, Promise<SentimentSnapshot[]>>()

function asObject(v: unknown): Record<string, unknown> | null {
  if (!v || typeof v !== 'object') return null
  return v as Record<string, unknown>
}

export const api = {
  async login(email: string, password: string) {
    return requestJson<{ token: string; user: { id: string; email: string } }>(`/api/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },

  async getPosts(params?: {
    search?: string
    sentiment?: string
    platform?: string
    limit?: number
    offset?: number
  }) {
    const sp = new URLSearchParams()
    if (params?.search) sp.set('search', params.search)
    if (params?.sentiment) sp.set('sentiment', params.sentiment)
    if (params?.platform) sp.set('platform', params.platform)
    if (typeof params?.limit === 'number') sp.set('limit', String(params.limit))
    if (typeof params?.offset === 'number') sp.set('offset', String(params.offset))
    const qs = sp.toString()
    const raw = await requestJson<unknown>(`/api/posts${qs ? `?${qs}` : ''}`)
    const obj = asObject(raw)
    const items = obj ? obj.items : undefined
    if (!obj || !Array.isArray(items)) {
      const err = new Error('Invalid posts response') as ApiError
      err.details = raw
      throw err
    }
    return {
      items: items as Post[],
      total: typeof obj.total === 'number' ? obj.total : items.length,
      limit: typeof obj.limit === 'number' ? obj.limit : items.length,
      offset: typeof obj.offset === 'number' ? obj.offset : 0,
    }
  },

  async getPost(id: string) {
    return requestJson<Post>(`/api/posts/${encodeURIComponent(id)}`)
  },

  async getAlerts() {
    const raw = await requestJson<unknown>(`/api/alerts`)
    if (!Array.isArray(raw)) {
      const err = new Error('Invalid alerts response') as ApiError
      err.details = raw
      throw err
    }
    return raw as Alert[]
  },

  async acknowledgeAlert(id: string) {
    return requestJson<Alert>(`/api/alerts/${encodeURIComponent(id)}/acknowledge`, {
      method: 'PATCH',
    })
  },

  async getSentimentTrend(range: '1H' | '24H' | '7D') {
    const key = range
    const now = Date.now()
    const cached = trendCache.get(key)
    if (cached && cached.expiresAt > now) return cached.value

    const inflight = trendInflight.get(key)
    if (inflight) return inflight

    const p = requestJson<unknown>(`/api/sentiment/trend?range=${encodeURIComponent(range)}`)
      .then((rows) => {
        if (!Array.isArray(rows)) {
          const err = new Error('Invalid trend response') as ApiError
          err.details = rows
          throw err
        }
        trendCache.set(key, { value: rows, expiresAt: now + 30_000 })
        return rows as SentimentSnapshot[]
      })
      .finally(() => {
        trendInflight.delete(key)
      })
    trendInflight.set(key, p)
    return p
  },

  async getStats() {
    return requestJson<StatsResponse>(`/api/stats`)
  },
}

