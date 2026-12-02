# Home surface and navigation revision — owner review

[Open the updated owner staging preview](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/)

This revision builds on the previous Home reconstruction. It retains its six original GPT Image artworks, oversized typography, responsive composition, creative carousel and persistent FlowAgent composer. Production remains unchanged.

## What changed

- A centralized Home material vocabulary now layers translucent grounds, blue/violet ambient lighting, diagonal gloss reflections, luminous edges, inset highlights and controlled frosted blur across hero overlays, navigation, composer, dashboard, pricing, product previews and CTA frames. Text stays opaque for readability.
- Desktop dropdowns now use icon-led capability blocks with existing descriptions, grouped destinations, a featured FlowAgent control panel and polished hover/open feedback. All destinations in Product, Solutions and Resources are preserved. The dropdown frosting operates independently of the header backdrop so the hero does not compete with menu labels.
- The mobile menu now has atmospheric glass lighting, an integrated FlowAgent entry, icon-led accordion groups, separate brand/theme/close controls, premium authentication actions and a restrained closing transition. The featured action opens the existing public FlowAgent preview.
- The dashboard removes the conventional admin sidebar and adds luminous trend signals, a multi-layer readiness gauge, connected channel indicators, a three-item approval desk, an animated orchestration path and an AI insight callout. Activity tabs change the sample metrics, graph, readiness and insight together.

Every business metric, readiness percentage and activity is illustrative sample data. These public demonstrations execute no workflows, spend no credits and make no assistant API calls.

## Fresh full-resolution screenshots

| Viewport | Light | Dark |
| --- | --- | --- |
| Mobile · 390 | [Full page](surface-revision/full/390-light-full.png) | [Full page](surface-revision/full/390-dark-full.png) |
| Tablet · 768 | [Full page](surface-revision/full/768-light-full.png) | [Full page](surface-revision/full/768-dark-full.png) |
| Desktop · 1536 | [Full page](surface-revision/full/1536-light-full.png) | [Full page](surface-revision/full/1536-dark-full.png) |

## Requested close-ups

| Experience | Light | Dark |
| --- | --- | --- |
| Desktop dropdown | [Open](surface-revision/dropdown-light.png) | [Open](surface-revision/dropdown-dark.png) |
| Dropdown in page context | [Open](surface-revision/desktop-dropdown-context-light.png) | [Open](surface-revision/desktop-dropdown-context-dark.png) |
| Mobile menu | [Open](surface-revision/mobile-menu-light.png) | [Open](surface-revision/mobile-menu-dark.png) |
| Expanded mobile menu | [Open](surface-revision/mobile-menu-expanded-light.png) | [Open](surface-revision/mobile-menu-expanded-dark.png) |
| Desktop business OS showcase | [Open](surface-revision/dashboard-1536-light.png) | [Open](surface-revision/dashboard-1536-dark.png) |
| Mobile business OS showcase | [Open](surface-revision/dashboard-390-light.png) | [Open](surface-revision/dashboard-390-dark.png) |

Dashboard close-ups hide the surrounding sticky navigation and floating composer only during artifact capture so the entire component is visible. Full-page captures and videos show the actual page composition.

## Short interaction recordings

- [Desktop — dropdown open/close, capability/featured hover, metric hover and changing business activity](surface-revision/desktop-interactions.mp4) · 15.04 seconds, 1536 × 1000.
- [Mobile — menu open/close, accordion expansion, menu scrolling and FlowAgent handoff](surface-revision/mobile-interactions.mp4) · 11.72 seconds, 390 × 844.

## Verification

TypeScript and the existing Expo export pass. The export retains all 55 public pages and scores 100/100 on its readiness checks, including SEO/discovery guards. The existing Home suite passes eight scenarios, including keyboard, no-JavaScript, reduced-motion/pause and classic-presentation checks. Expanded UI accessibility scans cover the desktop dropdown, mobile menu and dashboard in both themes: **10 scans, zero automated WCAG A/AA violations**. Viewport captures show no horizontal page overflow.

The existing keyboard suite also passes navigation into Pricing and keyboard scrolling of its tablet comparison table. The new dropdown inventory check confirms that every original Product, Solutions and Resources destination remains present.

[Home checks](surface-revision/verification/summary.json) · [Expanded accessibility results](surface-revision/accessibility.json) · [Destination preservation](surface-revision/navigation.json) · [Build results](surface-revision/build.txt) · [Keyboard results](surface-revision/keyboard.txt) · [Validation manifest](surface-revision/manifest.json)

ESLint reports the same four pre-existing React Compiler diagnostics in the shared motion/header files as the preceding source, plus the same existing array-style warning. The changed dashboard component is lint-clean. Baseline and current diagnostic JSON files are included; this revision does not claim the repository is lint-clean.

## Performance limitation

The existing mobile LCP gate remains open. Three final sequential Lighthouse mobile simulated-throttling runs used the same Chromium, machine and production-equivalent gzip delivery. The comparison baseline remains the immutable reconciled marketing export from the original review. [Raw reports and measurements](surface-revision/performance/summary.json).

| Median | Original marketing baseline | Current Home revision |
| --- | --- | --- |
| Performance score | 54 | 61 |
| LCP | 5.51 s | 8.73 s |
| FCP | 0.95 s | 1.07 s |
| Blocking time | 1243 ms | 548 ms |
| Layout shift | 0.000514 | 0.000095 |

This is a visual review candidate. Mobile loading performance requires further Home-only optimization before production activation. Laboratory results do not establish field Core Web Vitals or INP.

## Scope and source

Repository: `jeanyves777/flowsmartly`. Branch: `design/v5-premium-experience`. Source commit: **9d5e87f8c84640cc4003fb7410590aad49ae5a29**. A subsequent documentation commit packages this review evidence.

Only three frontend source files change in this revision: `site-header.tsx`, `premium-demos.tsx` and `motion.tsx`. Navigation changes use the existing optional Home `presentation="premium"` switch; portalled mobile styles use a unique Home-only selector. Other public pages retain their existing presentation, and the classic Home switch remains available.

No new frontend application, APIs, backend services, database changes, migrations, libraries, authentication mechanisms, billing changes or workflow authorities were introduced. Existing registration/sign-in destinations, pricing facts, SEO metadata and canonical URLs remain unchanged. The six previously generated artworks are reused.

**Owner approval gate:** no merge, no production activation, no redesign of other public pages or authenticated workspaces. Review this Home revision before the visual language is extended elsewhere.
