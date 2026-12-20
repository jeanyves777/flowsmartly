import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

/**
 * One breakpoint scheme for the whole public page.
 *
 * Before this module every section invented its own threshold (700 / 760 / 1100 /
 * 1180 / 1424 / 640 / 390), so at a given viewport one section would stack while
 * its neighbour stayed side-by-side. Everything now derives from these.
 */
export const BP = {
  phone: 640,
  /**
   * below this a row of filter chips (the newsroom's topic tabs) is one row that scrolls
   * sideways instead of wrapping; wrapped, ten chips filled a 390px phone's first screen
   */
  chipRow: 768,
  tablet: 1024,
  /** two-column "copy + visual" feature sections collapse below this */
  split: 1120,
  desktop: 1440,
  /** the page content never grows past this */
  maxContent: 1536,
} as const;

export type Breakpoint = 'phone' | 'tablet' | 'laptop' | 'desktop';

export type Layout = {
  width: number;
  bp: Breakpoint;
  /** < 640 — single column, simplified visuals, larger touch targets */
  isPhone: boolean;
  /** 640–1023 */
  isTablet: boolean;
  /** < 768 — a row of chips scrolls sideways instead of wrapping */
  isChipScroll: boolean;
  /** < 1024 — dense desktop dashboards must simplify */
  isCompact: boolean;
  /** < 1120 — feature sections stack copy above visual */
  isStacked: boolean;
  /** >= 1440 */
  isDesktop: boolean;
  /** outer page gutter (space between the viewport edge and a section card) */
  gutter: number;
  /** inner padding of a section card */
  sectionPad: number;
  /** vertical space between section cards */
  sectionGap: number;
  /**
   * Vertical breathing room *inside* an open section or a band — the rhythm of
   * a page whose sections are not cards.
   *
   * Much larger than `sectionGap`, and deliberately so: a boxed section is
   * separated from its neighbour by its own border, so 12–18px between the
   * boxes is enough. An open section has no edge, and whitespace is the only
   * thing telling a reader that one idea ended and the next began.
   */
  sectionSpace: number;
  /** section card corner radius */
  radius: number;
  /** how many cards fit per row for a grid that wants `desired` columns */
  gridColumns: (desired: number) => number;
};

function pick<T>(bp: Breakpoint, phone: T, tablet: T, laptop: T, desktop: T): T {
  return bp === 'phone' ? phone : bp === 'tablet' ? tablet : bp === 'laptop' ? laptop : desktop;
}

export function resolveLayout(width: number): Layout {
  const bp: Breakpoint =
    width < BP.phone ? 'phone' : width < BP.tablet ? 'tablet' : width < BP.desktop ? 'laptop' : 'desktop';

  return {
    width,
    bp,
    isPhone: bp === 'phone',
    isTablet: bp === 'tablet',
    isChipScroll: width < BP.chipRow,
    isCompact: width < BP.tablet,
    isStacked: width < BP.split,
    isDesktop: bp === 'desktop',
    gutter: pick(bp, 14, 20, 28, 36),
    sectionPad: pick(bp, 18, 24, 30, 38),
    sectionGap: pick(bp, 12, 14, 16, 18),
    sectionSpace: pick(bp, 40, 52, 64, 76),
    radius: pick(bp, 16, 18, 20, 20),
    gridColumns: (desired: number) => {
      if (desired <= 1) return 1;
      const cap = pick(bp, 1, 2, Math.min(desired, 3), desired);
      return Math.max(1, Math.min(desired, cap));
    },
  };
}

/**
 * Width the static export is rendered at.
 *
 * Static rendering has no window, so `useWindowDimensions()` reports a tiny
 * viewport on the server and the whole page is emitted in its phone layout.
 * The browser then renders the desktop layout on its very first pass, the trees
 * disagree, and React throws the server markup away (hydration error #418) —
 * a visible flash of the mobile layout on every desktop load, and any entrance
 * animation replays.
 *
 * So the first client render deliberately repeats the server's assumption, and
 * the real width is adopted in a layout effect — before the browser paints, so
 * a phone never shows a frame of the desktop layout.
 */
const SSR_WIDTH = 1280;

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function useLayout(): Layout {
  const { width } = useWindowDimensions();
  const [hydrated, setHydrated] = useState(Platform.OS !== 'web');

  useIsomorphicLayoutEffect(() => {
    setHydrated(true);
  }, []);

  const effective = hydrated ? width : SSR_WIDTH;
  return useMemo(() => resolveLayout(effective), [effective]);
}

/**
 * Width (in %) for one cell of an `n`-column wrapped grid that uses `gap`.
 * Returned as a flexBasis string so it works with RNW's flex-wrap.
 */
export function cellBasis(columns: number): `${number}%` {
  const pct = Math.floor((100 / columns) * 1000) / 1000;
  return `${pct}%` as `${number}%`;
}
