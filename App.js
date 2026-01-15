import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { initDb } from './src/db';
import RootNavigator from './src/navigation/RootNavigator';
import { getSetting, setSetting } from './src/db/settings';

// Local notifications are device-only and work offline.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [ready, setReady] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    (async () => {
      await initDb();
      const name = await getSetting('username');
      setHasProfile(!!name);

      // Ensure defaults exist
      const points = await getSetting('points');
      if (points == null) await setSetting('points', '0');
      const streak = await getSetting('streakCount');
      if (streak == null) await setSetting('streakCount', '0');
      const first = await getSetting('firstCompletionAwarded');
      if (first == null) await setSetting('firstCompletionAwarded', '0');

      // Request notification permission (optional; still offline).
      try {
        const perm = await Notifications.getPermissionsAsync();
        if (perm.status !== 'granted') {
          await Notifications.requestPermissionsAsync();
        }
      } catch (_) {}

      setReady(true);
    })();
  }, []);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <RootNavigator
          hasProfile={hasProfile}
          onProfileCreated={() => setHasProfile(true)}
        />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
