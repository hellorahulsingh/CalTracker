import '../global.css';

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import 'react-native-reanimated';

import { AuthRedirect } from '@/components/auth-redirect';
import { RewardOverlay } from '@/components/reward-overlay';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { AppProvider, useAuthBootstrap } from '@/contexts/app-context';
import { AuthProvider } from '@/contexts/auth-context';
import { NutritionProvider } from '@/contexts/nutrition-context';
import { RewardProvider } from '@/contexts/reward-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

function SettingsHeaderBack() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';

  return (
    <Pressable onPress={() => router.back()} hitSlop={12} style={{ paddingHorizontal: 4 }}>
      <ThemedText style={{ color: Colors[colorScheme].tint, fontSize: 17 }}>Back</ThemedText>
    </Pressable>
  );
}

function BootstrapOverlay() {
  const colorScheme = useColorScheme() ?? 'light';

  return (
    <View style={styles.bootstrapOverlay} pointerEvents="auto">
      <ActivityIndicator size="large" color={Colors[colorScheme].tint} />
    </View>
  );
}

function RootNavigator() {
  const colorScheme = useColorScheme();
  const { isBootstrapping } = useAuthBootstrap();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View style={styles.root}>
        <AuthRedirect />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="auth" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="log-meal"
            options={{ presentation: 'modal', headerShown: false, gestureEnabled: true }}
          />
          <Stack.Screen
            name="review-meal"
            options={{ presentation: 'modal', headerShown: false }}
          />
          <Stack.Screen
            name="settings"
            options={{
              title: 'Settings',
              presentation: 'modal',
              headerShown: true,
              headerBackVisible: false,
              headerLeft: () => <SettingsHeaderBack />,
              headerTitleAlign: 'center',
            }}
          />
        </Stack>
        {isBootstrapping ? <BootstrapOverlay /> : null}
        <RewardOverlay />
      </View>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <NutritionProvider>
        <AppProvider>
          <RewardProvider>
            <RootNavigator />
          </RewardProvider>
        </AppProvider>
      </NutritionProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  bootstrapOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    zIndex: 100,
  },
});
