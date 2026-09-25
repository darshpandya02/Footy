import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import './src/utils/webAlert';

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="light" backgroundColor="#2E7D32" />
      <AppNavigator />
    </AuthProvider>
  );
}