import { createElement } from "react";
import { Platform } from "react-native";
import { useTokens } from "@/theme/v5-theme-provider";
import { hexToRgba, premiumTokens } from "@/theme/tokens";
import { FONT_SANS } from "./ui";
/** Editorial and product-page extensions of the locked Home design authority. */
export function PublicPageStyles({
  editorial,
  scope = '[data-page-kind="detail"]',
}: {
  editorial: boolean;
  scope?: string;
}) {
  const t = useTokens();
  const p = premiumTokens(t);
  if (Platform.OS !== "web") return null;
  return createElement(
    "style",
    { "data-public-design-system": true },
    `
 ${scope} [data-material="satin"] { min-height:44px; }
 ${scope} main { font-family:${FONT_SANS}; }
 ${scope} [data-public-section] :is(input,textarea,select) { border-radius:12px; border-color:${hexToRgba(t.brand, 0.22)}; transition:box-shadow .2s,border-color .2s; }
 ${scope} [data-public-section] :is(input,textarea,select):focus-visible { outline:2px solid ${p.accent}; outline-offset:3px; }
 ${scope} [data-public-section] pre { max-width:100%; overflow-x:auto; }
 ${scope} [data-public-section] :is(table,[role="table"]) { max-width:100%; }
 ${scope} [data-public-section] a { text-underline-offset:4px; }
 ${scope} [data-public-section] [role="heading"] { overflow-wrap:normal; }
 ${scope} [data-public-legacy-workspace] > div { width:100% !important; flex-basis:auto !important; max-width:none !important; }
 ${scope} [data-testid="public-call-workspace"] > div { width:100% !important; flex-basis:auto !important; }
 ${scope} [data-testid="public-route-showcase"] { border-block:1px solid ${p.line}; background:radial-gradient(ellipse at 0% 80%,${hexToRgba(p.blue, 0.055)},transparent 60%),radial-gradient(ellipse at 100% 0%,${hexToRgba(p.violet, 0.055)},transparent 60%); }
 ${scope} [data-testid="public-route-showcase"] [data-testid="story-phone"] { width:100%; max-width:600px; }
 `,
  );
}
