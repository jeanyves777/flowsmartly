import { Platform } from 'react-native';
import {
  getConsent,
  getConsentPreferences,
  hasAnalyticsSink,
  onConsentChange,
  setAnalyticsSink,
  type AnalyticsEvent,
} from './analytics';

/**
 * Where this site's measurement goes: the FlowSmartly Connector running beside it, on this same
 * address. It keeps the visits on our own server and shares only their counts with the FlowSmartly
 * workspace (Website & SEO, Analytics).
 *
 * The consent rules are `analytics.ts`'s, and this file adds nothing to them: the sink below is only
 * ever handed an event recorded with analytics allowed. What leaves the browser is a page's path,
 * where the visit came from, a button's id and two random ids. Never a query string, a name or an
 * address, and the connector keeps no IP address.
 *
 * One row is written, `fs.visits.v1`, listed on the cookies page. It is removed the moment analytics
 * is withdrawn.
 */

const VISITS_URL = '/.well-known/flowsmartly-connector/visits';
const STORAGE_KEY = 'fs.visits.v1';
/** A visit ends after this long with nothing happening. */
const IDLE_MS = 30 * 60 * 1000;

type Held = { visitor: string; visit: string; at: number };
type Arrival = { search: string; referrer: string };

const inBrowser = () => Platform.OS === 'web' && typeof window !== 'undefined';

/** How this page was opened, read once: a page change inside the site must not lose it. */
let arrival: Arrival | null = null;
let installed = false;
/** The page being read, so closing it can say how long the visit lasted. */
let reading: string | null = null;

const newId = () => `v${crypto.randomUUID()}`;

function read(): Held | null {
  try {
    const held = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<Held> | null;
    return typeof held?.visitor === 'string' &&
      typeof held.visit === 'string' &&
      typeof held.at === 'number'
      ? { visitor: held.visitor, visit: held.visit, at: held.at }
      : null;
  } catch {
    return null;
  }
}

/** The visitor and visit this event belongs to. A new visit starts after half an hour of nothing. */
let inMemory: Held | null = null;
function current(): Held {
  const held = read() ?? inMemory;
  const now = Date.now();
  const next: Held =
    held === null
      ? { visitor: newId(), visit: newId(), at: now }
      : { ...held, visit: now - held.at > IDLE_MS ? newId() : held.visit, at: now };
  inMemory = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* private mode: the ids last as long as the tab */
  }
  return next;
}

function forget() {
  inMemory = null;
  reading = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* nothing to remove */
  }
}

/** Where the visit came from. The campaign's name is marketing, so it needs that consent too. */
function cameFrom(): Record<string, string> {
  const from = arrival;
  arrival = null;
  if (from === null) return {};
  const query = new URLSearchParams(from.search);
  const paid = query.has('gclid') ? 'google' : query.has('fbclid') ? 'facebook' : null;
  const source = query.get('utm_source') ?? paid;
  const medium = query.get('utm_medium') ?? (paid ? 'cpc' : null);
  const campaign = getConsentPreferences()?.marketing ? query.get('utm_campaign') : null;
  return {
    ...(from.referrer ? { referrer: from.referrer } : {}),
    ...(source ? { source } : {}),
    ...(medium ? { medium } : {}),
    ...(campaign ? { campaign } : {}),
  };
}

function post(hit: Record<string, unknown>) {
  if (getConsent() !== 'granted') return;
  const { visitor, visit } = current();
  const body = JSON.stringify({ ...hit, visitor, visit });
  try {
    if (navigator.sendBeacon?.(VISITS_URL, body)) return;
    void fetch(VISITS_URL, { method: 'POST', body, keepalive: true }).catch(() => undefined);
  } catch {
    /* a visit that cannot be counted never disturbs the page */
  }
}

function deliver(event: AnalyticsEvent) {
  const path = event.props?.path;
  if (event.name === 'page_view' && typeof path === 'string') {
    reading = path;
    post({ type: 'page', path, ...cameFrom() });
    return;
  }
  const id = event.props?.id;
  if (event.name === 'cta_click' && typeof id === 'string')
    post({ type: 'event', path: reading ?? window.location.pathname, name: id });
}

/** Called once by the root layout. Does nothing while the page is being exported. */
export function installVisits(): void {
  if (installed || !inBrowser() || hasAnalyticsSink()) return;
  installed = true;
  arrival = { search: window.location.search, referrer: document.referrer };
  onConsentChange((value) => {
    if (!value?.analytics) forget();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && reading !== null)
      post({ type: 'leave', path: reading });
  });
  setAnalyticsSink(deliver);
}
