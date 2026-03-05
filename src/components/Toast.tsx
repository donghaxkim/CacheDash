import { AnimatePresence, motion } from 'framer-motion'

interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 10, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 10, x: '-50%' }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-14 left-1/2 px-4 py-2 text-xs font-medium rounded-md z-[2000] pointer-events-none"
          style={{
            background: 'var(--color-text-primary)',
            color: 'var(--color-bg)',
          }}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
