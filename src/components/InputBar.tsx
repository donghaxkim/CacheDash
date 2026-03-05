import { useState, useRef } from 'react'
import { motion } from 'framer-motion'

interface InputBarProps {
  onAdd: (text: string) => void
}

export function InputBar({ onAdd }: InputBarProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = () => {
    if (value.trim()) {
      onAdd(value)
      setValue('')
    }
  }

  return (
    <div
      className="flex items-center shrink-0"
      style={{
        gap: '0.75rem',
        padding: '1rem 1.5rem',
        borderTop: '1px solid var(--color-border-light)',
        background: 'var(--color-bg)',
      }}
    >
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
        placeholder="Type a snippet and press Enter…"
        autoComplete="off"
        spellCheck={false}
        className="flex-1 text-[13px] rounded-[10px] outline-none"
        style={{
          fontFamily: 'inherit',
          padding: '0.6rem 1rem',
          color: 'var(--color-text-primary)',
          background: 'var(--color-bg-secondary)',
          border: '1px solid transparent',
          transition: 'all 0.12s ease',
        }}
        onFocus={(e) => {
          e.currentTarget.style.background = 'var(--color-bg)'
          e.currentTarget.style.borderColor = 'var(--color-border)'
        }}
        onBlur={(e) => {
          e.currentTarget.style.background = 'var(--color-bg-secondary)'
          e.currentTarget.style.borderColor = 'transparent'
        }}
      />
      <motion.button
        onClick={submit}
        className="flex items-center justify-center w-9 h-9 rounded-[10px] cursor-pointer text-sm font-medium shrink-0"
        style={{
          background: 'transparent',
          border: '1px solid var(--color-border)',
          color: 'var(--color-text-secondary)',
        }}
        whileHover={{
          backgroundColor: 'var(--color-bg-hover)',
          borderColor: 'var(--color-text-tertiary)',
        }}
        whileTap={{ scale: 0.95 }}
      >
        +
      </motion.button>
    </div>
  )
}
