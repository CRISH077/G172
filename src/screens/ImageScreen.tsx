import { Camera, Image as ImageIcon, Plus, Sparkles, List, Type, MapPin, Grid2x2 } from 'lucide-react'
import BottomNav from '../components/layout/BottomNav'

const suggestions = [
  { icon: Sparkles, label: 'What is in this image?' },
  { icon: List, label: 'Describe this image in detail' },
  { icon: Type, label: 'Extract text from image' },
  { icon: MapPin, label: 'What is the location?' },
  { icon: Grid2x2, label: 'More questions' },
]

export default function ImageScreen() {
  return (
    <div className="flex h-full flex-col bg-black">
      <header className="flex items-center justify-center px-4 py-4">
        <h1 className="tracking-widest text-sm font-semibold text-primary">KISU</h1>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card">
          <ImageIcon size={26} className="text-muted" strokeWidth={1.5} />
        </div>
        <p className="text-sm text-muted">Ask about this image</p>
      </div>

      <div className="space-y-2 px-4 pb-4">
        {suggestions.map(({ icon: Icon, label }) => (
          <button
            key={label}
            className="flex w-full items-center gap-3 rounded-xl bg-card px-4 py-3 text-left text-sm text-primary"
          >
            <Icon size={18} strokeWidth={1.75} />
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 px-4 pb-4">
        <button className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-card py-3 text-sm text-primary">
          <Camera size={18} strokeWidth={1.75} />
          Camera
        </button>
        <button
          aria-label="Add"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-black"
        >
          <Plus size={22} strokeWidth={2} />
        </button>
        <button className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-card py-3 text-sm text-primary">
          <ImageIcon size={18} strokeWidth={1.75} />
          Gallery
        </button>
      </div>

      <BottomNav />
    </div>
  )
}
