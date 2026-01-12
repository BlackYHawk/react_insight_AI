import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

interface WaveformViewProps {
  isRecording: boolean;
  audioLevel?: number;
  barCount?: number;
  barColor?: string;
  activeBarColor?: string;
  style?: any;
}

/**
 * Waveform visualization component for voice recording
 * Displays animated bars that respond to audio input
 */
export default function WaveformView({
  isRecording,
  audioLevel = 0,
  barCount = 40,
  barColor = '#007AFF',
  activeBarColor = '#FF3B30',
  style,
}: WaveformViewProps) {
  const animatedValues = useRef(
    Array.from({ length: barCount }, () => new Animated.Value(0.3))
  ).current;

  useEffect(() => {
    if (isRecording) {
      startAnimation();
    } else {
      stopAnimation();
    }

    return () => stopAnimation();
  }, [isRecording]);

  useEffect(() => {
    if (isRecording) {
      updateAudioLevels();
    }
  }, [audioLevel, isRecording]);

  const startAnimation = () => {
    const animations = animatedValues.map((animatedValue, index) => {
      const delay = index * 50;
      return Animated.sequence([
        Animated.delay(delay),
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.3,
          duration: 300,
          useNativeDriver: false,
        }),
      ]);
    });

    Animated.parallel(animations).start();
  };

  const stopAnimation = () => {
    animatedValues.forEach((animatedValue) => {
      animatedValue.stopAnimation();
      Animated.timing(animatedValue, {
        toValue: 0.3,
        duration: 200,
        useNativeDriver: false,
      }).start();
    });
  };

  const updateAudioLevels = () => {
    // Normalize audio level (0-1)
    const normalizedLevel = Math.min(Math.max(audioLevel, 0), 1);

    animatedValues.forEach((animatedValue, index) => {
      // Add some randomness to make it look more natural
      const randomFactor = 0.5 + Math.random() * 0.5;
      const targetValue = normalizedLevel * randomFactor;

      Animated.spring(animatedValue, {
        toValue: Math.max(targetValue, 0.3),
        tension: 150,
        friction: 3,
        useNativeDriver: false,
      }).start();
    });
  };

  return (
    <View style={[styles.container, style]}>
      {animatedValues.map((animatedValue, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bar,
            {
              height: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [8, 60],
              }),
              backgroundColor: isRecording ? activeBarColor : barColor,
              opacity: animatedValue,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 80,
    paddingHorizontal: 20,
  },
  bar: {
    width: 4,
    marginHorizontal: 2,
    borderRadius: 2,
  },
});
