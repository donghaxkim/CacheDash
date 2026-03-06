import { AnimatePresence } from 'framer-motion'
import { HistoryItem } from './HistoryItem'
import type { HistoryItem as HistoryItemType } from '@/lib/messages'

interface HistoryListProps {
  history: HistoryItemType[]
  onCopy: (text?: string, imageDataUrl?: string) => void
}

export function HistoryList({ history, onCopy }: HistoryListProps) {
  return (
    <div className="flex-1 overflow-y-auto py-2" style={{ scrollbarWidth: 'thin' }}>
      <AnimatePresence mode="popLayout">
        {history.map((item, index) => (
          <HistoryItem
            key={`${item.timestamp}-${index}`}
            text={item.text}
            imageDataUrl={item.imageDataUrl}
            timestamp={item.timestamp}
            index={index}
            onCopy={onCopy}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
