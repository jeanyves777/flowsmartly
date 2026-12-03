# Home chrome and mobile refinements — work in progress

[Open the isolated Home preview](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/).

**This is not a request for final visual approval.** The new virtual character's natural animation is blocked: Runway returned `account_limitation / workspace_limit`. The connected Standard workspace reported about 15 credits. The original OpenAI character reference is implemented as a still; it is not presented as an animated character. No alternate model was retried to bypass the limit. The existing generated creative preview, frontend navigation transitions and footer motion are implemented. The missing character sequence must be completed before claiming the full animation requirement is satisfied.

## Implemented changes

- Restored the main hero's original responsive orbital artwork and restrained frontend motion. The hero contains **no video element and makes no hero-video request**. Other capability films remain.
- Corrected mobile dashboard intrinsic text sizing, heading wrapping, toolbar/search layout and full-width activity selectors. Increased small dashboard captions to at least 11px. Refined commerce selector typography, padding and alignment.
- Rebuilt the Home header as a floating navy glass capsule with illuminated edges, restrained ambient light, official wordmark, centered authoritative navigation and existing account/theme/FlowAgent controls.
- Rebuilt each mega menu around a virtual guide/featured introduction, grouped icon-led navigation and a cinematic creative preview with native moving footage and separately layered generated objects. The current authoritative hierarchy and destinations are retained. Menu opening, staggered entries, hover/press feedback and closing transitions use the existing motion authority. Arrow Down opens and enters the panel; Escape closes and restores trigger focus.
- Retained compact mobile navigation, the 82px FlowAgent feature, theme/close controls, accordion groups and authentication actions. Expanded groups include compact original artwork; the desktop grid is not squeezed onto mobile.
- Rebuilt the Home footer with original atmospheric wave artwork, the official flat logo, a separate decorative 3D brand sculpture, verified social links, every existing link group, legal destinations and cookie controls. It is full-width with no light trailing gap; internal breathing room protects legal links from the floating composer.
- Added a real email field that validates locally and hands off to the **existing** `contactHref('updates', { email })` request form. It does not claim to subscribe or send an email. Its visible disclosure explains the handoff. No API was added.
- The navy material treatment remains dimensional in light, grey and dark presentations. The existing theme authority and centralized satin-control authority are reused. Header/footer changes opt in through the existing Home presentation; other public pages retain their presentation.

The approved mockup supplies the composition. The implementation retains the larger actual link inventory and 44px interaction targets. Unsupported Enterprise/search/language controls and unverified social profiles from the mockup are not invented. Three verified social destinations are preserved; the six existing footer groups and additional legal links remain.

## Desktop previews

| Theme | Header | Product menu | Solutions menu | Resources menu | Complete footer |
| --- | --- | --- | --- | --- | --- |
| Light | [Open](navigation-revision/headers/1536-light.png) | [Open](navigation-revision/captures/1536-light-Product.png) | [Open](navigation-revision/captures/1536-light-Solutions.png) | [Open](navigation-revision/captures/1536-light-Resources.png) | [Open](navigation-revision/captures/1536-light-footer.png) |
| Grey | [Open](navigation-revision/headers/1536-grey.png) | [Open](navigation-revision/captures/1536-grey-Product.png) | [Open](navigation-revision/captures/1536-grey-Solutions.png) | [Open](navigation-revision/captures/1536-grey-Resources.png) | [Open](navigation-revision/captures/1536-grey-footer.png) |
| Dark | [Open](navigation-revision/headers/1536-dark.png) | [Open](navigation-revision/captures/1536-dark-Product.png) | [Open](navigation-revision/captures/1536-dark-Solutions.png) | [Open](navigation-revision/captures/1536-dark-Resources.png) | [Open](navigation-revision/captures/1536-dark-footer.png) |

## Mobile previews

| Theme | Header | Menu | Product expanded | Solutions expanded | Resources expanded | Complete footer |
| --- | --- | --- | --- | --- | --- | --- |
| Light | [Open](navigation-revision/headers/390-light.png) | [Open](navigation-revision/captures/390-light-menu.png) | [Open](navigation-revision/captures/390-light-Product.png) | [Open](navigation-revision/captures/390-light-Solutions.png) | [Open](navigation-revision/captures/390-light-Resources.png) | [Open](navigation-revision/captures/390-light-footer.png) |
| Grey | [Open](navigation-revision/headers/390-grey.png) | [Open](navigation-revision/captures/390-grey-menu.png) | [Open](navigation-revision/captures/390-grey-Product.png) | [Open](navigation-revision/captures/390-grey-Solutions.png) | [Open](navigation-revision/captures/390-grey-Resources.png) | [Open](navigation-revision/captures/390-grey-footer.png) |
| Dark | [Open](navigation-revision/headers/390-dark.png) | [Open](navigation-revision/captures/390-dark-menu.png) | [Open](navigation-revision/captures/390-dark-Product.png) | [Open](navigation-revision/captures/390-dark-Solutions.png) | [Open](navigation-revision/captures/390-dark-Resources.png) | [Open](navigation-revision/captures/390-dark-footer.png) |

[Corrected mobile dashboard](navigation-revision/captures/390-light-dashboard.png) · [Refined mobile commerce selectors](navigation-revision/captures/390-light-commerce.png).

Full-resolution header/footer captures also cover 768, 1024, 1280 and 1920px in all three themes. Complete-footer captures wait for artwork decoding and expand the page's native scroll container and hide the surrounding header/composer solely to capture the entire footer unobstructed. Normal header/menu captures and recordings preserve actual page composition. Header close-ups crop only the screenshot bounds; they do not alter the rendered design.

## Motion and comparison

[Desktop recording](navigation-revision/recordings/1536-navigation-footer.mp4) · [Mobile recording](navigation-revision/recordings/390-navigation-footer.mp4).

[Header/menu comparison with the owner mockup](navigation-revision/comparison-header.png) · [Footer comparison](navigation-revision/comparison-footer.png) · [Original supplied mockup](navigation-revision/owner-reference.jpg).

The comparisons retain the original screenshot proportions; differing heights reflect the real inventory and touch-target composition. They are evidence of the current implementation, not generated UI substitutions. Character motion remains pending as stated above.

## Verification and remaining gates

- TypeScript and production export pass; existing SEO/web-quality guards pass with 55 public routes and pre-JavaScript hero content intact. No new dependency.
- Eight existing Home browser scenarios pass, including navigation/authentication handoff, authoritative pricing, carousel, sample workflows, no-JavaScript rendering and motion preferences. [Results](navigation-revision/home-verification/summary.json).
- Menu and footer destination parity, keyboard entry, Escape focus restoration, email validation and existing updates handoff pass. [Results](navigation-revision/verification/navigation-controls.json) · [Reproducible script](../../scripts/qa-home-navigation.mjs).
- Playback tests retain genuine motion in capability scenes, global/offscreen/reduced-motion/data-saving handling and zero runtime provider calls; the hero is verified video-free. [Results](navigation-revision/motion/media-controls.json).
- Eighteen viewport/theme combinations report no horizontal page overflow. Thirty WCAG A/AA axe scans of page/header, expanded menus and footer report zero automated violations. [Responsive results](navigation-revision/responsive.json) · [Accessibility results](navigation-revision/accessibility.json). These do not replace assistive-technology testing or owner visual review.
- ESLint reports the **same** seven pre-existing React Compiler errors and one array-type warning as the prior source. No new diagnostics were introduced. [Current](navigation-revision/lint-current.json) · [Baseline](navigation-revision/lint-baseline.json). A clean repository-wide lint claim is not made.

Three sequential mobile simulated Lighthouse runs on compressed static delivery compare the immutable pre-redesign baseline with this revision: median performance **54 → 51**, LCP **5.51s → 10.07s**, TBT **1243ms → 964ms**, CLS **0.000514 → 0.000085**. Mobile candidate accessibility/SEO score 100 in all three runs. [Mobile comparison](navigation-revision/performance/summary.json).

A separate one-run desktop comparison scores **96 → 92**, LCP **1.29s → 1.86s**, TBT **75ms → 80ms**; candidate accessibility/SEO score 100. [Desktop results](navigation-revision/performance/desktop-summary.json).

**Mobile LCP remains a production blocker.** These are lab measurements, not field Core Web Vitals or a production-readiness claim.

Source commits: `079fb3ac` and final wave refinement `d03118ac`. [Evidence manifest](navigation-revision/manifest.json). The annotated rollback checkpoint `design/v5-before-navigation-2026-12-03` preserves `6519feb5`; the earlier `design/v5-premium-checkpoint-2026-12-02` is unchanged. All work stays on `design/v5-premium-experience`.

No backend/API/database/authentication/billing/workflow execution changes, new frontend, V4 dependency, main merge or production activation. The public Home remains the only redesigned presentation. Natural virtual-character animation and the mobile performance gate must be resolved; no other pages are authorized for extension.
