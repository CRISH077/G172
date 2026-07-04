import { openDB, DBSchema, IDBPDatabase } from 'idb'

export interface ChatMessage {
  id: string
  chatId: string
  role: 'user' | 'assistant'
  text: string
  imageBlob?: Blob
  createdAt: number
}

export interface Chat {
  id: string
  title: string
  lastMessagePreview: string
  updatedAt: number
  pinned: boolean
}

interface KisuDB extends DBSchema {
  chats: {
    key: string
    value: Chat
    indexes: { 'by-updatedAt': number }
  }
  messages: {
    key: string
    value: ChatMessage
    indexes: { 'by-chatId': string }
  }
}

let dbInstance: Promise<IDBPDatabase<KisuDB>> | null = null

export function getDB() {
  if (!dbInstance) {
    dbInstance = openDB<KisuDB>('kisu-db', 1, {
      upgrade(db) {
        const chatStore = db.createObjectStore('chats', { keyPath: 'id' })
        chatStore.createIndex('by-updatedAt', 'updatedAt')

        const messageStore = db.createObjectStore('messages', { keyPath: 'id' })
        messageStore.createIndex('by-chatId', 'chatId')
      },
    })
  }
  return dbInstance
}

export async function saveChat(chat: Chat) {
  const db = await getDB()
  await db.put('chats', chat)
}

export async function getAllChats(): Promise<Chat[]> {
  const db = await getDB()
  const chats = await db.getAllFromIndex('chats', 'by-updatedAt')
  return chats.reverse()
}

export async function saveMessage(message: ChatMessage) {
  const db = await getDB()
  await db.put('messages', message)
}

export async function getMessagesForChat(chatId: string): Promise<ChatMessage[]> {
  const db = await getDB()
  const messages = await db.getAllFromIndex('messages', 'by-chatId', chatId)
  return messages.sort((a, b) => a.createdAt - b.createdAt)
}

export async function deleteChat(chatId: string) {
  const db = await getDB()
  await db.delete('chats', chatId)
  const messages = await db.getAllFromIndex('messages', 'by-chatId', chatId)
  const tx = db.transaction('messages', 'readwrite')
  await Promise.all(messages.map((m) => tx.store.delete(m.id)))
  await tx.done
}

export async function clearAllData() {
  const db = await getDB()
  await db.clear('chats')
  await db.clear('messages')
}
