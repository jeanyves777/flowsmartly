# Independent Phase 2 QA

Reviewed source independently and tested the rendered integrated export on localhost:3000. This is targeted independent QA, not proof that every one of the 66 registered routes was individually visually approved.

## Verified

- Public FlowAgent: desktop 1536×1000, mobile 390×844 and 320×568; resized to 380px height. Stationary header/footer, independently scrollable body, one visible composer, no overlapping launcher, close/Escape restores launcher. Real open → scroll → type → preview → close recording in video/.
- Light, grey and dark chat presentations; annual pricing $192 Personal and $1152 Business across all three themes.
- All five legal routes: mobile 320 and desktop 1536; zero runtime errors after the LegalContact style flatten fix. Mobile document index expands; Privacy #how-we-use updates hash and scrolls correctly. Three-theme anchor tests passed.
- Resources hub: settled layout fits 320, 390 and 768. Help Center/API decorative overflow was corrected.
- Final Live Room, Advertising and Privacy targeted Axe A/AA results are in final-targeted-report.json. Earlier About, Social, Pricing, Help Center and chat checks were clean after scroll-focus fixes.

## Defects found and corrected during review

- Legal mobile hydration crash from style array on mailto anchor.
- Resources decorative overflow and unshrinkable Academy layout.
- Home typography rule leaking oversized headings into legal routes.
- Missing platform capability explanations, credit labels and inconsistent phone pricing claims (source review routed to implementers).
- Scrollable platform rails not keyboard focusable; Live Room waveform ARIA role.

## Evidence limitations and visual concerns

- Viewport resizing approximates keyboard space; this does not validate physical iOS Safari keyboard behavior, browser chrome, or device performance. A physical iPhone check remains advisable.
- Initial measurements before fonts/hydration settled were inconsistent; final layout assessments wait for fonts and settled responsive state. Historical JSON files retain earlier defects for traceability; use final-targeted-report.json and legal-final-report.json for the final checks.
- Many company/platform routes share scene templates and previously generated Home assets. They are materially revised compositions, but page-specific cinematic storytelling and newly generated Runway sequences were not independently established for every route. Do not represent this targeted QA as owner visual acceptance of every page.
- Source/build validation cannot decide whether the visual richness meets the owner's mockup fidelity. Owner review remains required before production activation.

No implementation files changed by this reviewer.
