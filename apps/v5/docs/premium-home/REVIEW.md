# FlowSmartly V5 premium Home — owner review

> Latest owner revision: [Header/footer and mobile refinements — character animation pending](NAVIGATION-REVISION.md). Earlier evidence below is retained for comparison.

[Open the isolated Home preview](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/)

This is an owner-only Cloud preview of the existing Expo application. Production has not been activated. The review is **Home only**; no other public-page redesign or authenticated-workspace redesign is authorized by this delivery.

## The reconstructed experience

The Home composition is rebuilt around oversized editorial typography, original chrome/glass artwork, large product scenes and a deliberate mobile composition. It includes a four-panel swipeable Creative Studio gallery, cinematic motion studies, animated voice waveforms, selectable social/email/SMS/WhatsApp/advertising previews, a simulated phone conversation, a five-stage campaign demonstration, commerce and local-presence showcases, interactive sample analytics, and pricing read directly from the existing public billing facts.

The sticky navigation preserves existing destinations and adds an animated-border Ask FlowAgent control. Its desktop dropdowns retain capability descriptions and support keyboard opening and Escape. The persistent floating composer supports rotating prompts, local question entry, opening/closing, motion controls and an explicit handoff to the existing authenticated `/flowagent` application. **It does not claim to provide live AI answers, execute work or consume credits.**

All charts, buttons, navigation, text, inputs and controls are real frontend components. Artwork does not contain flattened interface sections. All business metrics, campaigns and call examples are fictional and disclosed as demonstrations/sample data.

## Full-resolution screenshots

Each link opens the original full-page PNG, not a downsampled preview.

| Width | Light | Dark |
| --- | --- | --- |
| Mobile · 390 | [Full page](evidence/390-light-full.png) | [Full page](evidence/390-dark-full.png) |
| Tablet · 768 | [Full page](evidence/768-light-full.png) | [Full page](evidence/768-dark-full.png) |
| Tablet/landscape · 1024 | [Full page](evidence/1024-light-full.png) | [Full page](evidence/1024-dark-full.png) |
| Laptop · 1280 | [Full page](evidence/1280-light-full.png) | [Full page](evidence/1280-dark-full.png) |
| Desktop · 1536 | [Full page](evidence/1536-light-full.png) | [Full page](evidence/1536-dark-full.png) |
| Wide desktop · 1920 | [Full page](evidence/1920-light-full.png) | [Full page](evidence/1920-dark-full.png) |

[Desktop composer](evidence/desktop-composer.png) · [Mobile composer](evidence/mobile-composer.png) · [Mobile navigation](evidence/mobile-navigation.png)

## Interaction recordings

- [Desktop walkthrough — 1536 × 1000, 44.88 seconds](evidence/desktop-walkthrough.mp4)
- [Mobile walkthrough — 390 × 844, 40.32 seconds](evidence/mobile-walkthrough.mp4)

The recordings show navigation, scrolling, artwork motion, the floating composer and its authentication handoff, carousel controls, cinematic/waveform previews, channel changes, the simulated call, campaign stages, analytics controls and pricing selection. Cinematic previews are explicitly illustrative generated artwork/motion studies, not live-generated videos.

## Before and after

The baseline is the reconciled marketing implementation captured before the redesign, including PR #555's quality work.

| Presentation | Before | After |
| --- | --- | --- |
| Desktop | [Original Home](evidence/before-1536-light-full.png) | [Reconstructed Home](evidence/1536-light-full.png) |
| Mobile | [Original Home](evidence/before-390-light-full.png) | [Reconstructed Home](evidence/390-light-full.png) |
| Tablet | [Original Home](evidence/before-768-light-full.png) | [Reconstructed Home](evidence/768-light-full.png) |

## Original artwork and licensed components

[Open the artwork inventory and optimized files](ARTWORK.md). Six original GPT Image artworks are delivered as responsive AVIF with WebP fallbacks. The hero is eager/high priority with synchronous decoding and a 72 KiB mobile AVIF source; other artwork is lazy loaded. Transparent sculptures retain alpha, browser source descriptors use actual image dimensions, and originals are never enlarged. Runtime artwork totals and individual source sizes are available in the asset directory.

[Component sources and retained MIT licenses](THIRD-PARTY-NOTICES.md). Magic UI and Velora patterns are adapted to the existing Expo/React Native primitives, Reanimated and centralized web motion vocabulary. No new animation library or production dependency was introduced.

## Performance and accessibility

Three runs per version used Lighthouse 13.6.0 mobile simulated throttling, the same Chromium and machine, and the same production-equivalent gzip serving. Baseline and redesign exports were isolated; final redesign runs were sequential with other QA browsers closed. The baseline is immutable. [Complete reports and raw measurements](evidence/performance/summary.json).

| Median metric | Reconciled baseline | Reconstructed Home |
| --- | --- | --- |
| Performance score | 54 | 55 |
| First Contentful Paint | 0.95 s | 1.21 s |
| Largest Contentful Paint | 5.51 s | 8.83 s |
| Total Blocking Time | 1243 ms | 746 ms |
| Cumulative Layout Shift | 0.000514 | 0.000095 |
| Transferred bytes | 1,140,758 | 1,457,862 |

**The mobile LCP performance gate remains open.** The redesigned Home is a visual review candidate, not a production-ready release. Its simulated LCP is slower than the baseline and requires further Home-only optimization before activation. The lighter artwork and improved interaction metrics do not cancel that regression. Production remains unchanged. The final Lighthouse accessibility and SEO scores are both 100/100 in all three runs.


Automated browser validation completed eight scenarios: four viewport/theme accessibility runs, three no-JavaScript render checks and the reversible presentation/play-pause checks. There were **zero automated WCAG A/AA violations, zero runtime/hydration errors and zero mutating network requests** during exercised demonstrations. The source remains readable and the hero artwork discoverable before JavaScript.

Keyboard checks verify the current-page skip link, public navigation, carousel controls and the existing tablet plan-comparison region. Required viewport captures show no horizontal page overflow. Reduced-motion preferences disable decorative CSS motion and Reanimated entrances; the campaign demonstration also supports explicit manual stages and play/pause. The composer provides an ambient-motion control.

| Check | Result |
| --- | --- |
| TypeScript, existing Expo export | Pass |
| New Home components ESLint | Pass, no warnings |
| Public export discovery/SEO guards | 55 pages; 100/100 readiness; all guards pass |
| News decoder/content tests | 12 passed |
| Existing agent-asset tests | 3 passed |
| Route/deployment prechecks | 72 passed |
| Static public precheck cases | 60 passed |
| Home browser scenarios | 8 passed |
| Existing public keyboard QA | Pass in Chromium |

[Browser results](evidence/verification/summary.json) · [Validation summary](evidence/validation-summary.json) · [Build output](evidence/build.txt) · [Route checks](evidence/route-precheck.txt)

These are laboratory and browser checks, not field Core Web Vitals certification. Production INP for this unreleased presentation cannot be established before it has real users. No production analytics system or API was added to obtain measurements.

## Source baseline, isolation and reversibility

Repository: `jeanyves777/flowsmartly`, application `apps/v5`, branch `design/v5-premium-experience`.

The branch starts from `completion/billing-public-offers@fdebd0f8baf960f6b2563fca53e1f4f1e67f84a5` (the branch's verified tip, including PR #554 and the newer privacy-policy update), reconciled with `codex/v5-web-quality@5c980895cb6f992943ac65d59005e0e6db5078b0` from PR #555. The resulting pre-redesign baseline is `de060c341fd4817a37ec07cf78b347009a618fac`. The full integration SHA is recorded in the Git history and validation manifest.

Code commit: **803658209e867470b5a8e669240aa085e53323b4**. The subsequent evidence commit adds review artifacts without activating production.

The original Home remains available with `?experience=classic`; `?experience=premium` selects this review presentation. `EXPO_PUBLIC_HOME_PRESENTATION=classic` builds the classic default, including its static HTML. Query overrides are adopted after hydration; canonical URLs remain unchanged. These are frontend preferences, not new APIs.

## Changed files and authorities

[Complete source file list](evidence/source-files.json). Redesign source changes are confined to `apps/v5`; the broader pre-existing quality changes are the explicitly requested PR #555 reconciliation, not a redesign of other pages.

- `src/app/index.tsx`: reversible Home presentation selection; classic composition retained.
- `premium-home.tsx`, `premium-demos.tsx`, `premium-primitives.tsx`, `flowagent-composer.tsx`: the reconstructed Home and clearly identified demonstrations.
- Existing `theme/tokens.ts`, `public/ui.tsx`, `public/motion.tsx`, `public/media.tsx`: centralized brand/motion/button extensions and registered responsive artwork.
- Existing `page-shell.tsx`, `site-header.tsx`, `v5-footer.tsx`: optional Home-scoped presentation hooks; functional destinations preserved.
- Existing `lib/destinations.ts`: a helper to the already-reserved authenticated FlowAgent destination, using the existing full-document navigation mechanism.
- `scripts/agent-readiness.js`: verifies the new real hero instead of requiring the old photograph; keeps the eager-image invariant for classic builds. `qa-premium-home.mjs` records repeatable browser/accessibility checks.
- `assets/images/v5w/premium/`, `docs/premium-home/`: original optimized artwork, attribution and review evidence.

Capability labels and destinations were checked against the existing public navigation/product facts and V5 studio/navigation authorities. Billing figures, credit allocations, annual amounts and plan descriptions are read from the existing generated public billing facts; their authority files were not changed.

**No backend, API endpoint, database, migration, authentication system, billing/credit logic or workflow-execution changes were introduced by the redesign. No V4 components or dependencies were imported.** Live `/login`, `/register` and `/flowagent` destinations returned HTTP 200 in read-only reachability checks. The staging server forwards those paths to the existing V5 portal. Authentication forms were not submitted and no accounts or real workflows were created.

## Owner gate

No merge into main and no production activation. No redesign of the remaining public pages or authenticated portal has begun. Review the actual Home preview and request Home corrections or explicitly approve the visual direction before the language is extended elsewhere.

## Latest public rollout

See [PUBLIC-ROLLOUT.md](PUBLIC-ROLLOUT.md) for the complete public-site review.

## Site operations follow-up

See [SITE-OPERATIONS.md](SITE-OPERATIONS.md) for performance, memory, visitor-source and consent work, measurements and remaining provider configuration.
