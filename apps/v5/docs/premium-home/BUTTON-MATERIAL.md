# Shared satin-glass control system

The owner identified the selected Overview item and Social/Email/Store controls in the supplied mockup as the direct material reference. This is the control rule for the entire new-build direction, with implementation currently restricted to Home.

## Authority and implementation

Extend the existing `src/components/public/ui.tsx` authority:

- `PublicMaterialProvider` opts Home into the satin system without adding a DOM wrapper. Other public pages and the classic Home retain their existing presentation.
- Existing `PrimaryButton` and `SecondaryButton` inherit the provider and retain their current link, analytics, disabled and loading behavior.
- `SatinControl` is the shared primitive for navigation, tabs, selectors, chips, workflow nodes, icon controls and FlowAgent controls. It forwards native Pressable props and refs.
- `satinControlData()` lets existing navigation links share the same material while preserving their existing routing/focus authority.
- The optical layers and motion live in the existing `PremiumMotionStyles` authority. Semantic colors come from the existing theme adapter.

The material is a layered construction: a translucent tinted body, a single refined perimeter, restrained inner lighting, smooth color transitions and small physical elevation. Do not add a second inset outline, heavy inner shadow or bevel lip. Hover shifts the lighting and raises the control slightly; pressing reduces elevation with a small tactile displacement. Keyboard focus remains explicit. Reduced motion suppresses animation and transitions; disabled/loading behavior remains centralized.

## Variants and geometry

| Variant | Use | Treatment |
| --- | --- | --- |
| primary | Main conversion action | Brand blue/violet, controlled satin highlight, pill geometry |
| secondary | Supporting action/selector | Smoked translucent body and restrained edge |
| navigation | Sidebar/menu/dropdown trigger | Quiet unselected material; stronger satin lighting for selected/open states |
| tab | Activity/billing choices | Compact control with clear selected state |
| chip | Small channel selectors | Channel identity, rounded capsule |
| node | Interactive workflow nodes | Color-tinted satin capsule, 44px height, readable content |
| agent | Focused FlowAgent action | Brand lighting and restrained warm accent |
| icon | Theme, close and similar actions | Compact circle or rounded square, appropriate hit target |

Supported color identities: electric blue, lavender, turquoise, emerald, amber, coral and champagne. Supported shapes: rounded, pill, circle and panel. Shapes must follow component purpose; a feature card must not accidentally inherit oversized pill geometry.

```tsx
<SatinControl tone="turquoise" variant="node" selected={selected} onPress={inspectFlow}>
  <Text>Social</Text>
</SatinControl>
```

Keep primary controls approximately 44–56px high, dense dashboard controls at least 36px, workflow nodes 44px, and the mobile FlowAgent feature card approximately 70–85px with a 12–16px radius. The current mobile feature card is 82px high with a 14px radius. Do not enlarge a control to fill otherwise unused space.

Information panels may remain matte or subtly smoked. Do not apply the full selected-button treatment indiscriminately to every navigation item or card. The provider and scoped styles are a presentation switch, not authorization to activate production or redesign other pages.
