import { ReactNode } from 'react'

interface TopBarProps {
  title?: string
  left?: ReactNode
  right?: ReactNode
}

export default function TopBar({ title = 'KISU', left, right }: TopBarProps) {
  return (
    <header className="flex items-center justify-between px-4 py-4">
      <div className="w-10">{left}</div>
      <h1 className="tracking-widest text-sm font-semibold text-primary">{title}</h1>
      <div className="w-10 flex justify-end">{right}</div>
    </header>
  )
}
