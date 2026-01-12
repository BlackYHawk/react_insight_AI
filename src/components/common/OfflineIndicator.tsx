import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

interface OfflineIndicatorProps {
  style?: any;
  position?: 'top' | 'bottom';
}

export default function OfflineIndicator({ style, position = 'top' }: OfflineIndicatorProps) {
  const [isOnline, setIsOnline] = useState(true);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error'>('idle');
  const [translateY] = useState(new Animated.Value(-50));

  useEffect(() => {
    // Subscribe to network status updates
    const unsubscribe = NetInfo.addEventListener((state) => {
      const wasOffline = !isOnline;
      const isNowOnline = state.isConnected ?? false;

      setIsOnline(isNowOnline);

      if (wasOffline && isNowOnline) {
        // Came back online - show success indicator
        setSyncStatus('idle');
        triggerAnimation();
      } else if (!isNowOnline) {
        // Gone offline
        triggerAnimation();
      }
    });

    // Check initial connection state
    NetInfo.fetch().then((state) => {
      setIsOnline(state.isConnected ?? false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const triggerAnimation = () => {
    Animated.spring(translateY, {
      toValue: 0,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Auto-hide after 3 seconds if online
    if (isOnline) {
      setTimeout(() => {
        Animated.spring(translateY, {
          toValue: -50,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }).start();
      }, 3000);
    }
  };

  const getIndicatorColor = () => {
    if (!isOnline) return '#FF9500'; // Orange for offline
    if (syncStatus === 'syncing') return '#007AFF'; // Blue for syncing
    if (syncStatus === 'error') return '#FF3B30'; // Red for error
    return '#34C759'; // Green for online/synced
  };

  const getIndicatorText = () => {
    if (!isOnline) return 'You are offline. Changes will sync when connection is restored.';
    if (syncStatus === 'syncing') return 'Syncing data...';
    if (syncStatus === 'error') return 'Sync failed. Will retry automatically.';
    return 'All changes saved';
  };

  // Don't render anything if online and idle
  if (isOnline && syncStatus === 'idle') {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateY }] },
        position === 'top' ? styles.topPosition : styles.bottomPosition,
        { backgroundColor: getIndicatorColor() },
        style,
      ]}
    >
      <Text style={styles.text}>{getIndicatorText()}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FF9500',
    zIndex: 9999,
  },
  topPosition: {
    top: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  bottomPosition: {
    bottom: 0,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

/**
 * Hook to manage sync status
 */
export function useSyncStatus() {
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error'>('idle');

  const setSyncing = () => setSyncStatus('syncing');
  const setSynced = () => setSyncStatus('idle');
  const setError = () => setSyncStatus('error');

  return {
    syncStatus,
    setSyncing,
    setSynced,
    setError,
  };
}
