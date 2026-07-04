import { ChevronRight, Cpu, Moon, Type, Trash2, Download, Info } from 'lucide-react'
import { useSettingsStore } from '../store/useSettingsStore'
import { aiEngine } from '../lib/ai/engine'
import { clearAllData } from '../lib/db'
import BottomNav from '../components/layout/BottomNav'

export default function SettingsScreen() {
  const {
    modelStatus,
    downloadProgress,
    currentFile,
    loadedMB,
    totalMB,
    fontSize,
    errorMessage,
    setModelStatus,
    setDownloadProgress,
    setCurrentFile,
    setDownloadedMB,
    setErrorMessage,
  } = useSettingsStore()

  const handleClearChats = async () => {
    if (confirm('Delete all chats? This cannot be undone.')) {
      await clearAllData()
    }
  }

  const handleDownload = () => {
    setErrorMessage(null)
    setModelStatus('downloading')
    setDownloadProgress(0)
    aiEngine.init(
      (percent, file, loaded, total) => {
        setDownloadProgress(percent)
        if (file) setCurrentFile(file)
        if (typeof loaded === 'number' && typeof total === 'number') {
          setDownloadedMB(loaded, total)
        }
      },
      (status, err) => {
        if (status === 'loading') setModelStatus('downloading')
        else if (status === 'ready') setModelStatus('ready')
        else if (status === 'error') {
          setModelStatus('error')
          setErrorMessage(err ?? 'Unknown error loading the AI model')
        }
      }
    )
  }

  return (
    <div className="flex h-full flex-col bg-black">
      <header className="flex items-center justify-center px-4 py-4">
        <h1 className="tracking-widest text-sm font-semibold text-primary">
          Settings
        </h1>
      </header>

      <div className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-4 pb-4">
        <section>
          <p className="mb-2 text-xs uppercase tracking-wide text-muted">Model</p>
          <div className="flex items-center justify-between rounded-xl bg-card px-4 py-3">
            <div className="flex items-center gap-3">
              <Cpu size={18} className="text-primary" strokeWidth={1.75} />
              <div>
                <p className="text-sm text-primary">SmolVLM2-256M</p>
                <p className="text-xs text-muted">Model size: ~256 MB</p>
              </div>
            </div>
            {modelStatus === 'ready' && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-black">
                Active
              </span>
            )}
            {(modelStatus === 'not-downloaded' || modelStatus === 'error') && (
              <button
                onClick={handleDownload}
                className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-black"
              >
                Download
              </button>
            )}
            {modelStatus === 'downloading' && (
              <span className="rounded-full bg-card border border-border px-2 py-0.5 text-[10px] font-medium text-muted">
                Downloading
              </span>
            )}
          </div>
          {modelStatus === 'downloading' && (
            <div className="mt-2 space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${downloadProgress}%` }}
                />
              </div>
              <p className="text-[10px] text-muted">
                {downloadProgress}%
                {totalMB > 0 ? ` — ${loadedMB}MB / ${totalMB}MB` : ''}
                {currentFile ? ` — ${currentFile}` : ''}
              </p>
            </div>
          )}
          {modelStatus === 'error' && errorMessage && (
            <p className="mt-2 text-xs text-muted">{errorMessage}</p>
          )}
        </section>

        <section>
          <p className="mb-2 text-xs uppercase tracking-wide text-muted">Appearance</p>
          <div className="divide-y divide-border rounded-xl bg-card">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3 text-primary">
                <Moon size={18} strokeWidth={1.75} />
                <span className="text-sm">Theme</span>
              </div>
              <span className="text-sm text-muted">Dark</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3 text-primary">
                <Type size={18} strokeWidth={1.75} />
                <span className="text-sm">Font Size</span>
              </div>
              <span className="text-sm capitalize text-muted">{fontSize}</span>
            </div>
          </div>
        </section>

        <section>
          <p className="mb-2 text-xs uppercase tracking-wide text-muted">Data</p>
          <div className="divide-y divide-border rounded-xl bg-card">
            <button
              onClick={handleClearChats}
              className="flex w-full items-center justify-between px-4 py-3"
            >
              <div className="flex items-center gap-3 text-primary">
                <Trash2 size={18} strokeWidth={1.75} />
                <span className="text-sm">Clear Chats</span>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </button>
            <button className="flex w-full items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3 text-primary">
                <Download size={18} strokeWidth={1.75} />
                <span className="text-sm">Export Chats</span>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </button>
          </div>
        </section>

        <section>
          <p className="mb-2 text-xs uppercase tracking-wide text-muted">About</p>
          <div className="flex items-start gap-3 rounded-xl bg-card px-4 py-3">
            <Info size={18} className="mt-0.5 text-primary" strokeWidth={1.75} />
            <div>
              <p className="text-sm text-primary">100% Offline</p>
              <p className="text-xs text-muted">
                KISU works offline. No internet connection is required.
              </p>
            </div>
          </div>
        </section>
      </div>

      <BottomNav />
    </div>
  )
}
