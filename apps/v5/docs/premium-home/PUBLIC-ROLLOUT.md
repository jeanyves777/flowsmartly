# Public website review — December 3, 2026

The approved Home UI now extends across the existing public application. Rollback tag: `design/v5-approved-public-ui-2026-12-03` at `a0992422`. Work remains on `design/v5-premium-experience`; production and main are unchanged.

[Staging preview](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/) · [Screenshot gallery](public-rollout/gallery.html) · [Desktop overview](public-rollout/desktop-contact.jpg) · [Mobile overview](public-rollout/mobile-full-contact.jpg)

[Desktop animation tour](public-rollout/recordings/1536-public-tour.mp4) · [Mobile animation tour](public-rollout/recordings/390-public-tour.mp4)

The shared capsule header, cinematic menus, compact mobile navigation, atmospheric footer, satin controls, typography, themes and floating FlowAgent composer now apply to remaining public routes. Capability heroes reuse approved layered scenes and media. Original authored workspace controls remain below upgraded heroes. Editorial, legal and documentation pages retain reading-oriented layouts. The Home hero remains artwork and frontend motion, with no video.

## Verification

- 55 sitemap routes at 390px light and 1536px dark: metadata, primary heading, no horizontal overflow, runtime exceptions or mutating requests.
- WCAG A/AA scans: 110 route/viewport combinations and nine 768px grey previews, zero reported violations. Automated scans do not replace manual assistive-technology review.
- All 54 remaining pages preserve authoritative titles, descriptions, canonical URLs and primary headings. Sitemap destinations are unchanged.
- Eight existing Home browser contracts and motion/media checks pass.
- Campaign channels, studio selection, website preview, phone keypad/call states, keyboard tabs, pricing selection and persistent motion pause verified. SPA keyboard menu focus now targets the current header.
- Existing accessibility issues fixed in tabs, link names, illustrative controls and scrollable data tables.
- TypeScript and static export/SEO/startup guards pass. New rollout modules pass lint; pre-existing React Compiler diagnostics remain in older shared modules.

## Architecture and outstanding release gates

No backend, API, database, authentication, billing, credit, workflow execution or dependency changes. Prices and entitlements remain authoritative. Simulations execute no real business actions. Original navigation, registration and sign-in destinations remain intact. The existing classic presentation switch remains available; see [LOCKED-UI.md](LOCKED-UI.md).

The existing Runway workspace limit still blocks the planned menu character animation, so original static artwork remains. Existing newsroom requests can show the authored temporary-unavailability state in staging. Mobile lab performance remains a production release gate; see the performance evidence. This preview does not authorize production activation or authenticated workspace redesign.

## Evidence

[Route audit](public-rollout/route-audit.json) · [Grey audit](public-rollout/grey-a11y.json) · [SEO parity](public-rollout/seo-parity.json) · [Interactions](public-rollout/interactions.json) · [SSR, fallback and auth](public-rollout/fallback-auth.json) · [Performance](public-rollout/performance/summary.json)

## Routes

- [/](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/)
- [/company/about](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/company/about)
- [/company/careers](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/company/careers)
- [/company/contact](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/company/contact)
- [/company/customers](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/company/customers)
- [/company/partners](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/company/partners)
- [/company/press](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/company/press)
- [/company/security](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/company/security)
- [/company/status](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/company/status)
- [/education/ai-fluency](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/education/ai-fluency)
- [/legal/cookies](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/legal/cookies)
- [/legal/gdpr](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/legal/gdpr)
- [/legal/privacy](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/legal/privacy)
- [/legal/sms-terms](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/legal/sms-terms)
- [/legal/terms](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/legal/terms)
- [/news](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/news)
- [/news/ai-race](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/news/ai-race)
- [/news/banking](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/news/banking)
- [/news/briefing](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/news/briefing)
- [/news/business](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/news/business)
- [/news/science](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/news/science)
- [/news/technology](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/news/technology)
- [/platform/ads](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/platform/ads)
- [/platform/ai-studio](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/platform/ai-studio)
- [/platform/analytics](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/platform/analytics)
- [/platform/email-sms](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/platform/email-sms)
- [/platform/flowagent](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/platform/flowagent)
- [/platform/integrations](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/platform/integrations)
- [/platform/social](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/platform/social)
- [/pricing](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/pricing)
- [/product](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/product)
- [/resources](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources)
- [/resources/api-docs](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/api-docs)
- [/resources/blog](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/blog)
- [/resources/blog/rebuilt-not-redesigned](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/blog/rebuilt-not-redesigned)
- [/resources/blog/three-themes-and-unreadable-white](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/blog/three-themes-and-unreadable-white)
- [/resources/blog/we-deleted-our-own-numbers](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/blog/we-deleted-our-own-numbers)
- [/resources/blog/we-let-the-ai-crawlers-in](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/blog/we-let-the-ai-crawlers-in)
- [/resources/changelog](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/changelog)
- [/resources/guides](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/guides)
- [/resources/help-center](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/help-center)
- [/resources/templates](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/resources/templates)
- [/solutions](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions)
- [/solutions/call-agent](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/call-agent)
- [/solutions/custom-automation](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/custom-automation)
- [/solutions/domains](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/domains)
- [/solutions/flowlearner](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/flowlearner)
- [/solutions/flowlearner/learning-center](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/flowlearner/learning-center)
- [/solutions/flowlearner/live-room](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/flowlearner/live-room)
- [/solutions/flowlearner/training-analytics](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/flowlearner/training-analytics)
- [/solutions/flowlearner/training-studio](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/flowlearner/training-studio)
- [/solutions/flowshop](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/flowshop)
- [/solutions/listsmartly](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/listsmartly)
- [/solutions/video-studio](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/video-studio)
- [/solutions/website-builder](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/solutions/website-builder)

## Performance comparison

Same Chromium, machine, compressed static delivery and simulated mobile throttling; the original baseline is retained from the earlier measurement. Mobile before: median performance 54, LCP 5.51s. Mobile after: median performance 51, LCP 10.16s. This remains a production release blocker. The previously approved Home measured approximately 10.07s LCP; the public rollout has not resolved that existing regression.

Desktop before: performance 96, LCP 1.29s. Desktop after: performance 90, LCP 1.88s.

Screenshots preserve full browser resolution: lossless WebP for most images; PNG retained for captures taller than the WebP format limit. Videos are silent H.264 recordings of staging.

[Live screenshot gallery](https://3f3106f25abc819194795593fdcfb465--3000--preview.chatgpt.site/__review__/gallery.html) is served only by the development preview and is not included in application exports.
