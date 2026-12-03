# Layered product storytelling — Home review

[Open the isolated owner preview](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/).

This revision builds on the preserved premium direction. The remote annotated checkpoint `design/v5-premium-checkpoint-2026-12-02` remains unchanged, and [the previous revision](CONTEMPORARY-REVISION.md) is retained at `17b92349` for comparison and recovery. Work remains isolated on `design/v5-premium-experience`.

## Section audit and changes

| Home section | Product storytelling treatment |
| --- | --- |
| Hero | Retains the approved FlowAgent identity, typography and depth; actual sample campaign media and a creative/review/publish sequence now support the orbital artwork. |
| Creative Studio | Four existing swipeable showcases now contain real editing workspaces, multi-output strips, review surfaces and working output controls. Image, cinematic/film and narration scenes retain distinctive media and motion. |
| Social and campaigns | A realistic original campaign photograph inside a social/email preview, stacked campaign workspace, sample calendar selection, local editable prompt and connected-channel controls. Existing consent/opt-out and review disclosures remain. |
| Phone Agent | A dimensional device, original FlowAgent orb, conversation excerpt, animated waveform/indicator and connected summary/follow-up card. The existing start/pause/replay/manual reduced-motion stages remain functional. |
| FlowAgent and automation | Central intelligence artwork, connected task surfaces, selectable creative/campaign/approval stages, flowing paths and an editable demonstration prompt. The existing full five-stage workflow demo remains below. |
| Website, commerce, local presence and customers | Layered browser/template previews using original realistic media, real text/navigation-like preview content, local template controls and editable prompt. Existing selectors show distinct storefront, website, recorded-source listing and customer-context examples. |
| Business OS dashboard | Retains the latest dimensional charts, ribbon geometry, platform status and FlowAgent composition. This section already contains a layered interactive product scene. |
| Pricing | Preserves authoritative prices, billing selectors, plan comparisons and registration actions. It does not add fictional entitlements or decorative business outcomes. |
| Closing and footer | Retains the coordinated premium conversion presentation and all existing functional destinations. |

## Original media and live frontend layers

OpenAI GPT Image produced two new original assets: a premium bottle/cup campaign photograph and a fictional creative-business founder in a studio. The existing cinematic, glass and orbital artwork remains in use. Media is optimized as responsive 640/1280px AVIF/WebP through the existing registry, with lazy loading and explicit small sizes for thumbnails.

Screens, labels, browser frames, prompts, cards, waveforms, controls and connections are real frontend components. No whole section or interface is a flattened generated image. The realistic founder is fictional sample imagery, not a customer endorsement. All business content remains illustrative.

Prompts accept local text. Their action changes a sample composition; it does not call a generation service or claim to have executed the entered request. Schedule controls select a sample slot only. Phone previews place no call and emit no real synthesized audio. Nothing is published, provisioned, charged or sent to a customer account.

## Motion

The existing motion authority now provides in-view layered drift, prompt typing, studio scan/review movement, waveform motion, flowing connections, orbital movement and subtle hover elevation. Ambient motion starts when each scene enters view. Reduced motion and the existing global Pause visual motion control suppress it; editable prompt fields reveal the actual input/caret on focus. Creative preview pause controls remain local. Existing scroll reveals and carousel gestures are retained. No new animation dependency was added.

## Full-resolution previews

| Viewport | Dark | Light |
| --- | --- | --- |
| Desktop 1536 | [Full page](story-revision/full/1536-dark-full.png) | [Full page](story-revision/full/1536-light-full.png) |
| Tablet 768 | [Full page](story-revision/full/768-dark-full.png) | [Full page](story-revision/full/768-light-full.png) |
| Mobile 390 | [Full page](story-revision/full/390-dark-full.png) | [Full page](story-revision/full/390-light-full.png) |

| Product scene | Desktop | Mobile |
| --- | --- | --- |
| Creative workspace | [Open](story-revision/1536-dark-story-studio-image.png) | [Open](story-revision/390-dark-story-studio-image.png) |
| Campaign | [Open](story-revision/1536-dark-story-campaign.png) | [Open](story-revision/390-dark-story-campaign.png) |
| Phone Agent | [Open](story-revision/1536-dark-story-phone.png) | [Open](story-revision/390-dark-story-phone.png) |
| Orchestration | [Open](story-revision/1536-dark-story-orchestration.png) | [Open](story-revision/390-dark-story-orchestration.png) |
| Storefront | [Open](story-revision/1536-dark-premium-commerce-scene.png) | [Open](story-revision/390-dark-premium-commerce-scene.png) |
| Website | [Open](story-revision/1536-dark-website.png) | [Open](story-revision/390-dark-website.png) |

[Desktop animation recording](story-revision/desktop-interactions.mp4) · [Mobile animation recording](story-revision/mobile-interactions.mp4).

Scene close-ups hide the surrounding sticky navigation/composer only for an unobstructed view. Full-page screenshots and recordings retain the actual page composition. Dark/light scene captures at all three widths are included in the evidence folder.

## Verification and limits

- TypeScript and targeted new-scene/Home ESLint pass.
- Production export passes the existing SEO/web-quality guards, retaining 55 public routes, canonical/metadata/structured-data infrastructure and no-JavaScript hero content.
- The existing eight Home browser scenarios pass, including pricing facts, authentication handoff, carousel movement, sample workflow, no-JavaScript rendering and motion preferences.
- Six expanded WCAG axe scans across desktop/tablet/mobile and both themes report zero automated violations; the four existing Home axe scenarios also pass. Automated checks supplement manual visual/keyboard review.
- New scene tests pass at 390/1536px: campaign channels, local prompt entry/preview, sample schedule, creative outputs, phone stages, task selection, website variant, listing/customer views, reduced motion and global pause. No mutating network requests or runtime errors occur. [Results](story-revision/story-controls.json). [Reproducible test script](../../scripts/qa-home-stories.mjs) uses the existing Playwright harness with `--origin`, `--out` and optional `--executable`.
- Full-page captures report no horizontal overflow at 390/768/1536px.

Three sequential mobile Lighthouse runs compare the immutable baseline with this build under the same compressed static delivery. Median performance **54 → 52**, LCP **5.51s → 9.98s**, TBT **1243ms → 942ms**. [Raw comparison](story-revision/performance/summary.json). **The LCP regression remains an open production gate.** No performance-readiness approval is claimed.

Implementation source commit: `0f513030b90d24296ed69cdcb3866653de84abf2`. [Manifest](story-revision/manifest.json). Files changed: existing premium Home composition, a Home-only product-scene module, existing motion/media authorities, original artwork, review documentation and QA script. No new frontend application, dependency, backend, API, database, authentication, billing or workflow authority. Other public pages and authenticated workspaces are outside this revision. No main merge or production activation. Stop for owner Home review.
