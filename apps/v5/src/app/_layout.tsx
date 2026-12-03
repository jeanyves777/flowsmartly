import { useEffect } from 'react';
import { startPublicPerformance } from '@/lib/public-performance';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { V5LayoutProvider } from '@/theme/use-responsive';
import { V5ThemeProvider, useV5Theme } from '@/theme/v5-theme-provider';

function ThemedNavigator() {
  const { colors } = useV5Theme();
  return (
    <>
      <StatusBar style={colors.statusBar} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
    </>
  );
}

export default function RootLayout() {
  useEffect(startPublicPerformance, []);
  return (
    <SafeAreaProvider>
      <V5LayoutProvider>
        <V5ThemeProvider>
          <ThemedNavigator />
        </V5ThemeProvider>
      </V5LayoutProvider>
    </SafeAreaProvider>
  );
}
