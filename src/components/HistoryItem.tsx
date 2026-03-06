import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { timeAgo } from '@/lib/utils'

interface HistoryItemProps {
  text?: string
  imageDataUrl?: string
  timestamp: number
  index: number
  onCopy: (text?: string, imageDataUrl?: string) => void
}

export function HistoryItem({ text, imageDataUrl, timestamp, index, onCopy }: HistoryItemProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    onCopy(text, imageDataUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  const isImage = !!imageDataUrl

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{
        opacity: 1,
        y: 0,
        backgroundColor: copied ? 'var(--color-accent)' : 'transparent',
      }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.15, delay: index * 0.02 }}
      onClick={handleCopy}
      className="flex cursor-pointer rounded-md"
      style={{
        margin: '0 1rem',
        padding: '0.6rem 0.85rem',
        gap: '0.5rem',
        minHeight: '2.75rem',
        flexDirection: isImage ? 'column' : 'row',
        alignItems: isImage ? 'flex-start' : 'center',
      }}
      whileHover={{ backgroundColor: 'var(--color-bg-hover)' }}
    >
      {isImage ? (
        <div
          className="w-full rounded overflow-hidden"
          style={{
            height: '100px',
            background: 'var(--color-bg-hover)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src={imageDataUrl}
            alt="Clipboard image"
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />
        </div>
      ) : (
        <span
          className="flex-1 text-[13px] leading-relaxed overflow-hidden text-ellipsis whitespace-nowrap"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {text}
        </span>
      )}
      <AnimatePresence mode="wait">
        {copied ? (
          <motion.span
            key="copied"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.15 }}
            className="text-[11px] font-medium shrink-0 ml-auto"
            style={{ color: 'var(--color-accent-strong)' }}
          >
            Copied
          </motion.span>
        ) : (
          <motion.span
            key="time"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="text-[11px] shrink-0 ml-auto"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            {timeAgo(timestamp)}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
