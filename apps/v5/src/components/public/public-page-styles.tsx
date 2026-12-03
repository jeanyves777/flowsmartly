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
 ${scope} [data-material="satin"][aria-selected="true"] { border-color:${hexToRgba(p.blue, 0.5)} !important; background:linear-gradient(125deg,${hexToRgba(p.blue, 0.2)},${hexToRgba(p.violet, 0.13)}) !important; }
 ${scope} main { font-family:${FONT_SANS}; }
 ${scope} [data-public-section="intro"] { position:relative; padding-top:20px; background:radial-gradient(ellipse at 95% 10%,${hexToRgba(p.violet, 0.07)},transparent 65%); }
 ${scope} [data-public-section="intro"] [aria-level="1"] { font-family:${FONT_SANS} !important; font-size:clamp(38px,4.8vw,${editorial ? "64" : "76"}px) !important; line-height:1.1 !important; letter-spacing:-.045em; max-width:100%; white-space:normal !important; -webkit-line-clamp:unset !important; max-height:none !important; }
 ${scope} [data-public-section] [aria-level="2"] { font-size:clamp(29px,3.3vw,${editorial ? "36" : "48"}px) !important; line-height:1.16 !important; letter-spacing:-.035em; white-space:normal; }
 ${scope} [data-public-surface] { border:1px solid ${p.materials.edge} !important; border-radius:22px !important; background:linear-gradient(135deg,${hexToRgba(p.signals.lavender, 0.045)},transparent 55%),${p.materials.matte} !important; box-shadow:0 10px 28px ${p.shadow}; }
 ${scope} [data-public-band] { border-color:${hexToRgba(t.text, 0.06)} !important; background-image:radial-gradient(ellipse at 90% 30%,${hexToRgba(p.signals.lavender, 0.04)},transparent 75%); }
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
 @media(max-width:639px){ ${scope} [data-public-section="intro"] { padding-top:12px; } ${scope} [data-public-section] [aria-level="1"] { font-size:38px !important; line-height:1.12 !important; } ${scope} [data-public-section] [aria-level="2"] { font-size:${editorial ? "28" : "30"}px !important; } ${scope} [data-public-surface] { border-radius:18px !important; } }
 `,
  );
}
