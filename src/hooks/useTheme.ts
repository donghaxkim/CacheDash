import { useState, useEffect, useCallback } from 'react'
import { STORAGE_KEY_THEME } from '@/lib/constants'

type Theme = 'dark' | 'light'

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>('dark')

  useEffect(() => {
    chrome.storage.local.get(STORAGE_KEY_THEME, (result) => {
      const stored = result[STORAGE_KEY_THEME] as Theme | undefined
      setThemeState(stored ?? 'dark')
    })
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setThemeState(next)
    chrome.storage.local.set({ [STORAGE_KEY_THEME]: next })
  }, [theme])

  return { theme, toggleTheme }
}
