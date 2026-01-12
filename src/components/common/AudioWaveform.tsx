import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';

interface AudioWaveformProps {
  isActive: boolean;
  barCount?: number;
  barWidth?: number;
  barSpacing?: number;
  minHeight?: number;
  maxHeight?: number;
  color?: string;
  style?: object;
}

/**
 * AudioWaveform - Animated wave bars for voice recording visualization
 */
export default function AudioWaveform({
  isActive,
  barCount = 5,
  barWidth = 4,
  barSpacing = 4,
  minHeight = 8,
  maxHeight = 40,
  color = '#007AFF',
  style,
}: AudioWaveformProps) {
  // Create animated values for each bar
  const animatedValues = useRef<Animated.Value[]>(
    Array.from({ length: barCount }, () => new Animated.Value(minHeight))
  ).current;

  // Store animation references for cleanup
  const animationsRef = useRef<Animated.CompositeAnimation[]>([]);

  useEffect(() => {
    if (isActive) {
      // Start animations for each bar with different delays and durations
      animationsRef.current = animatedValues.map((animValue, index) => {
        // Random duration for natural wave effect
        const duration = 300 + Math.random() * 400;
        // Staggered delay for wave effect
        const delay = index * 80;

        const animation = Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(animValue, {
              toValue: minHeight + Math.random() * (maxHeight - minHeight),
              duration: duration,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: false,
            }),
            Animated.timing(animValue, {
              toValue: minHeight + Math.random() * (maxHeight - minHeight) * 0.3,
              duration: duration * 0.8,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: false,
            }),
          ])
        );

        animation.start();
        return animation;
      });

      // Add random height variations
      const randomizeInterval = setInterval(() => {
        animatedValues.forEach((animValue, index) => {
          const newHeight = minHeight + Math.random() * (maxHeight - minHeight);
          Animated.timing(animValue, {
            toValue: newHeight,
            duration: 200 + Math.random() * 200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: false,
          }).start();
        });
      }, 150);

      return () => {
        clearInterval(randomizeInterval);
        // Stop all animations
        animationsRef.current.forEach(anim => anim.stop());
        // Reset to minimum height
        animatedValues.forEach(animValue => {
          Animated.timing(animValue, {
            toValue: minHeight,
            duration: 200,
            useNativeDriver: false,
          }).start();
        });
      };
    } else {
      // Reset all bars to minimum height when inactive
      animatedValues.forEach(animValue => {
        Animated.timing(animValue, {
          toValue: minHeight,
          duration: 300,
          easing: Easing.out(Easing.quad),
          useNativeDriver: false,
        }).start();
      });
    }
  }, [isActive, animatedValues, minHeight, maxHeight]);

  return (
    <View style={[styles.container, style]}>
      {animatedValues.map((animValue, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bar,
            {
              width: barWidth,
              height: animValue,
              backgroundColor: color,
              marginHorizontal: barSpacing / 2,
              borderRadius: barWidth / 2,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    backgroundColor: '#007AFF',
  },
});
