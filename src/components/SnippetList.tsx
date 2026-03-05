import { Reorder } from 'framer-motion'
import { SnippetItem } from './SnippetItem'
import type { Snippet } from '@/hooks/useTabs'

interface SnippetListProps {
  snippets: Snippet[]
  onCopy: (text: string) => void
  onDelete: (index: number) => void
  onEdit: (index: number, newText: string) => void
  onReorder: (newSnippets: Snippet[]) => void
}

export function SnippetList({ snippets, onCopy, onDelete, onEdit, onReorder }: SnippetListProps) {
  return (
    <Reorder.Group
      axis="y"
      values={snippets}
      onReorder={onReorder}
      className="flex-1 overflow-y-auto py-2"
      style={{ scrollbarWidth: 'thin', listStyle: 'none', padding: '0.5rem 0.5rem', margin: 0 }}
    >
      {snippets.map((snippet, index) => (
        <SnippetItem
          key={snippet.createdAt}
          snippet={snippet}
          index={index}
          onCopy={onCopy}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </Reorder.Group>
  )
}
