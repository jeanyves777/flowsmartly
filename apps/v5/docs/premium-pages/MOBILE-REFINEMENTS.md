# Owner feedback: mobile content composition

Corrected the Studio format rows: their mobile copy used a zero flex basis in a vertical parent, collapsing the text container. Icons and indices now share a compact header; copy takes its natural height. The same presentation helper fixes the other Platform fact collections.

Domains reference prices now use tinted material cards with distinct first-year and renewal columns at narrow widths. Existing prices and the illustrative disclaimer are unchanged. Removed unnecessary domain artwork overlap and stacked workflow expansion.

The deeper audit also found inherited row flex sizing inside the new Resources and Templates desktop hero wrappers, plus a forced height in Guides. All three now size intrinsically. Premium Product capability descriptions now remain fully readable; classic previews retain their existing clamp.

Verification: 168 route/width content-geometry cases exposed the additional defects. Final 24-case retest (Studio,Domains,Resources,Templates,Guides,Product at320/390/430/1536) has zero collapsed containers or visible sibling text collisions. Positive control against the previous Studio render reproduced12 collapsed containers and12 collisions. Sixteen targeted before/after/theme screenshots,18 refreshed editorial screenshots and updated scrolling recordings are supplied in the private review gallery. Targeted Axe scans have zero violations; TypeScript and existing export/discovery guards pass. Physical iOS device testing is not claimed.

Reusable geometry check: `scripts/qa-public-content-geometry.mjs`. It uses an optional external Playwright QA runtime via `PLAYWRIGHT_PACKAGE_JSON`, `CHROMIUM_PATH`, `QA_PORT`, `QA_ROUTES`, `QA_WIDTHS` and `QA_OUTPUT`; no production dependency was added. The command exits nonzero on a detected collapse or collision.

Presentation changes only; no backend/API/database/billing/auth/workflow changes. Dedicated redesign branch retained, production unchanged.
