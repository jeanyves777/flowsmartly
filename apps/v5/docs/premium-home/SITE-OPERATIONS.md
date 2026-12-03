# Public site operations — performance, analytics and browser resources

December 3, 2026. Isolated branch: `design/v5-premium-experience`. Rollback snapshot before this work: `design/v5-public-ui-before-operations-2026-12-03` at `1f6562f9`. The approved visual baseline remains `design/v5-approved-public-ui-2026-12-03`.

## What is active

The existing analytics authority captures page views, central CTA events and first-touch source information. It continues to use `setAnalyticsSink` as its sole delivery extension point. **No reporting provider is configured. No analytics or advertising network transport, tracking cookies, retargeting audience, session replay or fingerprinting has been activated.** Events remain bounded in memory until a configured sink receives them with consent. Public provider IDs/account selection are still required for live reporting and advertising integration; no ID was invented or inferred from unrelated source code.

The new root-level performance collector uses browser PerformanceObserver APIs and the existing consent/event authority. It measures supported FCP, LCP, session-window CLS, TTFB, long tasks and maximum observed interaction latency. It sends only through the existing consent-gated sink. Maximum Event Timing latency is explicitly **not** reported as INP. Lab Lighthouse TBT and field interaction latency are separate measurements. Missing browser metrics remain null, rather than fabricated.

The collector initializes once per document, starts after Analytics permission, disconnects on withdrawal, and releases its listeners on teardown. Document-level timings retain the original document path across SPA navigation. No recurring polling interval, device identifier, browser fingerprint, private form contents or new browser storage is added. Local browser-resource diagnostics are available only through the existing developer debug opt-in.

## Consent, source and storage

- Analytics permission gates delivery and persistence of source/medium, referrer origin and landing pathname.
- Marketing permission separately gates campaign, term, content and ad-click identifiers. GPC overrides Marketing.
- Referrer queries, fragments and credentials are discarded; event paths lose queries/fragments. Bounded values, attribution field validation and common private-input exclusions reduce accidental disclosure.
- First touch wins. Attribution and consent expire after at most 12 months; denial/reset removes optional attribution and buffered/debug history. Legacy consent is migrated once with a persistent expiry.
- Consent changes synchronize across tabs, focus and visibility changes, including local opt-in followed by remote withdrawal.
- Blocked/private/quota-limited storage and failing provider callbacks cannot break navigation or controls.
- Buffers and developer delivery history are each capped at 200 events. No localStorage event log or new visitor identifier is created.
- Cookie policy now accurately lists the existing `v5:theme` appearance preference and attribution retention. Advertising targeting is described as requiring a connected provider and permission.

## Performance and memory changes

Inactive Expo public route presentations release their DOM, media, observers and scene effects on the web, while the existing route state and remembered scroll offset remain. Returning with Back restores the scroll offset. Native navigation remains unchanged. The Home's below-fold sections use browser rendering containment; text remains in SSR HTML. Authored pages with overflowing section artwork retain their original rendering behavior. The hero remains artwork with frontend motion and no video.

The official header/mobile-menu logo now uses the existing priority-media authority. Its image is discoverable in the exported HTML, rather than requested only after JavaScript hydration; its original artwork, sizing and alignment are preserved.

### Measured results

| Diagnostic | Before this pass | After |
| --- | ---: | ---: |
| Six-visit Chromium JS heap after GC | 36.24 MB | 17.07 MB |
| Retained DOM nodes after those visits | 12,950 | 3,962 |
| Active public page presentations | 6 | 1 |
| Mobile median Lighthouse LCP | 10.16s | 9.16s |
| Mobile median performance score | 51 | 54 |
| Mobile initial transfer | 1.79 MB | 1.55 MB |
| Mobile median TBT | 1086ms | 855ms |

Memory values are JavaScript heap diagnostics, not total browser-process/GPU RAM or physical-phone measurements. Mobile figures are three simulated-throttling Lighthouse runs on the same machine, Chromium and compressed static delivery. Baseline results come from the preceding public rollout. Desktop current lab result: performance 93, LCP 1.70s. **Mobile LCP remains over budget and continues to block production approval.** These are lab results, not field Core Web Vitals certification; no real visitor reporting account is connected.

The 55-route fresh-context mobile resource sweep reports per-page timings, transfer, heap, DOM nodes, active page count and errors. These unthrottled sweep timings are diagnostic, not production speed grades. Reduced-motion visits do not autoplay videos.

## Verification and review

- Twelve analytics/performance unit tests: consent, first-touch persistence, marketing gating, GPC, cross-tab withdrawal, blocked/expired storage, PII filtering, bounded queues, provider failures, observer disposal, native runtime isolation and metric semantics.
- Browser checks: Analytics-only opt-in, no pre-consent attribution write, no advertising IDs without Marketing, performance delivery gated by consent, cross-tab withdrawal, GPC, one active presentation and exact 1400px Back-scroll restoration. No tracking cookies, external tracking requests or mutations in the test.
- All 55 sitemap routes: HTTP 200, no runtime exceptions, one active public presentation and no horizontal overflow. Per-page resource evidence is recorded below.
- Existing Home visual/accessibility/no-JS contracts, motion/media checks, product interactions, classic fallback and auth destinations remain covered. TypeScript and export/SEO/startup guards pass. Focused analytics/collector/QA lint passes; unrelated existing shared-module lint diagnostics remain outside this change.

[Resource sweep](site-operations/site-resources.json) · [Consent/browser verification](site-operations/tracking-browser.json) · [Before memory](site-operations/memory-before.json) · [After memory](site-operations/memory-after.json) · [Mobile lab comparison](site-operations/performance/summary.json) · [Desktop comparison](site-operations/performance/desktop-summary.json)

Reproduce using `npm run test:analytics`; browser QA scripts are `scripts/qa-site-tracking.mjs` and `scripts/qa-site-resources.mjs`, with `--origin`, `--out`, and `--executable` options. They use external QA dependencies via NODE_PATH and add no application dependency.

No APIs, database migrations, backend services, authentication, billing, credits, workflow execution, production activation or main merge were introduced. The work remains isolated for review. Live reporting and retargeting require the owner's existing provider/account IDs and an integration through the consent authority; they are not represented as operational in this delivery.
