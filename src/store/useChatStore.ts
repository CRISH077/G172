import { create } from 'zustand'
import {
  Chat,
  ChatMessage,
  getAllChats,
  getMessagesForChat,
  saveChat,
  saveMessage,
  deleteChat as dbDeleteChat,
} from '../lib/db'

interface ChatState {
  chats: Chat[]
  activeChatId: string | null
  messages: ChatMessage[]
  loadChats: () => Promise<void>
  openChat: (chatId: string) => Promise<void>
  createChat: () => Promise<string>
  addMessage: (msg: Omit<ChatMessage, 'id' | 'createdAt'>) => Promise<void>
  removeChat: (chatId: string) => Promise<void>
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  activeChatId: null,
  messages: [],

  loadChats: async () => {
    const chats = await getAllChats()
    set({ chats })
  },

  openChat: async (chatId: string) => {
    const messages = await getMessagesForChat(chatId)
    set({ activeChatId: chatId, messages })
  },

  createChat: async () => {
    const id = crypto.randomUUID()
    const chat: Chat = {
      id,
      title: 'New Chat',
      lastMessagePreview: '',
      updatedAt: Date.now(),
      pinned: false,
    }
    await saveChat(chat)
    await get().loadChats()
    set({ activeChatId: id, messages: [] })
    return id
  },

  addMessage: async (msg) => {
    const { activeChatId, messages } = get()
    if (!activeChatId) return

    const fullMsg: ChatMessage = {
      ...msg,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    }
    await saveMessage(fullMsg)

    const chat = get().chats.find((c) => c.id === activeChatId)
    if (chat) {
      const updatedChat: Chat = {
        ...chat,
        lastMessagePreview: msg.text.slice(0, 60),
        updatedAt: Date.now(),
      }
      await saveChat(updatedChat)
    }

    set({ messages: [...messages, fullMsg] })
    await get().loadChats()
  },

  removeChat: async (chatId: string) => {
    await dbDeleteChat(chatId)
    await get().loadChats()
    if (get().activeChatId === chatId) {
      set({ activeChatId: null, messages: [] })
    }
  },
}))
