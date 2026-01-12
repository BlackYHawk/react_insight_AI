import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../components/common/Button';
import { Colors, Typography, Spacing, Elevation } from '../theme';

interface OnboardingSlide {
  id: number;
  title: string;
  description: string;
  icon: string;
  iconBg: string;
}

const onboardingSlides: OnboardingSlide[] = [
  {
    id: 1,
    title: 'Welcome to Plan AI',
    description: 'Your intelligent companion for managing time and tasks with voice and text input.',
    icon: '👋',
    iconBg: Colors.primary.container,
  },
  {
    id: 2,
    title: 'Voice-Powered Planning',
    description: "Simply speak your plan, and we'll automatically extract the time, location, and tags.",
    icon: '🎤',
    iconBg: '#E8F5E9',
  },
  {
    id: 3,
    title: 'Smart Text Input',
    description: 'Prefer typing? Create plans manually with our intuitive text input interface.',
    icon: '✏️',
    iconBg: '#FFF3E0',
  },
  {
    id: 4,
    title: 'Organized & Productive',
    description: 'Filter, sort, and search your plans to stay organized and achieve your goals.',
    icon: '📋',
    iconBg: '#F3E5F5',
  },
];

interface OnboardingScreenProps {
  navigation: any;
}

export default function OnboardingScreen({ navigation }: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();
  const [currentSlide, setCurrentSlide] = useState(0);
  const isLastSlide = currentSlide === onboardingSlides.length - 1;

  const handleNext = async () => {
    if (isLastSlide) {
      await handleGetStarted();
    } else {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handleGetStarted = async () => {
    try {
      await AsyncStorage.setItem('@onboarding_completed', 'true');
    } catch (error) {
      console.error('Failed to save onboarding status:', error);
    }
    navigation.reset({
      index: 0,
      routes: [{ name: 'PlanList' }],
    });
  };

  const handleSkip = async () => {
    await handleGetStarted();
  };

  const handlePrevious = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const slide = onboardingSlides[currentSlide];

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Skip Button */}
      <View style={styles.header}>
        <Button
          title="Skip"
          onPress={handleSkip}
          variant="text"
          size="small"
        />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: slide.iconBg }]}>
          <Text style={styles.icon}>{slide.icon}</Text>
        </View>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        {/* Pagination */}
        <View style={styles.pagination}>
          {onboardingSlides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentSlide === index ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {/* Navigation Buttons */}
        <View style={styles.buttonContainer}>
          {currentSlide > 0 && (
            <Button
              title="Back"
              onPress={handlePrevious}
              variant="outlined"
              style={styles.backButton}
            />
          )}
          <Button
            title={isLastSlide ? 'Get Started' : 'Next'}
            onPress={handleNext}
            variant="primary"
            style={styles.nextButton}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xxl,
    ...Elevation.level2,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    ...Typography.headlineLarge,
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  description: {
    ...Typography.bodyLarge,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: Spacing.md,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary.main,
  },
  dotInactive: {
    width: 8,
    backgroundColor: Colors.border.default,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  backButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
  },
});
