import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, MessageSquare, Pin } from 'lucide-react'
import { useChatStore } from '../store/useChatStore'
import BottomNav from '../components/layout/BottomNav'

export default function ChatListScreen() {
  const navigate = useNavigate()
  const { chats, loadChats, createChat } = useChatStore()
  const [tab, setTab] = useState<'all' | 'pinned' | 'recent'>('all')

  useEffect(() => {
    loadChats()
  }, [loadChats])

  const handleNewChat = async () => {
    const id = await createChat()
    navigate(`/chat/${id}`)
  }

  const filteredChats =
    tab === 'pinned' ? chats.filter((c) => c.pinned) : chats

  return (
    <div className="flex h-full flex-col bg-black">
      <header className="flex items-center justify-between px-4 py-4">
        <h1 className="tracking-widest text-sm font-semibold text-primary">
          KISU
        </h1>
        <button aria-label="Search" className="text-primary">
          <Search size={20} strokeWidth={1.75} />
        </button>
      </header>

      <div className="flex gap-6 border-b border-border px-4">
        {(['all', 'pinned', 'recent'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 text-sm capitalize ${
              tab === t
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted'
            }`}
          >
            {t === 'all' ? 'All Chats' : t}
          </button>
        ))}
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-2">
        {filteredChats.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-muted">
            <MessageSquare size={32} strokeWidth={1.5} />
            <p className="text-sm">No chats yet. Start a new one.</p>
          </div>
        ) : (
          filteredChats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => navigate(`/chat/${chat.id}`)}
              className="flex w-full items-center gap-3 border-b border-border py-4 text-left"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card">
                <MessageSquare size={18} className="text-primary" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-primary">
                  {chat.title}
                </p>
                <p className="truncate text-xs text-muted">
                  {chat.lastMessagePreview || 'No messages yet'}
                </p>
              </div>
              {chat.pinned && <Pin size={14} className="text-muted" />}
            </button>
          ))
        )}
      </div>

      <button
        onClick={handleNewChat}
        aria-label="New chat"
        className="absolute bottom-24 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-black shadow-lg"
      >
        <Plus size={24} strokeWidth={2} />
      </button>

      <BottomNav />
    </div>
  )
}
