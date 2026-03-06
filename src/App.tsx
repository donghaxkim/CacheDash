import { AnimatePresence, motion } from 'framer-motion'
import { useTheme } from '@/hooks/useTheme'
import { useTabs } from '@/hooks/useTabs'
import { useClipboardHistory } from '@/hooks/useClipboardHistory'
import { useToast } from '@/hooks/useToast'
import { Header } from '@/components/Header'
import { TabBar } from '@/components/TabBar'
import { SnippetList } from '@/components/SnippetList'
import { HistoryList } from '@/components/HistoryList'
import { EmptyState } from '@/components/EmptyState'
import { InputBar } from '@/components/InputBar'
import { Toast } from '@/components/Toast'

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const {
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
  } = useTabs()
  const { history } = useClipboardHistory(isHistory)
  const { toast, showToast } = useToast()

  const copyToClipboard = async (text?: string, imageDataUrl?: string) => {
    try {
      if (imageDataUrl) {
        const res = await fetch(imageDataUrl)
        const blob = await res.blob()
        await navigator.clipboard.write([
          new ClipboardItem({ [blob.type]: blob }),
        ])
        chrome.runtime.sendMessage({ type: 'ADD_TO_HISTORY', imageDataUrl })
      } else if (text) {
        await navigator.clipboard.writeText(text)
        chrome.runtime.sendMessage({ type: 'ADD_TO_HISTORY', text })
      }
    } catch {
      showToast('Failed to copy')
    }
  }

  const renderContent = () => {
    if (isHistory) {
      if (history.length === 0) {
        return <EmptyState message="Your clipboard history will appear here." />
      }
      return <HistoryList history={history} onCopy={copyToClipboard} />
    }

    if (!activeTab) return null

    if (activeTab.snippets.length === 0) {
      const msg = activeTab.pinned
        ? 'Pin your most-used snippets here.'
        : 'No snippets yet. Add one below.'
      return <EmptyState message={msg} />
    }

    return (
      <SnippetList
        snippets={activeTab.snippets}
        onCopy={copyToClipboard}
        onDelete={deleteSnippet}
        onEdit={editSnippet}
        onReorder={reorderSnippets}
      />
    )
  }

  return (
    <div
      className="w-[380px] h-[520px] flex flex-col overflow-hidden rounded-[14px]"
      style={{ background: 'var(--color-bg)' }}
    >
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <TabBar
        tabs={state.tabs}
        activeTab={state.activeTab}
        onSwitch={switchTab}
        onAddTab={addTab}
        onRenameTab={renameTab}
        onDeleteTab={deleteTab}
        onReorderTabs={reorderTabs}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={state.activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="flex-1 flex flex-col overflow-hidden"
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>

      {!isHistory && <InputBar onAdd={addSnippet} />}

      <Toast message={toast} />
    </div>
  )
}
