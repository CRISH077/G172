import { NavLink } from 'react-router-dom'
import { MessageCircle, Image as ImageIcon, History, Settings } from 'lucide-react'

const tabs = [
  { to: '/', label: 'Chat', icon: MessageCircle, end: true },
  { to: '/image', label: 'Image', icon: ImageIcon, end: false },
  { to: '/history', label: 'History', icon: History, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
]

export default function BottomNav() {
  return (
    <nav className="flex items-center justify-around border-t border-border bg-black px-2 py-3">
      {tabs.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-3 py-1 ${
              isActive ? 'text-primary' : 'text-muted'
            }`
          }
        >
          <Icon size={22} strokeWidth={1.75} />
          <span className="text-xs">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
