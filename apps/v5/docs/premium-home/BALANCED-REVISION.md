# Balanced materials and richer color — Home review

[Open the updated owner preview](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/)

## A rule for the entire new-build direction

[Read the shared UI rule](VISUAL-DIRECTION.md). The owner-approved direction is recorded in this guide and linked from `apps/v5/AGENTS.md`. It governs subsequent approved work across navigation, controls, assistants, capabilities, pricing and product demonstrations. Implementation remains **Home-only** until the owner approves broader scope.

The existing theme adapter now provides `materials`, `signals`, `signalInk` and `studioSurfaces`. Primary blue/violet branding and actions remain intact. Matte information surfaces, smoked navigation, subtle glass artwork overlays and selective gloss have distinct roles. There is no universal glossy card background.

| Display accent | Purpose in the current Home |
| --- | --- |
| Turquoise | Connected channels, social flow and campaign reach |
| Emerald | Connection readiness and prepared activity |
| Amber | Attention, chart activity and readiness |
| Lavender | FlowAgent, email flow and customer signals |
| Electric blue | Brand interaction and a supporting chart series |
| Coral | Campaign/creative icons, activity and chart selection |
| Champagne | Revenue, commerce, fine metallic edges and chart mix |

Theme-specific label colors preserve contrast while visualization fills remain expressive. Creative Studio stages now use distinct smoky lavender, cinematic blue, warm amber and teal grounds. Navigation and its dropdowns use restrained smoked/matte materials with colored capability groups; the mobile menu, composer, pricing and product previews inherit the same material rules. Existing original GPT Image artwork is retained.

## Reconstructed business OS demonstration

The demonstration now has a realistic workspace sidebar, a compact toolbar with local connection search, activity controls, a working chart-window selector, compact multicolored KPI sparklines, inspectable Sankey-style flows, seven gradient activity bars, an extruded doughnut, concentric multicolored readiness rings, a connection table, selectable approval items and contextual FlowAgent insights.

Flow/channel selectors and chart bars respond to pointer, touch and keyboard focus. The flow diagram scrolls by keyboard on mobile. Charts animate when the demonstration enters view and respect the existing reduced-motion and explicit pause controls. All visuals and controls are real frontend elements.

Every business name, connection, metric, readiness percentage and action is fictional sample data. No public demonstration executes real workflows, calls an assistant API, accesses a customer account or consumes credits.

## Full-resolution previews

| Viewport | Light | Dark |
| --- | --- | --- |
| Mobile · 390 | [Full page](balanced-revision/full/390-light-full.png) | [Full page](balanced-revision/full/390-dark-full.png) |
| Tablet · 768 | [Full page](balanced-revision/full/768-light-full.png) | [Full page](balanced-revision/full/768-dark-full.png) |
| Desktop · 1536 | [Full page](balanced-revision/full/1536-light-full.png) | [Full page](balanced-revision/full/1536-dark-full.png) |

| Close-up | Light | Dark |
| --- | --- | --- |
| Business OS · desktop | [Open](balanced-revision/dashboard-1536-light.png) | [Open](balanced-revision/dashboard-1536-dark.png) |
| Business OS · mobile | [Open](balanced-revision/dashboard-390-light.png) | [Open](balanced-revision/dashboard-390-dark.png) |
| Desktop dropdown | [Open](balanced-revision/dropdown-light.png) | [Open](balanced-revision/dropdown-dark.png) |
| Mobile menu | [Open](balanced-revision/mobile-menu-light.png) | [Open](balanced-revision/mobile-menu-dark.png) |
| Expanded mobile menu | [Open](balanced-revision/mobile-menu-expanded-light.png) | [Open](balanced-revision/mobile-menu-expanded-dark.png) |

Dashboard close-ups hide the surrounding sticky header and composer only during artifact capture, to show the complete component. Full-page captures and videos show the actual page composition. [Previous material revision](SURFACE-REVISION.md) is retained for comparison.

## Interaction recordings

- [Desktop navigation and business OS controls](balanced-revision/desktop-interactions.mp4) · 18.88 seconds, 1536 × 1000.
- [Mobile menu, FlowAgent composer and business OS controls](balanced-revision/mobile-interactions.mp4) · 14.88 seconds, 390 × 844.

## Verification

- TypeScript, the existing Expo export and new demonstration component ESLint pass. The export retains 55 pages, 100/100 readiness and all SEO/discovery guards.
- Eight existing Home scenarios pass, including no-JavaScript rendering, keyboard interaction and the classic/premium preference switch.
- Ten expanded accessibility scans cover desktop/mobile/tablet and both themes: zero automated WCAG A/AA violations.
- The new control checks pass at 390 and 1536 pixels: activity changes, pointer/focus flow inspection, bar tooltips, period selection, approval cycling, connection filtering and keyboard horizontal scrolling. Zero mutating requests were observed.
- Every previous Product, Solutions and Resources dropdown destination remains present. Full-page captures show no horizontal page overflow.

[Manifest](balanced-revision/manifest.json) · [Home suite](balanced-revision/verification/summary.json) · [Expanded accessibility](balanced-revision/accessibility.json) · [Business OS controls](balanced-revision/controls.json) · [Destination inventory](balanced-revision/navigation.json) · [Build](balanced-revision/build.txt)

The shared motion/header files retain the previously documented React Compiler lint diagnostics; this revision does not claim the entire repository is lint-clean. The new business OS component and modified demo wrapper pass their ESLint checks.

## Performance gate remains open

Three final sequential Lighthouse mobile simulated-throttling runs used the same Chromium, machine and production-equivalent gzip delivery, with other QA browsers closed. The original reconciled marketing baseline is immutable. [Complete measurements](balanced-revision/performance/summary.json).

| Median | Original marketing baseline | Current Home |
| --- | --- | --- |
| Performance score | 54 | 59 |
| LCP | 5.51 s | 8.84 s |
| FCP | 0.95 s | 1.14 s |
| Blocking time | 1243 ms | 591 ms |
| Layout shift | 0.000514 | 0.000095 |

The existing mobile LCP regression remains unresolved. This is an isolated visual review candidate; further Home-only loading optimization is required before production activation. These are laboratory measurements, not field Core Web Vitals certification.

## Source and approval scope

Repository `jeanyves777/flowsmartly`, branch `design/v5-premium-experience`. Source commit **0593120f4d493cf22e456e430c076cce40a735f4**. A subsequent documentation commit adds this review package.

Source changes are confined to the existing V5 app: its theme adapter and centralized motion vocabulary, the Home composition, a presentation-only `business-os-demo.tsx`, the existing demo wrapper, and the durable UI guidance. No new application, libraries, APIs, backend services, database changes, migrations, authentication mechanisms, billing/credit changes or workflow authorities were introduced. Prices, registration/sign-in destinations, canonical URLs and SEO infrastructure remain unchanged.

**Stop for Home approval.** No other public pages or authenticated workspaces were redesigned, no merge to main occurred, and production remains unchanged. The shared direction may extend to subsequent pages only after explicit owner approval.
