import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from './ui/button'

/** Lê a preferência salva (ou do sistema) na primeira renderização. */
function getInitialTheme() {
  if (typeof window === 'undefined') return 'light'
  const saved = localStorage.getItem('typeflow-theme')
  if (saved) return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('typeflow-theme', theme)
  }, [theme])

  return [theme, setTheme]
}

export default function ThemeToggle() {
  const [theme, setTheme] = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label="Alternar tema"
      title="Alternar tema"
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  )
}
