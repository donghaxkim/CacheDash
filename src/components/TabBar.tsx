import { useState, useRef, useEffect } from 'react'
import { motion, Reorder } from 'framer-motion'
import type { Tab } from '@/hooks/useTabs'

interface TabBarProps {
  tabs: Tab[]
  activeTab: string
  onSwitch: (id: string) => void
  onAddTab: (name: string) => void
  onRenameTab: (id: string, name: string) => void
  onDeleteTab: (id: string) => void
  onReorderTabs: (tabs: Tab[]) => void
}

export function TabBar({ tabs, activeTab, onSwitch, onAddTab, onRenameTab, onDeleteTab, onReorderTabs }: TabBarProps) {
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [contextMenu, setContextMenu] = useState<{ tabId: string; x: number; y: number } | null>(null)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const renameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (adding && inputRef.current) inputRef.current.focus()
  }, [adding])

  useEffect(() => {
    if (renaming && renameRef.current) {
      renameRef.current.focus()
      renameRef.current.select()
    }
  }, [renaming])

  const commitAdd = () => {
    if (newName.trim()) onAddTab(newName.trim())
    setAdding(false)
    setNewName('')
  }

  const commitRename = () => {
    if (renaming && renameValue.trim()) onRenameTab(renaming, renameValue.trim())
    setRenaming(null)
    setRenameValue('')
  }

  const handleContext = (e: React.MouseEvent, tabId: string) => {
    e.preventDefault()
    setContextMenu({ tabId, x: e.clientX, y: e.clientY })
  }

  useEffect(() => {
    const close = () => setContextMenu(null)
    if (contextMenu) {
      document.addEventListener('click', close)
      return () => document.removeEventListener('click', close)
    }
  }, [contextMenu])

  return (
    <nav
      className="flex items-center shrink-0 overflow-x-auto"
      style={{ gap: '0.5rem', padding: '0.65rem 1.25rem', borderBottom: '1px solid var(--color-border-light)', scrollbarWidth: 'none' }}
    >
      {/* Pinned tab */}
      {tabs.filter(t => t.pinned).map((tab) => (
        <TabButton
          key={tab.id}
          label={tab.name}
          active={activeTab === tab.id}
          onClick={() => onSwitch(tab.id)}
        />
      ))}

      {/* History tab */}
      <TabButton
        label="History"
        active={activeTab === 'history'}
        onClick={() => onSwitch('history')}
      />

      {/* Custom tabs (draggable) */}
      <Reorder.Group
        as="div"
        axis="x"
        values={tabs.filter(t => !t.pinned)}
        onReorder={(reordered) => {
          const pinned = tabs.filter(t => t.pinned)
          onReorderTabs([...pinned, ...reordered])
        }}
        className="flex items-center"
        style={{ gap: '0.5rem' }}
      >
        {tabs.filter(t => !t.pinned).map((tab) => (
          <Reorder.Item
            key={tab.id}
            value={tab}
            dragListener={renaming !== tab.id}
            style={{ listStyle: 'none' }}
          >
            {renaming === tab.id ? (
              <input
                ref={renameRef}
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename()
                  if (e.key === 'Escape') setRenaming(null)
                }}
                onBlur={commitRename}
                maxLength={24}
                className="text-xs font-medium px-2 py-1 rounded outline-none w-16"
                style={{
                  background: 'var(--color-bg)',
                  color: 'var(--color-text-primary)',
                  border: '1px solid var(--color-border)',
                }}
              />
            ) : (
              <TabButton
                label={tab.name}
                active={activeTab === tab.id}
                onClick={() => onSwitch(tab.id)}
                onContextMenu={(e) => handleContext(e, tab.id)}
              />
            )}
          </Reorder.Item>
        ))}
      </Reorder.Group>

      {/* Add tab input or button */}
      {adding ? (
        <input
          ref={inputRef}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitAdd()
            if (e.key === 'Escape') { setAdding(false); setNewName('') }
          }}
          onBlur={commitAdd}
          placeholder="Name…"
          maxLength={24}
          className="text-xs font-medium px-2 py-1 rounded outline-none w-16"
          style={{
            background: 'var(--color-bg)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
          }}
        />
      ) : (
        <motion.button
          onClick={() => setAdding(true)}
          className="flex items-center justify-center w-7 h-7 rounded-md cursor-pointer border-none shrink-0 text-[13px] font-medium"
          style={{ background: 'transparent', color: 'var(--color-text-tertiary)' }}
          whileHover={{ scale: 1.1, backgroundColor: 'var(--color-bg-hover)' }}
          whileTap={{ scale: 0.9 }}
        >
          +
        </motion.button>
      )}

      {/* Context menu */}
      {contextMenu && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.1 }}
          className="fixed z-50 rounded-md p-1 min-w-[120px]"
          style={{
            left: Math.min(contextMenu.x, 220),
            top: Math.min(contextMenu.y, 400),
            background: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.1), 0 0px 0px 1px rgba(0,0,0,0.04)',
          }}
        >
          <button
            onClick={() => {
              const tab = tabs.find(t => t.id === contextMenu.tabId)
              if (tab) { setRenaming(tab.id); setRenameValue(tab.name) }
              setContextMenu(null)
            }}
            className="flex w-full px-3 py-1.5 rounded text-xs cursor-pointer border-none"
            style={{ background: 'transparent', color: 'var(--color-text-primary)' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-bg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            Rename
          </button>
          <button
            onClick={() => { onDeleteTab(contextMenu.tabId); setContextMenu(null) }}
            className="flex w-full px-3 py-1.5 rounded text-xs cursor-pointer border-none"
            style={{ background: 'transparent', color: 'var(--color-danger)' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-danger-bg)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            Delete
          </button>
        </motion.div>
      )}
    </nav>
  )
}

function TabButton({
  label,
  active,
  onClick,
  onContextMenu,
}: {
  label: string
  active: boolean
  onClick: () => void
  onContextMenu?: (e: React.MouseEvent) => void
}) {
  return (
    <motion.button
      onClick={onClick}
      onContextMenu={onContextMenu}
      className="rounded-md text-[13px] font-medium cursor-pointer border-none whitespace-nowrap select-none"
      style={{
        padding: '0.4rem 0.75rem',
        background: active ? 'var(--color-bg-active)' : 'transparent',
        color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
        fontWeight: active ? 600 : 500,
      }}
      whileHover={{ backgroundColor: active ? undefined : 'var(--color-bg-hover)' }}
      whileTap={{ scale: 0.95 }}
    >
      {label}
    </motion.button>
  )
}
