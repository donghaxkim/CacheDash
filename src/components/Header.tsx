import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  theme: 'dark' | 'light'
  onToggleTheme: () => void
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  return (
    <header
      className="flex items-center justify-between shrink-0"
      style={{ padding: '1.1rem 1.5rem', borderBottom: '1px solid var(--color-border-light)' }}
    >
      <span
        className="text-sm font-semibold tracking-tight"
        style={{ color: 'var(--color-text-primary)' }}
      >
        CacheDash
      </span>
      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
    </header>
  )
}
