# New-build visual direction — owner rule

The owner's December 2, 2026 directive establishes this as a UI rule for the entire new-build direction. It is not a one-off dashboard treatment. Apply this vocabulary to new navigation, buttons, selectors, assistants, capability showcases, pricing, demonstrations and page composition as each surface is approved for implementation.

## Materials have jobs

- **Matte:** information-dense cards and pricing. Calm grounds, fine borders, readable text; no default reflection or gradient.
- **Smoked glass:** layered navigation, dropdowns, mobile menus and floating composer. Controlled translucency and limited blur, with enough tint for readability.
- **Subtle clear glass:** selected artwork overlays. Let the illustration supply depth; keep text opaque.
- **Selective gloss:** an intentional focal object, highlighted FlowAgent destination or final conversion scene. Gloss is an accent, never the default card recipe.
- **Metal:** fine edge details, dimensional chart rims and champagne accents. No broad chrome fill behind body copy.
- **Ambient lighting:** soft, local and low-opacity. Avoid repeating the same blue-violet wash on every panel.

Different materials must complement one another. Do not reinstate a universal glossy gradient, reflection, shadow or blur across all components.

Control surfaces follow the owner’s later, more specific [satin-glass material rule](BUTTON-MATERIAL.md). Unselected navigation is quiet; selected items and actions receive the stronger dimensional treatment. This refines the earlier matte-control wording without removing color or depth.

## Color has meaning

Official blue `#0A63D6`, violet `#6C2CFF`, amber `#FCA620`, navy `#071449`, light canvas `#F7F9FD` and white retain their brand roles. Primary actions remain blue/violet. Supporting colors are display accents, not a replacement brand.

The existing `premiumTokens()` adapter in `src/theme/tokens.ts` defines one shared signal family: turquoise, emerald, amber, lavender, electric blue, coral and champagne. `signals` provides bright visualization fills; `signalInk` provides theme-appropriate readable labels. `materials` defines matte, raised, smoked and glass surfaces. `studioSurfaces` gives creative demonstrations distinct supporting stages.

Use color purposefully for chart series, capability groups, channel indicators and business signals. Reinforce meaning with labels, icons or patterns. Do not rely on color alone, and do not invent new color constants independently in page components.

## Composition and motion

Keep expressive public typography, original artwork and generous section rhythm. Product demonstrations may be compact and information-dense: purposeful toolbars, a realistic workspace hierarchy, varied chart shapes, flowing connections, connected platforms, approval activity and FlowAgent insights. Avoid oversized empty cards and repetitive grids of interchangeable feature tiles.

Charts and demonstrations are real frontend elements. Tooltips work with pointer, keyboard focus and touch. Motion explains connections and state changes, respects reduced-motion and pause controls, and never obscures a label or implies live workflow execution.

## Application and approval scope

The current application of this rule is **public Home only**, behind the existing reversible presentation switch on `design/v5-premium-experience`. The rule should govern subsequent approved redesign work, but it does not authorize redesigning other public pages, authenticated workspaces, or production activation. Existing architecture, APIs, auth, pricing, billing, credit and workflow authorities remain unchanged.

Review light and dark, desktop/tablet/mobile, keyboard navigation, contrast, reduced motion and performance for each approved extension. Public demos must disclose fictional sample data and execute no real workflows or credit-consuming requests.

## Approved orbital dashboard reference

The owner has selected the generated FlowSmartly orbital dashboard concept as the primary reference for the Home dashboard demonstration. Preserve its composition and dimensional color: amber/turquoise/violet KPI treatments, translucent flowing ribbons, saturated satin cylindrical bars, large dimensional doughnut/radial charts, orbital sidebar artwork, atmospheric wave filaments and an artwork-led FlowAgent action banner.

Reduce specular reflections by approximately 25–30% from the concept, particularly on KPI surfaces and buttons; reduce border brightness modestly. Do not interpret matte as flat, desaturated or dimensionless. Keep expressive typography and a compact balanced composition. Use the official existing FlowSmartly logo, not an image-generated replacement. Charts, controls, text and navigation must remain real frontend components, with generated art confined to decorative assets. Use the existing motion authority for restrained entrances, flowing highlights and orbital movement; reduced motion and pause controls still take precedence.

This reference decision does not approve production activation or authorize redesigning any other page.

## Contemporary refinement and preserved checkpoint

The owner preserved the direction at `e492504e` with remote annotated tag `design/v5-premium-checkpoint-2026-12-02`. Keep developing the existing composition. A safe reference checkout is `git switch -c review/premium-checkpoint design/v5-premium-checkpoint-2026-12-02`; this does not rewrite the redesign branch.

The latest control refinement supersedes earlier bevel/lower-lip wording: use one fine border, subtle inner light, soft gradients and controlled elevation. No double outlines or dark inset channels. Quiet navigation remains flat in elevation; selected states and important actions carry dimensional emphasis. Mobile FlowAgent remains 82px high with a 14px radius. Group authentication actions close to navigation. Preserve rich color, dimensional charts and original artwork without retro metallic UI framing.

## Product storytelling rule

A major Home section needs a composed product scene: a main screen or device, realistic original media, supporting UI layers, concise state labels and controlled ambient motion. One isolated orb, shopping sculpture or abstract block is insufficient. Each scene should have a distinct product identity while inheriting the established materials, typography and controls. Use the existing media registry, theme and motion authority; keep prompts editable, text and controls real, all sample outcomes local, and all motion subject to reduced-motion and the existing pause preference. Do not portray local preview changes as live generation, publishing, scheduling or calls.

## Original moving product scenes — owner creative rule

The owner's latest reference establishes a full, dimensional product object and believable human movement as the quality bar. A phone is a complete device with a visible human caller; supporting UI stays secondary. Major Home showcases combine original generated media with real editable prompts, text, controls, cards and charts. Meaningful movement inside the footage is required; translating a static illustration is not a substitute.

Produce original OpenAI GPT Image artwork, animate suitable references through authorized Runway image-to-video, optimize during development, then integrate through the existing media and motion authorities. Use purposeful atmospheric light and the established material/color balance. Avoid unnecessary full-screen video backgrounds and repetitive glow. Keep responsive still fallbacks, viewport pause, reduced-motion and data-saving behavior. No provider credentials, runtime creative APIs or visitor credit charges.

This is the direction for future approved work; implementation remains Home only until explicit owner approval. The remote checkpoint `design/v5-premium-checkpoint-2026-12-02` is retained for recovery.

## Owner header/footer reference and hero exception — December 3

The supplied capsule-header / cinematic mega-menu / atmospheric-footer mockup is the direct composition reference for the Home chrome. Preserve the current authoritative link hierarchy and all legal/social destinations; do not invent unsupported search, enterprise, language or subscription behavior. Use the existing contact updates handoff where no direct subscription authority exists. Keep compact mobile navigation, readable proportions and native interactive text/controls. New character animation is not complete until the virtual character moves naturally; a floating still is not a substitute.

The main Home hero is an explicit exception to the generated-video approach: retain its original responsive orbital artwork and refine frontend motion only. Do not mount or download a hero video. Other approved capability scenes may retain generated films. Home-only approval isolation remains mandatory.

## December 3 scope approval

The owner approved the current design as the reusable public UI baseline and authorized the remaining public pages. See [LOCKED-UI.md](LOCKED-UI.md) and [PUBLIC-ROLLOUT.md](PUBLIC-ROLLOUT.md). This does not authorize authenticated workspace redesign or production activation.
