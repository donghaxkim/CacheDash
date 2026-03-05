const MAX_HISTORY = 100
const EXPIRY_MS = 24 * 60 * 60 * 1000

// Offscreen document management
async function ensureOffscreen() {
  const contexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT' as chrome.runtime.ContextType],
  })
  if (contexts.length === 0) {
    await chrome.offscreen.createDocument({
      url: 'src/offscreen/offscreen.html',
      reasons: ['CLIPBOARD' as chrome.offscreen.Reason],
      justification: 'Read system clipboard for clipboard history feature',
    })
  }
}

// Storage helpers
async function addToHistory(text: string) {
  if (!text?.trim()) return
  const data = await chrome.storage.local.get('clipboardHistory')
  let history = (data.clipboardHistory || []) as Array<{ text: string; timestamp: number }>

  // Remove duplicate
  history = history.filter((item) => item.text !== text)

  // Add to front
  history.unshift({ text, timestamp: Date.now() })

  // Trim
  if (history.length > MAX_HISTORY) {
    history = history.slice(0, MAX_HISTORY)
  }

  await chrome.storage.local.set({ clipboardHistory: history })
}

async function getHistory() {
  const data = await chrome.storage.local.get('clipboardHistory')
  return data.clipboardHistory || []
}

async function clearHistory() {
  await chrome.storage.local.set({ clipboardHistory: [] })
}

async function cleanupExpired() {
  const data = await chrome.storage.local.get('clipboardHistory')
  let history = (data.clipboardHistory || []) as Array<{ text: string; timestamp: number }>
  const cutoff = Date.now() - EXPIRY_MS
  history = history.filter((item) => item.timestamp > cutoff)
  await chrome.storage.local.set({ clipboardHistory: history })
}

// Message listener
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'ADD_TO_HISTORY') {
    addToHistory(message.text).then(() => sendResponse({ success: true }))
    return true
  }

  if (message.type === 'GET_HISTORY') {
    getHistory().then((history) => sendResponse({ history }))
    return true
  }

  if (message.type === 'CLEAR_HISTORY') {
    clearHistory().then(() => sendResponse({ success: true }))
    return true
  }

  if (message.type === 'CLIPBOARD_CHANGED') {
    addToHistory(message.text).then(() => sendResponse({ success: true }))
    return true
  }

  return false
})

// Alarms for periodic cleanup
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'clipboard-cleanup') {
    await cleanupExpired()
  }
})

// Initialize on install
chrome.runtime.onInstalled.addListener(async () => {
  // Initialize storage
  const result = await chrome.storage.local.get('cachedash_state')
  if (!result.cachedash_state) {
    await chrome.storage.local.set({
      cachedash_state: {
        tabs: [{ id: 'pinned', name: 'Pinned', pinned: true, snippets: [] }],
        activeTab: 'pinned',
      },
      clipboardHistory: [],
    })
  }

  // Set up cleanup alarm (every hour)
  chrome.alarms.create('clipboard-cleanup', { periodInMinutes: 60 })

  // Start offscreen document for clipboard monitoring
  await ensureOffscreen()
})

// Restart offscreen on startup
chrome.runtime.onStartup.addListener(async () => {
  await ensureOffscreen()
})
