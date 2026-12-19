import {
  BaseTransport,
  genShortID,
  initializeFaro,
  TransportItemType,
  type TransportItem,
  VERSION,
} from '@grafana/faro-web-sdk';

const MAX_ERRORS = 10;
const MAX_DURATION_MS = 60000;
const EXPORT_TIMEOUT_MS = 5000;

function receiverUrl(endpoint: string): string {
  const url = new URL(endpoint);
  const local =
    url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]';
  if (
    (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error('Invalid Faro receiver URL');
  }
  return url.href;
}

function duration(value: number): number | undefined {
  if (!Number.isFinite(value) || value < 0) return undefined;
  return Math.min(MAX_DURATION_MS, Math.round(value));
}

export function startBrowserTelemetry(
  endpoint: string,
  environment: string,
  target: Window = window,
): () => void {
  const url = receiverUrl(endpoint);
  if (environment !== 'development' && environment !== 'staging' && environment !== 'production') {
    throw new Error('Invalid Faro environment');
  }
  const sessionId = genShortID();
  let errors = 0;
  let stopped = false;
  let warned = false;
  let paintSent = false;
  let paintObserver: PerformanceObserver | undefined;
  const pending = new Set<AbortController>();

  function stop() {
    stopped = true;
    target.removeEventListener('load', onLoad);
    target.removeEventListener('error', onError);
    target.removeEventListener('unhandledrejection', onRejection);
    paintObserver?.disconnect();
    for (const controller of pending) controller.abort();
  }

  function reportFailure() {
    if (!warned) {
      warned = true;
      console.warn('Browser telemetry export failed; telemetry is disabled for this page.');
    }
    stop();
  }

  class SafeTransport extends BaseTransport {
    readonly name = 'privacy-filtered-fetch';
    readonly version = '1';

    send(input: TransportItem | TransportItem[]) {
      for (const item of Array.isArray(input) ? input : [input]) {
        if (stopped) return;
        const timestamp = new Date().toISOString();
        const meta = {
          app: { name: 'ool-fe', environment },
          sdk: { name: 'faro-web', version: VERSION },
          session: { id: sessionId },
        };
        let body: object;

        if (
          item.type === TransportItemType.EVENT &&
          'name' in item.payload &&
          (item.payload.name === 'runtime_error' || item.payload.name === 'unhandled_rejection')
        ) {
          body = { meta, events: [{ name: item.payload.name, timestamp }] };
        } else if (
          item.type === TransportItemType.MEASUREMENT &&
          'type' in item.payload &&
          (item.payload.type === 'page_load' || item.payload.type === 'first_contentful_paint') &&
          'values' in item.payload &&
          typeof item.payload.values.duration_ms === 'number'
        ) {
          const value = duration(item.payload.values.duration_ms);
          if (value === undefined) continue;
          body = {
            meta,
            measurements: [{ type: item.payload.type, values: { duration_ms: value }, timestamp }],
          };
        } else {
          continue;
        }

        const controller = new AbortController();
        pending.add(controller);
        const timeout = setTimeout(() => controller.abort(), EXPORT_TIMEOUT_MS);
        void fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-faro-session-id': sessionId },
          body: JSON.stringify(body),
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          cache: 'no-store',
          redirect: 'error',
          signal: controller.signal,
        })
          .then((response) => {
            if (!response.ok && !stopped) reportFailure();
          })
          .catch(() => {
            if (!stopped) reportFailure();
          })
          .finally(() => {
            clearTimeout(timeout);
            pending.delete(controller);
          });
      }
    }
  }

  const faro = initializeFaro({
    app: { name: 'ool-fe', environment },
    instrumentations: [],
    metas: [],
    transports: [new SafeTransport()],
    batching: { enabled: false },
    dedupe: false,
    isolate: true,
    preventGlobalExposure: true,
  });
  if (!faro) throw new Error('Faro initialization failed');

  function reportPaint(paint: PerformanceEntry | undefined) {
    if (stopped || paintSent || !paint || paint.name !== 'first-contentful-paint') return;
    const paintDuration = duration(paint.startTime);
    if (paintDuration === undefined) return;
    paintSent = true;
    faro!.api.pushMeasurement({
      type: 'first_contentful_paint',
      values: { duration_ms: paintDuration },
    });
    paintObserver?.disconnect();
  }

  function onLoad() {
    const loadDuration = duration(target.performance.now());
    if (loadDuration !== undefined)
      faro!.api.pushMeasurement({ type: 'page_load', values: { duration_ms: loadDuration } });
    reportPaint(target.performance.getEntriesByName?.('first-contentful-paint', 'paint')[0]);
  }

  function onError() {
    if (errors++ < MAX_ERRORS) faro!.api.pushEvent('runtime_error');
  }

  function onRejection() {
    if (errors++ < MAX_ERRORS) faro!.api.pushEvent('unhandled_rejection');
  }

  target.addEventListener('load', onLoad, { once: true });
  target.addEventListener('error', onError);
  target.addEventListener('unhandledrejection', onRejection);
  if (typeof PerformanceObserver !== 'undefined') {
    try {
      paintObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) reportPaint(entry);
      });
      paintObserver.observe({ type: 'paint', buffered: true });
    } catch {
      paintObserver?.disconnect();
      console.warn('Browser paint telemetry is unavailable.');
    }
  }
  if (target.document?.readyState === 'complete') {
    target.removeEventListener('load', onLoad);
    onLoad();
  }
  return stop;
}
