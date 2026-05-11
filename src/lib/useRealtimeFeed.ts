import { useEffect, useMemo, useRef, useState } from 'react'
import type { Alert, Post } from './api'
import { notify } from './toast'

type RealtimeMessage =
  | { type: 'hello'; payload: unknown }
  | { type: 'new_post'; payload: Post }
  | { type: 'new_alert'; payload: Alert }
  | { type: 'post.created'; payload: Post }
  | { type: 'alert.created'; payload: Alert }
  | { type: 'alert.updated'; payload: Alert }

type Listener = (msg: RealtimeMessage) => void

let socket: WebSocket | null = null
const listeners = new Set<Listener>()
let connectPromise: Promise<void> | null = null
let reconnectTimer: number | null = null
let reconnectAttempt = 0

function getWsUrl() {
  const raw = import.meta.env.VITE_WS_URL as string | undefined
  if (raw && raw.trim()) return raw

  const isHttps = window.location.protocol === 'https:'
  const host = window.location.host
  const protocol = isHttps ? 'wss' : 'ws'
  return `${protocol}://${host}/ws`
}

function backoffMs(attempt: number) {
  const base = 500
  const max = 20_000
  const exp = Math.min(max, base * 2 ** attempt)
  const jitter = Math.floor(Math.random() * 250)
  return exp + jitter
}

function safeParse(raw: string): RealtimeMessage | null {
  try {
    const obj = JSON.parse(raw) as unknown
    if (!obj || typeof obj !== 'object') return null
    const record = obj as Record<string, unknown>
    if (typeof record.type !== 'string') return null
    if (!('payload' in record)) return null
    return record as RealtimeMessage
  } catch {
    return null
  }
}

function scheduleReconnect() {
  if (reconnectTimer) window.clearTimeout(reconnectTimer)
  const ms = backoffMs(reconnectAttempt++)
  if (reconnectAttempt === 1) {
    notify.error('Realtime disconnected', 'Reconnecting…')
  }
  reconnectTimer = window.setTimeout(() => {
    void ensureConnected()
  }, ms)
}

async function ensureConnected() {
  if (socket && socket.readyState === WebSocket.OPEN) return
  if (connectPromise) return connectPromise

  connectPromise = new Promise<void>((resolve) => {
    const ws = new WebSocket(getWsUrl())
    socket = ws

    ws.onopen = () => {
      reconnectAttempt = 0
      connectPromise = null
      notify.success('Realtime connected')
      resolve()
    }

    ws.onmessage = (ev) => {
      const msg = safeParse(String(ev.data))
      if (!msg) return

      if (msg.type === 'post.created') {
        const mapped: RealtimeMessage = { type: 'new_post', payload: msg.payload }
        for (const l of listeners) l(mapped)
      } else if (msg.type === 'alert.created') {
        const mapped: RealtimeMessage = { type: 'new_alert', payload: msg.payload }
        for (const l of listeners) l(mapped)
      } else {
        for (const l of listeners) l(msg)
      }
    }

    ws.onclose = () => {
      connectPromise = null
      scheduleReconnect()
    }
  })

  return connectPromise
}

export function useRealtimeFeed(options?: { enabled?: boolean }) {
  const enabled = options?.enabled ?? true
  const [newPosts, setNewPosts] = useState<Post[]>([])
  const [newAlerts, setNewAlerts] = useState<Alert[]>([])
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting')

  const clear = useMemo(
    () => ({
      posts: () => setNewPosts([]),
      alerts: () => setNewAlerts([]),
    }),
    [],
  )

  const mountedRef = useRef(false)

  useEffect(() => {
    if (!enabled) return
    mountedRef.current = true

    const listener: Listener = (msg) => {
      if (!mountedRef.current) return
      if (msg.type === 'hello') setStatus('connected')
      if (msg.type === 'new_post') setNewPosts((prev) => [msg.payload, ...prev].slice(0, 50))
      if (msg.type === 'new_alert') setNewAlerts((prev) => [msg.payload, ...prev].slice(0, 50))
      if (msg.type === 'alert.updated') {
        setNewAlerts((prev) => {
          const idx = prev.findIndex((a) => a.id === msg.payload.id)
          if (idx === -1) return prev
          const copy = prev.slice()
          copy[idx] = msg.payload
          return copy
        })
      }
    }

    listeners.add(listener)
    setStatus('connecting')
    void ensureConnected()
      .then(() => {
        if (mountedRef.current) setStatus('connected')
      })
      .catch(() => {
        if (mountedRef.current) setStatus('disconnected')
      })

    return () => {
      mountedRef.current = false
      listeners.delete(listener)
      if (listeners.size === 0) {
        socket?.close()
        socket = null
        connectPromise = null
        if (reconnectTimer) window.clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
    }
  }, [enabled])

  return { newPosts, newAlerts, clear, status }
}

