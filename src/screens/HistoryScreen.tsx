import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageSquare, Trash2 } from 'lucide-react'
import { useChatStore } from '../store/useChatStore'
import BottomNav from '../components/layout/BottomNav'

export default function HistoryScreen() {
  const navigate = useNavigate()
  const { chats, loadChats, removeChat } = useChatStore()

  useEffect(() => {
    loadChats()
  }, [loadChats])

  return (
    <div className="flex h-full flex-col bg-black">
      <header className="flex items-center justify-center px-4 py-4">
        <h1 className="tracking-widest text-sm font-semibold text-primary">KISU</h1>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4">
        {chats.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted">
            <MessageSquare size={32} strokeWidth={1.5} />
            <p className="text-sm">No history yet</p>
          </div>
        ) : (
          chats.map((chat) => (
            <div
              key={chat.id}
              className="flex items-center gap-3 border-b border-border py-4"
            >
              <button
                onClick={() => navigate(`/chat/${chat.id}`)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card">
                  <MessageSquare size={18} className="text-primary" strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-primary">
                    {chat.title}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {new Date(chat.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </button>
              <button
                onClick={() => removeChat(chat.id)}
                aria-label="Delete chat"
                className="text-muted"
              >
                <Trash2 size={18} strokeWidth={1.75} />
              </button>
            </div>
          ))
        )}
      </div>

      <BottomNav />
    </div>
  )
}
