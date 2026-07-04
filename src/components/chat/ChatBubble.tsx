import { ChatMessage } from '../../lib/db'

interface ChatBubbleProps {
  message: ChatMessage
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser ? 'bg-primary text-black' : 'bg-card text-primary'
        }`}
      >
        {message.imageBlob && (
          <img
            src={URL.createObjectURL(message.imageBlob)}
            alt="attachment"
            className="mb-2 rounded-xl"
          />
        )}
        <p className="text-sm leading-relaxed">{message.text}</p>
        <span
          className={`mt-1 block text-[10px] ${
            isUser ? 'text-black/60' : 'text-muted'
          }`}
        >
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  )
}
