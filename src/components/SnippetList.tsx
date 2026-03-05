import { AnimatePresence } from 'framer-motion'
import { SnippetItem } from './SnippetItem'
import type { Snippet } from '@/hooks/useTabs'

interface SnippetListProps {
  snippets: Snippet[]
  onCopy: (text: string) => void
  onDelete: (index: number) => void
  onEdit: (index: number, newText: string) => void
}

export function SnippetList({ snippets, onCopy, onDelete, onEdit }: SnippetListProps) {
  return (
    <div className="flex-1 overflow-y-auto py-2" style={{ scrollbarWidth: 'thin' }}>
      <AnimatePresence mode="popLayout">
        {snippets.map((snippet, index) => (
          <SnippetItem
            key={`${snippet.createdAt}-${index}`}
            text={snippet.text}
            index={index}
            onCopy={onCopy}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
