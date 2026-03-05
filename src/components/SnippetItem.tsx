import { useState, useRef, useEffect } from 'react'
import { AnimatePresence, Reorder, motion } from 'framer-motion'
import type { Snippet } from '@/hooks/useTabs'

interface SnippetItemProps {
  snippet: Snippet
  index: number
  onCopy: (text: string) => void
  onDelete: (index: number) => void
  onEdit: (index: number, newText: string) => void
}

export function SnippetItem({ snippet, index, onCopy, onDelete, onEdit }: SnippetItemProps) {
  const { text } = snippet
  const [copied, setCopied] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(text)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const editRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing && editRef.current) {
      editRef.current.focus()
      editRef.current.select()
    }
  }, [editing])

  useEffect(() => {
    if (contextMenu) {
      const close = () => setContextMenu(null)
      document.addEventListener('click', close)
      return () => document.removeEventListener('click', close)
    }
  }, [contextMenu])

  const handleCopy = () => {
    onCopy(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  const commitEdit = () => {
    if (editValue.trim()) onEdit(index, editValue.trim())
    setEditing(false)
  }

  return (
    <>
      <Reorder.Item
        value={snippet}
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: 1,
          y: 0,
          backgroundColor: copied ? 'var(--color-accent)' : 'transparent',
        }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.15, delay: index * 0.02 }}
        onClick={editing ? undefined : handleCopy}
        onContextMenu={(e) => {
          e.preventDefault()
          setContextMenu({ x: e.clientX, y: e.clientY })
        }}
        className="flex items-center cursor-pointer relative group rounded-md"
        style={{ margin: '0 0.5rem', padding: '0.6rem 0.85rem', gap: '0.5rem', minHeight: '2.75rem', transition: 'background-color 0.15s ease', listStyle: 'none', borderBottom: '1px solid var(--color-border-light)' }}
        whileHover={copied ? {} : { backgroundColor: 'var(--color-bg-hover)' }}
        whileDrag={{ scale: 1.02, boxShadow: '0 4px 16px rgba(0,0,0,0.12)', zIndex: 50 }}
      >
        {editing ? (
          <input
            ref={editRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitEdit()
              if (e.key === 'Escape') setEditing(false)
            }}
            onBlur={commitEdit}
            maxLength={500}
            className="flex-1 text-[13px] px-2 py-1 rounded outline-none"
            style={{
              fontFamily: 'inherit',
              color: 'var(--color-text-primary)',
              background: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
            }}
          />
        ) : (
          <>
            <span
              className="flex-1 text-[13px] leading-relaxed overflow-hidden text-ellipsis whitespace-nowrap pointer-events-none"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {text}
            </span>
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.span
                  key="copied"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  className="text-[11px] font-medium shrink-0 pointer-events-none"
                  style={{ color: 'var(--color-accent-strong)' }}
                >
                  Copied
                </motion.span>
              ) : (
                <motion.button
                  key="delete"
                  onClick={(e) => { e.stopPropagation(); onDelete(index) }}
                  className="text-[11px] w-5 h-5 flex items-center justify-center rounded cursor-pointer border-none opacity-0 group-hover:opacity-100 shrink-0"
                  style={{ background: 'transparent', color: 'var(--color-text-tertiary)' }}
                  whileHover={{
                    backgroundColor: 'var(--color-danger-bg)',
                    color: 'var(--color-danger)',
                  }}
                  transition={{ duration: 0.1 }}
                >
                  x
                </motion.button>
              )}
            </AnimatePresence>
          </>
        )}
      </Reorder.Item>

      {/* Snippet context menu */}
      {contextMenu && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.1 }}
          className="fixed z-50 rounded-md p-1 min-w-[100px]"
          style={{
            left: Math.min(contextMenu.x, 240),
            top: Math.min(contextMenu.y, 400),
            background: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.1), 0 0px 0px 1px rgba(0,0,0,0.04)',
          }}
        >
          <button
            onClick={() => { setEditing(true); setEditValue(text); setContextMenu(null) }}
            className="flex w-full px-3 py-1.5 rounded text-xs cursor-pointer border-none"
            style={{ background: 'transparent', color: 'var(--color-text-primary)' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-bg-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            Edit
          </button>
          <button
            onClick={() => { onDelete(index); setContextMenu(null) }}
            className="flex w-full px-3 py-1.5 rounded text-xs cursor-pointer border-none"
            style={{ background: 'transparent', color: 'var(--color-danger)' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-danger-bg)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            Delete
          </button>
        </motion.div>
      )}
    </>
  )
}
