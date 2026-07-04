import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, MoreVertical } from 'lucide-react'
import { useChatStore } from '../store/useChatStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { aiEngine } from '../lib/ai/engine'
import ChatBubble from '../components/chat/ChatBubble'
import MessageInput from '../components/chat/MessageInput'

export default function ChatScreen() {
  const { chatId } = useParams<{ chatId: string }>()
  const navigate = useNavigate()
  const { messages, openChat, addMessage } = useChatStore()
  const modelStatus = useSettingsStore((s) => s.modelStatus)
  const [streamingText, setStreamingText] = useState('')

  useEffect(() => {
    if (chatId) openChat(chatId)
  }, [chatId, openChat])

  const handleSend = async (text: string) => {
    await addMessage({ chatId: chatId!, role: 'user', text })

    if (modelStatus !== 'ready') {
      await addMessage({
        chatId: chatId!,
        role: 'assistant',
        text: 'The AI model is still downloading. Please wait, then try again.',
      })
      return
    }

    setStreamingText('')
    try {
      const fullText = await aiEngine.generate(text, undefined, (chunk) => {
        setStreamingText((prev) => prev + chunk)
      })
      await addMessage({ chatId: chatId!, role: 'assistant', text: fullText })
    } catch (err) {
      await addMessage({
        chatId: chatId!,
        role: 'assistant',
        text: 'Something went wrong generating a response.',
      })
      console.error(err)
    } finally {
      setStreamingText('')
    }
  }

  return (
    <div className="flex h-full flex-col bg-black">
      <header className="flex items-center justify-between px-4 py-4">
        <button onClick={() => navigate('/')} aria-label="Back" className="text-primary">
          <ChevronLeft size={22} strokeWidth={1.75} />
        </button>
        <h1 className="tracking-widest text-sm font-semibold text-primary">KISU</h1>
        <button aria-label="More options" className="text-primary">
          <MoreVertical size={20} strokeWidth={1.75} />
        </button>
      </header>

      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-4 py-2">
        {modelStatus !== 'ready' && (
          <div className="rounded-xl bg-card px-4 py-3 text-center text-xs text-muted">
            AI model not downloaded yet. Go to Settings → Model → Download.
          </div>
        )}
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-sm text-muted">
            Start the conversation
          </div>
        ) : (
          messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)
        )}
        {streamingText && (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-2xl bg-card px-4 py-3 text-primary">
              <p className="text-sm leading-relaxed">{streamingText}</p>
            </div>
          </div>
        )}
      </div>

      <MessageInput onSend={handleSend} disabled={modelStatus !== 'ready'} />
    </div>
  )
}
