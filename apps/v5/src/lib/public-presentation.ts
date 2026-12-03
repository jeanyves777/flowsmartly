import { useLocalSearchParams } from "expo-router";
import { useClientHydrated } from "@/components/public/motion";
/** The existing reversible review switch, shared by every public route. */
export function usePremiumPublicPresentation() {
  const { experience } = useLocalSearchParams<{ experience?: string }>();
  const hydrated = useClientHydrated();
  const defaultClassic =
    process.env.EXPO_PUBLIC_HOME_PRESENTATION === "classic";
  return hydrated
    ? !(
        experience === "classic" ||
        (experience !== "premium" && defaultClassic)
      )
    : !defaultClassic;
}
