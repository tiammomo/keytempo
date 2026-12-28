import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { startDesk } from '../packages/web/root'
import '../packages/web/fonts/index.css'
import './theme.css'
import './frame.css'
import App from './App'

function Workspace() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  function toggle() {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    setDark(!dark)
    try { localStorage.setItem('KeyTempo.theme', theme) } catch { /* Storage is optional. */ }
  }
  return (
    <div className="desk-workspace">
      <header className="project-header">
        <strong>KeyTempo</strong>
        <span>缓存与过期时间</span>
        <button type="button" aria-label="切换主题" aria-pressed={dark} onClick={toggle}>
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </header>
      <div className="tool"><App /></div>
    </div>
  )
}

let dark = window.matchMedia('(prefers-color-scheme: dark)').matches
try {
  const saved = localStorage.getItem('KeyTempo.theme')
  if (saved) dark = saved === 'dark'
} catch { /* Use the OS preference when storage is disabled. */ }
document.documentElement.dataset.theme = dark ? 'dark' : 'light'
startDesk(Workspace)
