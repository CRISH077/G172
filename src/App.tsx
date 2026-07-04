import { Routes, Route } from 'react-router-dom'
import ChatListScreen from './screens/ChatListScreen'
import ChatScreen from './screens/ChatScreen'
import ImageScreen from './screens/ImageScreen'
import HistoryScreen from './screens/HistoryScreen'
import SettingsScreen from './screens/SettingsScreen'

export default function App() {
  return (
    <div className="relative mx-auto h-[100dvh] max-w-md overflow-hidden bg-black">
      <Routes>
        <Route path="/" element={<ChatListScreen />} />
        <Route path="/chat/:chatId" element={<ChatScreen />} />
        <Route path="/image" element={<ImageScreen />} />
        <Route path="/history" element={<HistoryScreen />} />
        <Route path="/settings" element={<SettingsScreen />} />
      </Routes>
    </div>
  )
}
