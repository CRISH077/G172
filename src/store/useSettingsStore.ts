import { create } from 'zustand'

export type ModelStatus = 'not-downloaded' | 'downloading' | 'ready' | 'error'
export type FontSize = 'small' | 'medium' | 'large'

interface SettingsState {
  modelStatus: ModelStatus
  downloadProgress: number // 0-100
  currentFile: string | null
  loadedMB: number
  totalMB: number
  fontSize: FontSize
  errorMessage: string | null
  setModelStatus: (status: ModelStatus) => void
  setDownloadProgress: (progress: number) => void
  setCurrentFile: (file: string | null) => void
  setDownloadedMB: (loaded: number, total: number) => void
  setFontSize: (size: FontSize) => void
  setErrorMessage: (message: string | null) => void
}

export const useSettingsStore = create<SettingsState>((set) => ({
  modelStatus: 'not-downloaded',
  downloadProgress: 0,
  currentFile: null,
  loadedMB: 0,
  totalMB: 0,
  fontSize: 'medium',
  errorMessage: null,
  setModelStatus: (modelStatus) => set({ modelStatus }),
  setDownloadProgress: (downloadProgress) => set({ downloadProgress }),
  setCurrentFile: (currentFile) => set({ currentFile }),
  setDownloadedMB: (loadedMB, totalMB) => set({ loadedMB, totalMB }),
  setFontSize: (fontSize) => set({ fontSize }),
  setErrorMessage: (errorMessage) => set({ errorMessage }),
}))
