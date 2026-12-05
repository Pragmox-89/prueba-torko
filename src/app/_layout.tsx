/** Root layout — fuentes, notificaciones, bienvenida y límite de la prueba */

import React, { useState } from 'react';
import { Stack } from 'expo-router';
import { View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../context/AppContext';
import { SafeArea } from '../components/UI';
import { ToastHost } from '../components/Toast';
import { TrialExpiredScreen } from '../components/TrialExpiredScreen';
import { WelcomeModal } from '../components/WelcomeModal';
import { FontGate } from '../theme/fonts';
import { useNotificationNavigation } from '../hooks/useNotificationNavigation';
import { useTrialTimer } from '../hooks/useTrialTimer';
import { Colors, Spacing } from '../theme/colors';

export default function RootLayout() {
  useNotificationNavigation();
  const { hydrated, expired, remainingMs } = useTrialTimer();
  // El anuncio de bienvenida se muestra en cada apertura mientras la prueba vive.
  const [welcomeOpen, setWelcomeOpen] = useState(true);

  return (
    <SafeAreaProvider>
      <AppProvider>
        <FontGate>
          <SafeArea style={{ flex: 1, backgroundColor: Colors.bg }}>
            {expired ? (
              <TrialExpiredScreen />
            ) : !hydrated ? (
              // Gate: hasta restaurar el estado de la prueba no se muestra la app real.
              null
            ) : (
              <>
                <StatusBar style="light" />
                <View style={{
                  backgroundColor: Colors.warn,
                  paddingVertical: 4,
                  paddingHorizontal: Spacing.md,
                  alignItems: 'center',
                }}>
                  <Text style={{ color: Colors.bg, fontWeight: '800', fontSize: 12, letterSpacing: 0.5 }}>
                    ⚠ MODO PRUEBA — App de demostración para talleres
                  </Text>
                </View>
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: Colors.bg },
                    animation: 'fade',
                  }}
                >
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="vehiculo" />
                  <Stack.Screen name="tarea" />
                  <Stack.Screen name="repuesto" />
                  <Stack.Screen name="ajustes" />
                </Stack>
                <ToastHost />
                {welcomeOpen && (
                  <WelcomeModal
                    remainingMs={remainingMs}
                    onDismiss={() => setWelcomeOpen(false)}
                  />
                )}
              </>
            )}
          </SafeArea>
        </FontGate>
      </AppProvider>
    </SafeAreaProvider>
  );
}
