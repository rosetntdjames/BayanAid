import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { useFonts } from 'expo-font';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/stores/useAuthStore';
import { useOperationStore } from '@/stores/useOperationStore';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_700Bold,
  });

  const { role, loading, restoreSession } = useAuthStore();
  const initializeDemoData = useOperationStore((s) => s.initializeDemoData);
  const segments = useSegments();
  const router = useRouter();

  const [isReady, setIsReady] = useState(false);
  const [skiaLoaded, setSkiaLoaded] = useState(Platform.OS !== 'web');

  useEffect(() => {
    const init = async () => {
      if (Platform.OS === 'web' && !skiaLoaded) {
        try {
          await LoadSkiaWeb();
        } catch (e) {
          console.error("Failed to load Skia Web:", e);
        }
        setSkiaLoaded(true);
      }
      await restoreSession();
      initializeDemoData();
      setIsReady(true);
    };
    init();
  }, [restoreSession, initializeDemoData]);

  useEffect(() => {
    if (!isReady || !fontsLoaded || !skiaLoaded || loading) return;

    const inAuthGroup = segments[0] === '(coordinator)' || segments[0] === '(captain)';

    if (!role && inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/');
    } else if (role && !inAuthGroup) {
      // Redirect to respective dashboard if authenticated
      if (role === 'coordinator') {
        router.replace('/(coordinator)/map');
      } else {
        router.replace('/(captain)/report');
      }
    }
  }, [isReady, fontsLoaded, role, loading, segments, router]);

  if (!fontsLoaded || !isReady || !skiaLoaded || loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.bg } }}>
        <Stack.Screen name="index" options={{ title: 'Login' }} />
        <Stack.Screen name="(coordinator)" options={{ title: 'Coordinator' }} />
        <Stack.Screen name="(captain)" options={{ title: 'Captain' }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
