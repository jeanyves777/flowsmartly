import { Children, Fragment, type ReactNode, useState } from "react";
import { View } from "react-native";
import { usePathname } from "expo-router";
import { PublicMaterialProvider } from "./ui";
import {
  PremiumMotionStyles,
  PublicMotionProvider,
  usePublicMotionPreference,
} from "./motion";
import { FlowAgentComposer } from "./flowagent-composer";
import { PublicPageScene } from "./public-page-scenes";
import { PublicPageStyles } from "./public-page-styles";

/** Approved public design system; no authentication, billing or execution authority. */
export function PublicPageExperience({
  children,
}: {
  children: (controls: {
    ask: () => void;
    overlay: ReactNode;
    sections: (content: ReactNode) => ReactNode;
  }) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = usePublicMotionPreference();
  const currentPath = usePathname();
  const [pathname] = useState(currentPath);
  const editorial =
    pathname.startsWith("/legal/") ||
    pathname.includes("/blog/") ||
    pathname === "/news/article" ||
    pathname.startsWith("/resources/api-docs");
  const sections = (content: ReactNode) =>
    Children.map(content, (child, index) => (
      <Fragment key={index}>
        <View
          {...{ dataSet: { publicSection: index === 0 ? "intro" : "body" } }}
          style={{ minWidth: 0 }}
        >
          {child}
        </View>
        {index === 0 && !editorial ? (
          <PublicPageScene pathname={pathname} />
        ) : null}
      </Fragment>
    ));
  return (
    <PublicMaterialProvider>
      <PublicMotionProvider paused={paused}>
        <PremiumMotionStyles
          paused={paused}
          scope={`[data-premium-public="true"][data-public-route="${encodeURIComponent(pathname)}"]`}
        />
        <PublicPageStyles
          editorial={editorial}
          scope={`[data-page-kind="detail"][data-public-route="${encodeURIComponent(pathname)}"]`}
        />
        {children({
          ask: () => setOpen(true),
          overlay: (
            <FlowAgentComposer
              open={open}
              onOpenChange={setOpen}
              motionPaused={paused}
              onToggleMotion={() => setPaused((p) => !p)}
            />
          ),
          sections,
        })}
      </PublicMotionProvider>
    </PublicMaterialProvider>
  );
}
