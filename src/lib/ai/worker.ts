/**
 * KISU AI Worker
 * ------------------------------------------------------------------
 * Runs entirely in a Web Worker so the UI never freezes during
 * model download or inference.
 *
 * Strategy: try WebGPU first (10-15x faster). If WebGPU is
 * unavailable or errors (known issue on some Android/Chrome builds
 * with SmolVLM — see huggingface/transformers.js#1205), fall back
 * to WASM automatically. The caller doesn't need to know which
 * backend ended up being used.
 * ------------------------------------------------------------------
 */
import {
  AutoProcessor,
  AutoModelForImageTextToText,
  TextStreamer,
  type Processor,
  type PreTrainedModel,
} from '@huggingface/transformers'

const MODEL_ID = 'HuggingFaceTB/SmolVLM2-256M-Video-Instruct'

// Optional: a Hugging Face read token significantly raises download rate
// limits vs. anonymous requests. Set VITE_HF_TOKEN in Vercel's
// Environment Variables (Project Settings → Environment Variables).
// The app still works without it — just slower on the initial download.
const HF_TOKEN = import.meta.env.VITE_HF_TOKEN as string | undefined
const authHeaders = HF_TOKEN ? { Authorization: `Bearer ${HF_TOKEN}` } : undefined

let processor: Processor | null = null
let model: PreTrainedModel | null = null
let activeBackend: 'webgpu' | 'wasm' | null = null

// Track download progress per-file using actual bytes (loaded/total),
// not per-file percentage — percentage-averaging was misleading because
// small files finish instantly and skew the average upward while the
// large file is still mostly undownloaded.
const fileBytes: Record<string, { loaded: number; total: number }> = {}
let lastReportedPercent = 0

type WorkerRequest =
  | { type: 'init' }
  | { type: 'generate'; id: string; prompt: string; imageBitmap?: ImageBitmap }

type WorkerResponse =
  | { type: 'progress'; percent: number; file?: string; loadedMB?: number; totalMB?: number }
  | { type: 'ready'; backend: 'webgpu' | 'wasm' }
  | { type: 'error'; message: string }
  | { type: 'token'; id: string; text: string }
  | { type: 'done'; id: string; text: string }

function post(msg: WorkerResponse) {
  ;(self as unknown as Worker).postMessage(msg)
}

interface ProgressInfo {
  status: string
  file?: string
  progress?: number
  loaded?: number
  total?: number
}

function handleProgress(info: ProgressInfo) {
  if (!info.file) return

  if (typeof info.loaded === 'number' && typeof info.total === 'number' && info.total > 0) {
    fileBytes[info.file] = { loaded: info.loaded, total: info.total }
  } else if (info.status === 'initiate') {
    // Register the file so it's accounted for even before byte info arrives.
    fileBytes[info.file] = fileBytes[info.file] ?? { loaded: 0, total: 0 }
  } else if (info.status === 'done' && fileBytes[info.file]) {
    // Mark fully loaded in case the final progress tick was missed.
    fileBytes[info.file].loaded = fileBytes[info.file].total || fileBytes[info.file].loaded
  }

  const entries = Object.values(fileBytes)
  const totalBytes = entries.reduce((sum, f) => sum + f.total, 0)
  const loadedBytes = entries.reduce((sum, f) => sum + f.loaded, 0)

  if (totalBytes > 0) {
    const percent = Math.max(Math.round((loadedBytes / totalBytes) * 100), lastReportedPercent)
    lastReportedPercent = percent
    post({
      type: 'progress',
      percent,
      file: info.file,
      loadedMB: Math.round((loadedBytes / (1024 * 1024)) * 10) / 10,
      totalMB: Math.round((totalBytes / (1024 * 1024)) * 10) / 10,
    })
  }
}

function resetProgressTracking() {
  for (const key of Object.keys(fileBytes)) delete fileBytes[key]
  lastReportedPercent = 0
}

async function loadModel(device: 'webgpu' | 'wasm') {
  processor = await AutoProcessor.from_pretrained(MODEL_ID, {
    // @ts-expect-error - headers is supported at runtime but not in older type defs
    headers: authHeaders,
  })

  try {
    // Try a quantized variant first — much smaller download, if it
    // exists for this model repo.
    model = await AutoModelForImageTextToText.from_pretrained(MODEL_ID, {
      device,
      dtype: 'q8',
      progress_callback: handleProgress,
      // @ts-expect-error - headers is supported at runtime but not in older type defs
      headers: authHeaders,
    })
  } catch (quantError) {
    console.warn('Quantized (q8) model unavailable, falling back to default weights:', quantError)
    // Reset progress tracking since the previous attempt's partial
    // file entries no longer apply.
    resetProgressTracking()
    model = await AutoModelForImageTextToText.from_pretrained(MODEL_ID, {
      device,
      progress_callback: handleProgress,
      // @ts-expect-error - headers is supported at runtime but not in older type defs
      headers: authHeaders,
    })
  }

  activeBackend = device
}

async function init() {
  try {
    // Check WebGPU availability before committing to it
    const hasWebGPU = 'gpu' in navigator
    if (hasWebGPU) {
      try {
        await loadModel('webgpu')
      } catch (webgpuError) {
        console.warn('WebGPU failed, falling back to WASM:', webgpuError)
        resetProgressTracking()
        await loadModel('wasm')
      }
    } else {
      await loadModel('wasm')
    }
    post({ type: 'ready', backend: activeBackend! })
  } catch (err) {
    post({ type: 'error', message: err instanceof Error ? err.message : String(err) })
  }
}

async function generate(id: string, prompt: string, imageBitmap?: ImageBitmap) {
  if (!processor || !model) {
    post({ type: 'error', message: 'Model not loaded yet' })
    return
  }

  try {
    const content: Array<Record<string, unknown>> = []
    if (imageBitmap) {
      content.push({ type: 'image' })
    }
    content.push({ type: 'text', text: prompt })

    const messages = [{ role: 'user', content }]
    // The installed @huggingface/transformers type defs lag behind the
    // actual runtime API for multimodal content arrays — safe to cast here.
    const text = processor.apply_chat_template(messages as never, {
      add_generation_prompt: true,
    }) as string

    const inputs = await processor(text, imageBitmap ? [imageBitmap] : undefined, {
      return_tensors: 'pt',
    })

    let fullText = ''
    const streamer = new TextStreamer(processor.tokenizer!, {
      skip_prompt: true,
      skip_special_tokens: true,
      callback_function: (chunk: string) => {
        fullText += chunk
        post({ type: 'token', id, text: chunk })
      },
    })

    await (model as unknown as { generate: (opts: Record<string, unknown>) => Promise<unknown> }).generate({
      ...inputs,
      max_new_tokens: 512,
      streamer,
    })

    post({ type: 'done', id, text: fullText })
  } catch (err) {
    post({ type: 'error', message: err instanceof Error ? err.message : String(err) })
  }
}

self.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  const msg = e.data
  if (msg.type === 'init') {
    await init()
  } else if (msg.type === 'generate') {
    await generate(msg.id, msg.prompt, msg.imageBitmap)
  }
}
