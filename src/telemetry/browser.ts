type BrowserEvent =
  | { type: 'page_load'; durationMs: number }
  | { type: 'runtime_error' | 'unhandled_rejection' }

const MAX_ERRORS = 10
const EXPORT_TIMEOUT_MS = 5000

export function startBrowserTelemetry(endpoint: string, target: Window = window): () => void {
  let errors = 0
  let stopped = false
  let warned = false
  const pending = new Set<AbortController>()

  function reportFailure() {
    if (!warned) {
      warned = true
      console.warn('Browser telemetry export failed; telemetry is disabled for this page.')
    }
    stop()
  }

  function send(event: BrowserEvent) {
    if (stopped) return
    const controller = new AbortController()
    pending.add(controller)
    const timeout = setTimeout(() => controller.abort(), EXPORT_TIMEOUT_MS)
    void fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events: [event] }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      signal: controller.signal,
    }).then((response) => {
      if (!response.ok && !stopped) reportFailure()
    }).catch(() => {
      if (!stopped) reportFailure()
    }).finally(() => {
      clearTimeout(timeout)
      pending.delete(controller)
    })
  }

  function onLoad() {
    const durationMs = Math.min(60000, Math.max(0, Math.round(target.performance.now())))
    send({ type: 'page_load', durationMs })
  }

  function onError() {
    if (errors++ < MAX_ERRORS) send({ type: 'runtime_error' })
  }

  function onRejection() {
    if (errors++ < MAX_ERRORS) send({ type: 'unhandled_rejection' })
  }

  function stop() {
    stopped = true
    target.removeEventListener('load', onLoad)
    target.removeEventListener('error', onError)
    target.removeEventListener('unhandledrejection', onRejection)
    for (const controller of pending) controller.abort()
  }

  target.addEventListener('load', onLoad, { once: true })
  target.addEventListener('error', onError)
  target.addEventListener('unhandledrejection', onRejection)
  return stop
}
