# Home dashboard and proportion refinement

[Open the isolated owner preview](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/).

This revision remains on `design/v5-premium-experience`. It changes the existing V5 Home presentation only. No merge or production activation has occurred.

## Composition and interaction

The cross-platform visualization uses three equally sized node columns across the full panel width. Larger 44px nodes carry real labels and controls. Closed Bézier ribbon bands connect through curved node edges, with capsule-shaped masks preventing any ribbon from painting beneath labels or icons. The two gaps have equal spacing; the final column ends at the panel edge. Subtle flowing highlights have matching dash/animation periods for continuous loops. On mobile, the diagram scrolls horizontally rather than compressing its labels.

The mobile FlowAgent entry is an 82px feature card with a 14px radius, a small distinctive icon, concise title/supporting text and an arrow. Unselected navigation controls have quiet smoked surfaces; selected states retain the owner-requested satin depth. Primary actions, supporting controls, tabs, navigation and workflow nodes extend the [central existing UI authority](BUTTON-MATERIAL.md), scoped through Home's presentation provider.

Original GPT Image orbital sculptures, the FlowAgent orb and transparent atmospheric wave artwork are optimized into the existing media registry. KPI cards have individual amber, turquoise and lavender identities. Charts remain real SVG/frontend components with satin cylinders, dimensional doughnut segments, detailed readiness rings, local platform filtering and sample-data interactions. No production image generation or assistant calls are introduced.

## Full-resolution screenshots

| Viewport | Dark | Light |
| --- | --- | --- |
| Desktop 1536 | [Full page](approved-revision/full/1536-dark-full.png) | [Full page](approved-revision/full/1536-light-full.png) |
| Tablet 768 | [Full page](approved-revision/full/768-dark-full.png) | [Full page](approved-revision/full/768-light-full.png) |
| Mobile 390 | [Full page](approved-revision/full/390-dark-full.png) | [Full page](approved-revision/full/390-light-full.png) |

| Detail | Dark | Light |
| --- | --- | --- |
| Dashboard desktop | [Open](approved-revision/dashboard-1536-dark.png) | [Open](approved-revision/dashboard-1536-light.png) |
| Dashboard mobile | [Open](approved-revision/dashboard-390-dark.png) | [Open](approved-revision/dashboard-390-light.png) |
| Desktop dropdown | [Open](approved-revision/dropdown-dark.png) | [Open](approved-revision/dropdown-light.png) |
| Mobile menu | [Open](approved-revision/mobile-menu-dark.png) | [Open](approved-revision/mobile-menu-light.png) |
| Expanded mobile menu | [Open](approved-revision/mobile-menu-expanded-dark.png) | [Open](approved-revision/mobile-menu-expanded-light.png) |

[Desktop interaction recording](approved-revision/desktop-interactions.mp4) · [Mobile interaction recording](approved-revision/mobile-interactions.mp4).

Dashboard close-ups temporarily hide the surrounding sticky header/composer for unobstructed component capture. Full-page screenshots and recordings retain the actual composition. [Previous implementation](BALANCED-REVISION.md) is retained for comparison. The owner's supplied mockup remains the direct visual reference; these screenshots are actual browser rendering, not generated interface images.

## Verification and remaining limitation

- TypeScript passes; targeted ESLint passes for the dashboard, composer and Home. Existing unrelated whole-file lint findings are not represented as clean.
- Production export passes all public SEO/web-quality guards and exports 55 routes.
- Eight browser scenarios pass, including no-JavaScript rendering, classic presentation and motion controls.
- Ten expanded accessibility scans report zero automated violations; four additional Home axe scenarios pass. Automated checks do not replace manual accessibility review.
- Mobile/tablet/desktop geometry checks verify 44px nodes, equal columns, full-width use, masked closed ribbons and the 82px/14px mobile feature card.
- Dashboard activity, flow focus/touch, period selection, bar tooltips, approval selection, connection search and keyboard horizontal scrolling pass. No mutating network requests occur during the demonstration.
- Product/Solutions/Resources destination inventories match the previous Home. Existing authentication routes and handlers are preserved; no account creation or sign-in transaction is submitted.

Three sequential mobile Lighthouse runs compare the immutable pre-redesign baseline with this revision under the same compressed static delivery. Median performance score: **54 → 55**; LCP: **5.51s → 9.10s**; TBT: **1243ms → 736ms**. [Raw results](approved-revision/performance/summary.json).

**The LCP regression remains an open performance gate. This is an owner visual-review staging build, not a production-readiness approval.**

Source commit: `02550ba14b1908e912042f016beab2faf1a1e40b`. [Evidence manifest](approved-revision/manifest.json). Changed implementation files are the existing public UI, header, motion, media, Home, composer, demonstrations and their documentation/assets. No backend, API, database, authentication, billing or workflow authority changes are introduced. Other public pages and authenticated workspaces remain outside this revision. Stop here for owner Home review.
