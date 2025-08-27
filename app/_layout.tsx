import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ensureDemoData } from '../lib/demo';

export default function RootLayout() {
  useEffect(() => {
    ensureDemoData();
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerTitleAlign: 'center' }}>
        <Stack.Screen name="index" options={{ title: 'Inscription • Impact Hub' }} />
        <Stack.Screen name="admin/index" options={{ title: 'Admin • Connexion' }} />
        <Stack.Screen name="admin/dashboard" options={{ title: 'Admin • Tableau de bord' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
