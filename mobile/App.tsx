import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MobileAppProvider } from './src/context/MobileAppContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <MobileAppProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </MobileAppProvider>
    </SafeAreaProvider>
  );
}
