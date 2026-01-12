/**
 * Main App Component
 * React Native Time Management App with Voice and Text Input
 * Material Design 3 Blue Theme
 * Integrated with Bugly for crash monitoring
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import storageService from './src/services/StorageService';
import dataSeedService from './src/services/DataSeedService';
import buglyService from './src/services/BuglyService';
import { ThemeProvider } from './src/theme/ThemeContext';
import { Colors } from './src/theme';

function App() {
  useEffect(() => {
    // Initialize database, seed data, and Bugly on app start
    const initializeApp = async () => {
      try {
        console.log('Initializing app...');
        await storageService.initialize();
        console.log('Database initialized');

        // Seed database with demo data if needed
        console.log('Checking if data seeding is needed...');
        await dataSeedService.seedData();
        console.log('Data seeding completed');

        // Initialize Bugly crash monitoring
        // Note: Bugly is actually initialized in native code (MainApplication.kt/AppDelegate.swift)
        // This call sets additional JS-side configuration
        buglyService.init({
          appId: '9a06a7561e', // TODO: 替换为你的真实Bugly App ID
          versionName: '1.0.0',
          versionCode: '1',
          channel: 'production',
          debugMode: __DEV__,
        });

        console.log('App initialized successfully with Bugly monitoring');
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initializeApp();
  }, []);

  return (
    <Provider store={store}>
      <ThemeProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={Colors.background.default}
        />
        <AppNavigator />
      </ThemeProvider>
    </Provider>
  );
}

export default App;
