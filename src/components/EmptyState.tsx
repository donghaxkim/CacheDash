import { motion } from 'framer-motion'

interface EmptyStateProps {
  message: string
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="flex-1 flex flex-col items-center justify-center gap-3 px-8"
      style={{ color: 'var(--color-text-tertiary)' }}
    >
      <p className="text-xs text-center leading-relaxed">{message}</p>
    </motion.div>
  )
}
