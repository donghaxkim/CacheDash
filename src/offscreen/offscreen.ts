// Offscreen document: polls system clipboard and sends changes to background

let lastClipboardText = ''
let lastClipboardImageHash = ''

function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
  }
  return hash.toString(36)
}

function extractImageAsDataUrl(img: HTMLImageElement): string | null {
  const canvas = document.getElementById('clipboard-canvas') as HTMLCanvasElement
  if (!canvas || !img.naturalWidth) return null
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.drawImage(img, 0, 0)
  return canvas.toDataURL('image/png')
}

function pollClipboard() {
  const area = document.getElementById('clipboard-area') as HTMLDivElement
  if (!area) return

  // Clear and paste
  area.innerHTML = ''
  area.focus()
  document.execCommand('paste')

  // Check for pasted images
  const img = area.querySelector('img')
  if (img) {
    const processImage = () => {
      const dataUrl = extractImageAsDataUrl(img)
      if (dataUrl) {
        const hash = simpleHash(dataUrl)
        if (hash !== lastClipboardImageHash) {
          lastClipboardImageHash = hash
          lastClipboardText = ''
          chrome.runtime.sendMessage({ type: 'CLIPBOARD_CHANGED', imageDataUrl: dataUrl })
        }
      }
    }

    if (img.complete && img.naturalWidth) {
      processImage()
    } else {
      img.onload = processImage
    }
    return
  }

  // Check for text
  const text = area.innerText.trim()
  if (text && text !== lastClipboardText) {
    lastClipboardText = text
    lastClipboardImageHash = ''
    chrome.runtime.sendMessage({ type: 'CLIPBOARD_CHANGED', text })
  }
}

// Poll every 3 seconds
setInterval(pollClipboard, 3000)

// Initial read
setTimeout(pollClipboard, 1000)
