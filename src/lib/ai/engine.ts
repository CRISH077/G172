/**
 * KISU AI Engine
 * ------------------------------------------------------------------
 * Main-thread interface to the AI Web Worker (worker.ts). Handles
 * lifecycle (init once, reuse across the app) and exposes a simple
 * generate() function with streaming callback support.
 * ------------------------------------------------------------------
 */

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'error'

interface PendingRequest {
  onToken: (chunk: string) => void
  resolve: (fullText: string) => void
  reject: (err: Error) => void
}

class AIEngine {
  private worker: Worker | null = null
  private status: EngineStatus = 'idle'
  private backend: 'webgpu' | 'wasm' | null = null
  private pending = new Map<string, PendingRequest>()

  private onProgressCb?: (percent: number, file?: string, loadedMB?: number, totalMB?: number) => void
  private onStatusCb?: (status: EngineStatus, errorMessage?: string) => void

  init(
    onProgress: (percent: number, file?: string, loadedMB?: number, totalMB?: number) => void,
    onStatus: (status: EngineStatus, errorMessage?: string) => void
  ) {
    if (this.worker && this.status !== 'error') return // already initialized/initializing

    if (this.worker && this.status === 'error') {
      this.worker.terminate()
      this.worker = null
    }

    this.onProgressCb = onProgress
    this.onStatusCb = onStatus

    this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    this.setStatus('loading')

    this.worker.onmessage = (e: MessageEvent) => {
      const msg = e.data
      switch (msg.type) {
        case 'progress':
          this.onProgressCb?.(msg.percent, msg.file, msg.loadedMB, msg.totalMB)
          break
        case 'ready':
          this.backend = msg.backend
          this.setStatus('ready')
          break
        case 'error':
          this.setStatus('error')
          console.error('KISU AI engine error:', msg.message)
          this.onStatusCb?.('error', msg.message)
          break
        case 'token': {
          const req = this.pending.get(msg.id)
          req?.onToken(msg.text)
          break
        }
        case 'done': {
          const req = this.pending.get(msg.id)
          req?.resolve(msg.text)
          this.pending.delete(msg.id)
          break
        }
      }
    }

    this.worker.postMessage({ type: 'init' })
  }

  private setStatus(status: EngineStatus) {
    this.status = status
    this.onStatusCb?.(status)
  }

  getBackend() {
    return this.backend
  }

  getStatus() {
    return this.status
  }

  generate(prompt: string, imageBitmap: ImageBitmap | undefined, onToken: (chunk: string) => void): Promise<string> {
    if (!this.worker || this.status !== 'ready') {
      return Promise.reject(new Error('AI engine is not ready yet'))
    }

    const id = crypto.randomUUID()
    return new Promise((resolve, reject) => {
      this.pending.set(id, { onToken, resolve, reject })
      this.worker!.postMessage(
        { type: 'generate', id, prompt, imageBitmap },
        imageBitmap ? [imageBitmap] : []
      )
    })
  }
}

// Singleton — one model instance for the whole app
export const aiEngine = new AIEngine()
