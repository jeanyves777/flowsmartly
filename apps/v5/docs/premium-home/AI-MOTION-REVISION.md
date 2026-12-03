# Original AI motion and full phone experience — Home review

[Open the isolated owner preview](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/).

This revision continues the existing premium direction on `design/v5-premium-experience`. It replaces static primary media with ten original generated films while retaining real interface composition, controls and sample data. The previous implementation is recoverable at `5caec151629e0e6ff37a01dbe52a5ebf717cbb5a`; the remote annotated checkpoint `design/v5-premium-checkpoint-2026-12-02` is unchanged. Nothing is merged into main or activated in production.

## Creative production and implementation

OpenAI GPT Image supplied the original visual references. Runway image-to-video produced nine coordinated object, creative, campaign and workspace studies. Runway also generated an original fictional human caller who dials, raises a phone and speaks naturally. A new OpenAI-generated satin-metal microphone supplies Voice Studio's reference and responsive fallback artwork. No stock footage is shipped. Generation occurred during development; visitors never call a creative provider or spend credits.

| Home showcase | Implemented moving scene and real interface |
| --- | --- |
| Hero / FlowAgent | Original orbital artwork with changing dimensional illumination; sample campaign/review layers remain native text and components. |
| Image Studio | Moving glass petals, droplets and lighting beneath the editing workspace and sample output controls. |
| Video Studio | Cinematic vehicle/environment/reflection movement with real preview/replay controls. |
| Film Studio | An explorer turns toward an animated portal; storyboard, controls and review details remain frontend elements. |
| Voice Studio | Original microphone with flowing sonic ribbons, plus real narration text, waveform and sample output controls. |
| Social / campaign | Product, leaves and reflections move within the real social/email campaign preview; channels, prompt and sample schedule remain interactive. |
| Phone Agent | A full dimensional handset is the main object. Original moving human footage fills its screen; native call status, waveform, mute, working sample keypad, delete, call/end/replay and summary remain real controls. The phone floats subtly and settles while its controls are focused or hovered. No generic outer workspace card. |
| Automation / coordination | Moving central intelligence and connected objects support real task cards, editable prompt and animated workflow paths. |
| Website / commerce | Original product/founder films appear inside layered browser previews. Editable prompt and Layout → Content → Review animation demonstrate a sample presentation, not site generation. |
| Business OS dashboard | The original sidebar sculpture now has genuine orbital motion. Existing interactive charts, flowing ribbons, gauges, platform statuses, toolbar and banner remain intact. |

The same fictional product/founder deliberately carries through campaigns and commerce. Decorative footage does not contain flattened page text, charts or controls. Supporting motion uses the existing frontend motion authority; no animation library, new application or production service was introduced.

## Playback and delivery

One shared `IllustrativeFilm` authority resolves optimized local assets through the existing registry. Silent fast-start H.264 MP4s use 24 fps and scene-appropriate 360–768px delivery dimensions. All ten clips total about 5.9 MiB **on disk**, not as an initial page download. Hero footage is deferred; other clips load when eligible and visible. Responsive AVIF/WebP artwork remains available before JavaScript and as the fallback.

Playback pauses outside the viewport, in hidden tabs and through existing global/local pause controls. Reduced-motion and data-saving visitors receive still artwork without downloading videos; sample stages remain manually controllable. Autoplay restrictions expose a real play control. Object studies use gentle matched forward/reverse cycles; cinematic and human single takes expose replay rather than pretending to be seamless loops. The phone runs a short simulated call with explicit demonstration labels. Ambient frontend scene motion also stops offscreen.

[Media provenance, sizes, dimensions, durations and SHA-256](AI-CREATIVE-MEDIA.json). No credentials or signed provider URLs are committed.

## Full-resolution previews

These full-page captures show reduced-motion **fallback artwork**. The live-frame close-ups and recordings below show the actual generated motion.

| Viewport | Dark | Light |
| --- | --- | --- |
| Desktop 1536 | [Full page](ai-motion-revision/full/1536-dark-full.png) | [Full page](ai-motion-revision/full/1536-light-full.png) |
| Tablet 768 | [Full page](ai-motion-revision/full/768-dark-full.png) | [Full page](ai-motion-revision/full/768-light-full.png) |
| Mobile 390 | [Full page](ai-motion-revision/full/390-dark-full.png) | [Full page](ai-motion-revision/full/390-light-full.png) |

| Actual playing frame | Desktop | Mobile |
| --- | --- | --- |
| Hero | [Open](ai-motion-revision/live/1536-dark-premium-hero-stage.png) | [Open](ai-motion-revision/live/390-dark-premium-hero-stage.png) |
| Image Studio | [Open](ai-motion-revision/live/1536-dark-story-studio-image.png) | [Open](ai-motion-revision/live/390-dark-story-studio-image.png) |
| Video Studio | [Open](ai-motion-revision/live/1536-dark-story-studio-video.png) | [Open](ai-motion-revision/live/390-dark-story-studio-video.png) |
| Film Studio | [Open](ai-motion-revision/live/1536-dark-story-studio-film.png) | [Open](ai-motion-revision/live/390-dark-story-studio-film.png) |
| Voice Studio | [Open](ai-motion-revision/live/1536-dark-story-studio-voice.png) | [Open](ai-motion-revision/live/390-dark-story-studio-voice.png) |
| Campaign | [Open](ai-motion-revision/live/1536-dark-story-campaign.png) | [Open](ai-motion-revision/live/390-dark-story-campaign.png) |
| Phone Agent | [Open](ai-motion-revision/live/1536-dark-story-phone.png) | [Open](ai-motion-revision/live/390-dark-story-phone.png) |
| Coordination | [Open](ai-motion-revision/live/1536-dark-story-orchestration.png) | [Open](ai-motion-revision/live/390-dark-story-orchestration.png) |
| Storefront | [Open](ai-motion-revision/live/1536-dark-premium-commerce-scene.png) | [Open](ai-motion-revision/live/390-dark-premium-commerce-scene.png) |
| Website | [Open](ai-motion-revision/live/1536-dark-website.png) | [Open](ai-motion-revision/live/390-dark-website.png) |

All live-frame scenes are also captured in light mode. [Desktop sculpture frame](ai-motion-revision/live/1536-dark-sidebar.png). Phone close-ups include the [mobile keypad](ai-motion-revision/phone/390-dark-keypad.png) and [full desktop section](ai-motion-revision/phone/1536-dark-section.png). Scene close-ups hide sticky navigation/composer for clarity; full-page images and recordings preserve the page composition.

[Desktop animation walkthrough — 55.72s](ai-motion-revision/recordings/1536-home-motion.mp4) · [Mobile animation walkthrough — 52.08s](ai-motion-revision/recordings/390-home-motion.mp4). These recordings show actual generated movement, section scrolling, creative scenes, phone dialing/talking and keypad controls, coordination and website preview stages. The previous [desktop](story-revision/full/1536-dark-full.png) and [mobile](story-revision/full/390-dark-full.png) full-page captures remain available for comparison.

## Verification

- TypeScript, targeted Home/media/scene/dashboard ESLint and production export pass. Existing SEO/web-quality guards pass; 55 public routes, canonical metadata, structured data and no-JavaScript hero content remain.
- Eight existing Home browser scenarios pass, including pricing facts, registration/sign-in destinations, assistant authentication handoff, carousel, workflow and no-JavaScript presentation. [Results](ai-motion-revision/verification/summary.json).
- Both desktop and mobile verify actual advancing video frames in every major scene, global/local behavior, offscreen pause, reduced-motion and data-saving fallbacks, local website preview stages and absence of runtime provider calls, mutating requests or browser errors. [Results](ai-motion-revision/verification-motion/media-controls.json). [Reproducible script](../../scripts/qa-home-motion.mjs).
- The full phone scene verifies lazy loading, real advancing footage, offscreen/global pause/resume, keypad/delete, Dialing → Connected → Call complete, and manual reduced-motion stages. [Results](ai-motion-revision/verification-phone/phone-controls.json). [Reproducible script](../../scripts/qa-home-phone.mjs).
- Six whole-page WCAG axe scans across 390/768/1536px and both themes, plus six focused expanded-keypad scans, report zero automated violations. A separate six-theme/viewport page scan and the existing four Home scans also pass. [Phone results](ai-motion-revision/phone/accessibility.json) · [Page results](ai-motion-revision/scenes/accessibility.json). Automated checks do not replace owner visual review or assistive-technology testing.
- Full-page captures report no horizontal overflow at 390/768/1536px in both themes.

Three sequential mobile Lighthouse runs compare the immutable pre-redesign baseline with this build under the same compressed static delivery. Median performance **54 → 51**, LCP **5.51s → 9.96s**, TBT **1243ms → 1057ms**, CLS **0.000514 → 0.000077**. Accessibility and SEO score 100 in all three candidate runs. [Raw mobile comparison](ai-motion-revision/performance/summary.json).

A separate desktop simulated comparison scores **96 → 90**, LCP **1.29s → 1.92s**, TBT **75.5ms → 101.5ms**. Desktop candidate accessibility/SEO score 100. This is one desktop run per version, not a statistical or field-CWV claim. [Desktop comparison](ai-motion-revision/performance/desktop-summary.json).

**The mobile LCP regression remains an open production gate.** The previous visual revision measured 9.98s; this build measures 9.96s, but neither meets the original baseline. These are lab results, not field Core Web Vitals. No production-readiness or performance approval is claimed.

Implementation source commit: `25d4594a`. [Evidence manifest](ai-motion-revision/manifest.json). Changes are limited to five existing Home/public presentation modules, the existing frontend asset structure, two reproducible browser QA scripts, media provenance and review documentation. No backend, API, database, authentication, billing or workflow execution changes; no V4 dependency, new frontend or production activation. Existing public navigation and authentication destinations are preserved. **Home only. Stop for owner review before extending the design to other pages.**
