import { useState, useEffect, useCallback } from 'react'
import type { HistoryItem, HistoryResponse } from '@/lib/messages'
import { EXPIRY_MS } from '@/lib/constants'

export function useClipboardHistory(active: boolean) {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(false)

  const fetchHistory = useCallback(async () => {
    setLoading(true)
    try {
      const response = await new Promise<HistoryResponse>((resolve) => {
        chrome.runtime.sendMessage({ type: 'GET_HISTORY' }, resolve)
      })
      const items = (response?.history || []).filter(
        (item) => Date.now() - item.timestamp < EXPIRY_MS
      )
      setHistory(items)
    } catch {
      setHistory([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    fetchHistory()
    const interval = setInterval(fetchHistory, 5000)
    return () => clearInterval(interval)
  }, [active, fetchHistory])

  return { history, loading }
}
