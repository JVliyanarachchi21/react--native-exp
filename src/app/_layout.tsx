import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useQueueStore } from '@/store/useQueueStore';
import { useLangStore } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import { View, StyleSheet, Platform, Dimensions } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { rehydrate, isLoading } = useAuthStore();
  const { rehydrateQueue } = useQueueStore();
  const { rehydrateLang } = useLangStore();
  const [currentPath, setCurrentPath] = useState('');

  useEffect(() => {
    Promise.all([rehydrate(), rehydrateQueue(), rehydrateLang()]).then(() => SplashScreen.hideAsync());
    
    if (Platform.OS === 'web') {
      const updatePath = () => setCurrentPath(window.location.pathname);
      updatePath();
      window.addEventListener('popstate', updatePath);
      // Periodically check path for route changes inside SPA router
      const interval = setInterval(updatePath, 500);
      return () => {
        window.removeEventListener('popstate', updatePath);
        clearInterval(interval);
      };
    }
  }, []);

  if (isLoading) return null;

  const isWeb = Platform.OS === 'web';
  // Exclude widescreen elements like Lobby Board and Kiosk from phone frame layout
  const isWidescreenScreen = isWeb && (currentPath.includes('/queue/board') || currentPath.includes('/kiosk'));

  const renderStack = () => (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="clinic/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="booking/symptoms" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="booking/select" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="booking/summary" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="booking/token" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="queue/board" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="queue/missed" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="notification/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="notification/preferences" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="staff/login" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="staff/dashboard" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="staff/queue-list" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="staff/call-next" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="staff/audio-callout" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="sos" options={{ animation: 'slide_from_bottom', presentation: 'fullScreenModal' }} />
    </Stack>
  );

  if (isWeb && !isWidescreenScreen) {
    return (
      <View style={styles.webWrapper}>
        <View style={styles.phoneFrame}>
          <StatusBar style="dark" />
          {renderStack()}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mobileWrapper}>
      <StatusBar style="dark" />
      {renderStack()}
    </View>
  );
}

const styles = StyleSheet.create({
  webWrapper: {
    flex: 1,
    backgroundColor: '#0F172A', // Slate 900 premium dark backdrop
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileWrapper: {
    flex: 1,
  },
  phoneFrame: {
    width: 412,
    height: 840,
    borderRadius: 40,
    borderWidth: 10,
    borderColor: '#1E293B', // Slate 800 dark border bezel
    backgroundColor: '#F4F7FC',
    overflow: 'hidden',
    // Premium float shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.45,
    shadowRadius: 36,
  }
});
