import { useState, useEffect, useCallback, useRef } from 'react'
import { STORAGE_KEY_STATE } from '@/lib/constants'
import { genId } from '@/lib/utils'

export interface Snippet {
  text: string
  createdAt: number
}

export interface Tab {
  id: string
  name: string
  pinned: boolean
  snippets: Snippet[]
}

export interface AppState {
  tabs: Tab[]
  activeTab: string
}

const DEFAULT_STATE: AppState = {
  tabs: [{ id: 'pinned', name: 'Pinned', pinned: true, snippets: [] }],
  activeTab: 'pinned',
}

export function useTabs() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE)
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const save = useCallback((newState: AppState) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    saveTimeoutRef.current = setTimeout(() => {
      chrome.storage.local.set({ [STORAGE_KEY_STATE]: newState })
    }, 300)
  }, [])

  useEffect(() => {
    chrome.storage.local.get(STORAGE_KEY_STATE, (result) => {
      if (result[STORAGE_KEY_STATE]) {
        const loaded = result[STORAGE_KEY_STATE] as AppState
        if (!loaded.tabs.find((t) => t.id === 'pinned')) {
          loaded.tabs.unshift({ id: 'pinned', name: 'Pinned', pinned: true, snippets: [] })
        }
        setState(loaded)
      }
    })
  }, [])

  const update = useCallback(
    (fn: (prev: AppState) => AppState) => {
      setState((prev) => {
        const next = fn(prev)
        save(next)
        return next
      })
    },
    [save]
  )

  const switchTab = useCallback(
    (tabId: string) => {
      update((s) => ({ ...s, activeTab: tabId }))
    },
    [update]
  )

  const addTab = useCallback(
    (name: string) => {
      const newTab: Tab = { id: genId(), name, pinned: false, snippets: [] }
      update((s) => ({
        ...s,
        tabs: [...s.tabs, newTab],
        activeTab: newTab.id,
      }))
    },
    [update]
  )

  const renameTab = useCallback(
    (tabId: string, name: string) => {
      update((s) => ({
        ...s,
        tabs: s.tabs.map((t) => (t.id === tabId ? { ...t, name } : t)),
      }))
    },
    [update]
  )

  const deleteTab = useCallback(
    (tabId: string) => {
      update((s) => ({
        ...s,
        tabs: s.tabs.filter((t) => t.id !== tabId),
        activeTab: s.activeTab === tabId ? 'pinned' : s.activeTab,
      }))
    },
    [update]
  )

  const addSnippet = useCallback(
    (text: string) => {
      if (!text.trim()) return
      update((s) => ({
        ...s,
        tabs: s.tabs.map((t) =>
          t.id === s.activeTab
            ? { ...t, snippets: [...t.snippets, { text: text.trim(), createdAt: Date.now() }] }
            : t
        ),
      }))
    },
    [update]
  )

  const deleteSnippet = useCallback(
    (index: number) => {
      update((s) => ({
        ...s,
        tabs: s.tabs.map((t) =>
          t.id === s.activeTab ? { ...t, snippets: t.snippets.filter((_, i) => i !== index) } : t
        ),
      }))
    },
    [update]
  )

  const editSnippet = useCallback(
    (index: number, newText: string) => {
      if (!newText.trim()) return
      update((s) => ({
        ...s,
        tabs: s.tabs.map((t) =>
          t.id === s.activeTab
            ? {
                ...t,
                snippets: t.snippets.map((sn, i) =>
                  i === index ? { ...sn, text: newText.trim() } : sn
                ),
              }
            : t
        ),
      }))
    },
    [update]
  )

  const reorderTabs = useCallback(
    (newTabs: Tab[]) => {
      update((s) => ({ ...s, tabs: newTabs }))
    },
    [update]
  )

  const reorderSnippets = useCallback(
    (newSnippets: Snippet[]) => {
      update((s) => ({
        ...s,
        tabs: s.tabs.map((t) =>
          t.id === s.activeTab ? { ...t, snippets: newSnippets } : t
        ),
      }))
    },
    [update]
  )

  const activeTab = state.tabs.find((t) => t.id === state.activeTab) ?? null
  const isHistory = state.activeTab === 'history'

  return {
    state,
    activeTab,
    isHistory,
    switchTab,
    addTab,
    renameTab,
    deleteTab,
    addSnippet,
    deleteSnippet,
    editSnippet,
    reorderTabs,
    reorderSnippets,
  }
}
