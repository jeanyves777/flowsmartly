# New-build visual direction — owner rule

The owner's December 2, 2026 directive establishes this as a UI rule for the entire new-build direction. It is not a one-off dashboard treatment. Apply this vocabulary to new navigation, buttons, selectors, assistants, capability showcases, pricing, demonstrations and page composition as each surface is approved for implementation.

## Materials have jobs

- **Matte:** information-dense cards, pricing, navigation items and working controls. Calm grounds, fine borders, readable text; no default reflection or gradient.
- **Smoked glass:** layered navigation, dropdowns, mobile menus and floating composer. Controlled translucency and limited blur, with enough tint for readability.
- **Subtle clear glass:** selected artwork overlays. Let the illustration supply depth; keep text opaque.
- **Selective gloss:** an intentional focal object, highlighted FlowAgent destination or final conversion scene. Gloss is an accent, never the default card recipe.
- **Metal:** fine edge details, dimensional chart rims and champagne accents. No broad chrome fill behind body copy.
- **Ambient lighting:** soft, local and low-opacity. Avoid repeating the same blue-violet wash on every panel.

Different materials must complement one another. Do not reinstate a universal glossy gradient, reflection, shadow or blur across all components.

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
