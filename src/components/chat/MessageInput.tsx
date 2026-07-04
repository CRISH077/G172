import { useState } from 'react'
import { Paperclip, ArrowUp } from 'lucide-react'

interface MessageInputProps {
  onSend: (text: string) => void
  onAttach?: () => void
  disabled?: boolean
}

export default function MessageInput({ onSend, onAttach, disabled }: MessageInputProps) {
  const [text, setText] = useState('')

  const handleSend = () => {
    if (!text.trim() || disabled) return
    onSend(text.trim())
    setText('')
  }

  return (
    <div className="flex items-center gap-2 px-4 py-3">
      <button
        onClick={onAttach}
        disabled={disabled}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-primary disabled:opacity-40"
        aria-label="Attach"
      >
        <Paperclip size={18} strokeWidth={1.75} />
      </button>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        disabled={disabled}
        placeholder={disabled ? 'Waiting for AI model...' : 'Message KISU...'}
        className="flex-1 rounded-full bg-card px-4 py-3 text-sm text-primary placeholder:text-muted outline-none disabled:opacity-40"
      />
      <button
        onClick={handleSend}
        disabled={disabled}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-black disabled:opacity-40"
        aria-label="Send"
      >
        <ArrowUp size={18} strokeWidth={2} />
      </button>
    </div>
  )
}
