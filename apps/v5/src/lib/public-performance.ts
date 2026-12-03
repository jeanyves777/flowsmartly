import { Platform } from 'react-native';
import {
  getConsentPreferences,
  onConsentChange,
  synchronizeConsent,
  track,
} from "./analytics";

/** One document-level collector, with no storage, identifiers or network transport. */
type Snapshot = {
  lcpMs: number | null;
  cls: number;
  fcpMs: number | null;
  longestInteractionMs: number | null;
  longTasks: number;
  blockingMs: number;
  ttfbMs: number | null;
};
const empty = (): Snapshot => ({
  lcpMs: null,
  cls: 0,
  fcpMs: null,
  longestInteractionMs: null,
  longTasks: 0,
  blockingMs: 0,
  ttfbMs: null,
});
let snapshot = empty();
export function publicPerformanceSnapshot() {
  return { ...snapshot };
}

/** Local QA diagnostics only; never added to visitor events or browser storage. */
export function publicBrowserResources() {
  if (typeof document === "undefined") return null;
  const memory = (
    performance as Performance & {
      memory?: { usedJSHeapSize: number; totalJSHeapSize: number };
    }
  ).memory;
  return {
    heapBytes: memory?.usedJSHeapSize ?? null,
    heapAllocatedBytes: memory?.totalJSHeapSize ?? null,
    domNodes: document.querySelectorAll("*").length,
    activePublicPages: document.querySelectorAll('[data-premium-public="true"]')
      .length,
    playingVideos: Array.from(document.querySelectorAll("video")).filter(
      (video) => !video.paused,
    ).length,
  };
}

export function startPublicPerformance(): () => void {
  if (Platform.OS !== "web" || typeof window === "undefined") return () => {};
  const documentPath = window.location.pathname;
  const stopSync = synchronizeConsent();
  const debug = (window as Window & { __fsAnalytics?: object }).__fsAnalytics;
  if (debug)
    Object.assign(debug, {
      performanceSnapshot: publicPerformanceSnapshot,
      browserResources: publicBrowserResources,
    });
  let observers: PerformanceObserver[] = [];
  let lastSent = "";
  let observing = false;
  let clsStart = 0,
    clsLast = 0,
    clsValue = 0;
  const flush = () => {
    if (!observing || !getConsentPreferences()?.analytics) return;
    const nav = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    snapshot.ttfbMs = nav ? nav.responseStart - nav.startTime : null;
    const signature = JSON.stringify(snapshot);
    if (signature === lastSent) return;
    lastSent = signature;
    // Event Timing maximum is deliberately not called INP: it is not the p98 INP calculation.
    track("public_performance", {
      path: documentPath,
      lcp_ms: snapshot.lcpMs,
      cls: snapshot.cls,
      fcp_ms: snapshot.fcpMs,
      longest_interaction_ms: snapshot.longestInteractionMs,
      long_tasks: snapshot.longTasks,
      blocking_ms: snapshot.blockingMs,
      ttfb_ms: snapshot.ttfbMs,
    });
  };
  const stop = () => {
    observers.forEach((observer) => observer.disconnect());
    observers = [];
    observing = false;
    snapshot = empty();
    lastSent = "";
    clsStart = clsLast = clsValue = 0;
  };
  const observe = (
    type: string,
    callback: (entries: PerformanceEntry[]) => void,
    extra = {},
  ) => {
    if (
      typeof PerformanceObserver === "undefined" ||
      !PerformanceObserver.supportedEntryTypes.includes(type)
    )
      return;
    try {
      const observer = new PerformanceObserver((list) =>
        callback(list.getEntries()),
      );
      observer.observe({ type, buffered: true, ...extra });
      observers.push(observer);
    } catch {
      /* Unsupported browser metric stays unavailable. */
    }
  };
  const start = () => {
    if (observing || !getConsentPreferences()?.analytics) return;
    observing = true;
    observe("largest-contentful-paint", (entries) => {
      snapshot.lcpMs = entries.at(-1)?.startTime ?? snapshot.lcpMs;
    });
    observe("paint", (entries) => {
      snapshot.fcpMs =
        entries.find((entry) => entry.name === "first-contentful-paint")
          ?.startTime ?? snapshot.fcpMs;
    });
    observe("layout-shift", (entries) => {
      for (const entry of entries as (PerformanceEntry & {
        hadRecentInput: boolean;
        value: number;
      })[]) {
        if (entry.hadRecentInput) continue;
        if (
          entry.startTime - clsLast > 1000 ||
          entry.startTime - clsStart > 5000
        ) {
          clsStart = entry.startTime;
          clsValue = 0;
        }
        clsValue += entry.value;
        clsLast = entry.startTime;
        snapshot.cls = Math.max(snapshot.cls, clsValue);
      }
    });
    observe("longtask", (entries) => {
      for (const entry of entries) {
        snapshot.longTasks++;
        snapshot.blockingMs += Math.max(0, entry.duration - 50);
      }
    });
    observe(
      "event",
      (entries) => {
        for (const entry of entries as (PerformanceEntry & {
          interactionId?: number;
        })[]) {
          if (entry.interactionId)
            snapshot.longestInteractionMs = Math.max(
              snapshot.longestInteractionMs ?? 0,
              entry.duration,
            );
        }
      },
      { durationThreshold: 40 },
    );
  };
  const visibility = () => {
    if (document.visibilityState === "hidden") flush();
  };
  const unsubscribe = onConsentChange((value) => {
    if (value?.analytics) start();
    else stop();
  });
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pagehide", flush);
  start();
  return () => {
    flush();
    stop();
    unsubscribe();
    stopSync();
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("pagehide", flush);
  };
}
