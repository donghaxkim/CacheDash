// Offscreen document: polls system clipboard and sends changes to background

let lastClipboardText = ''

function readClipboard(): string {
  const textarea = document.getElementById('clipboard-area') as HTMLTextAreaElement
  textarea.value = ''
  textarea.focus()
  document.execCommand('paste')
  return textarea.value.trim()
}

function pollClipboard() {
  try {
    const text = readClipboard()
    if (text && text !== lastClipboardText) {
      lastClipboardText = text
      chrome.runtime.sendMessage({ type: 'CLIPBOARD_CHANGED', text })
    }
  } catch {
    // Silently ignore clipboard read failures
  }
}

// Poll every 3 seconds
setInterval(pollClipboard, 3000)

// Initial read
setTimeout(pollClipboard, 1000)
