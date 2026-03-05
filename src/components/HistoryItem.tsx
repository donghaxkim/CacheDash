import { useState } from 'react'
import { motion } from 'framer-motion'
import { timeAgo } from '@/lib/utils'

interface HistoryItemProps {
  text: string
  timestamp: number
  index: number
  onCopy: (text: string) => void
}

export function HistoryItem({ text, timestamp, index, onCopy }: HistoryItemProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    onCopy(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 500)
  }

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
      className="flex items-center cursor-pointer rounded-md"
      style={{ margin: '0 1rem', padding: '0.6rem 0.85rem', gap: '0.5rem', minHeight: '2.75rem' }}
      whileHover={{ backgroundColor: 'var(--color-bg-hover)' }}
    >
      <span
        className="flex-1 text-[13px] leading-relaxed overflow-hidden text-ellipsis whitespace-nowrap"
        style={{ color: 'var(--color-text-primary)' }}
      >
        {text}
      </span>
      <span
        className="text-[11px] shrink-0 ml-auto"
        style={{ color: 'var(--color-text-tertiary)' }}
      >
        {timeAgo(timestamp)}
      </span>
    </motion.div>
  )
}
