import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { MIN_TOUCH_TARGET_SIZE } from '../../utils/accessibility';
import { Colors, Typography, BorderRadius, Spacing, Elevation } from '../../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'primary' | 'secondary' | 'danger' | 'outlined' | 'text' | 'tonal';
  size?: 'small' | 'medium' | 'large';
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

export default function Button({
  title,
  onPress,
  disabled = false,
  style,
  textStyle,
  variant = 'primary',
  size = 'medium',
  accessibilityLabel,
  accessibilityHint,
  testID
}: ButtonProps) {
  const getButtonStyle = () => {
    const baseStyle = [styles.button, styles[size]];

    switch (variant) {
      case 'primary':
        return [...baseStyle, styles.primary];
      case 'secondary':
        return [...baseStyle, styles.secondary];
      case 'danger':
        return [...baseStyle, styles.danger];
      case 'outlined':
        return [...baseStyle, styles.outlined];
      case 'text':
        return [...baseStyle, styles.textButton];
      case 'tonal':
        return [...baseStyle, styles.tonal];
      default:
        return [...baseStyle, styles.primary];
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'primary':
      case 'danger':
        return styles.primaryText;
      case 'secondary':
        return styles.secondaryText;
      case 'outlined':
        return styles.outlinedText;
      case 'text':
        return styles.textButtonText;
      case 'tonal':
        return styles.tonalText;
      default:
        return styles.primaryText;
    }
  };

  return (
    <TouchableOpacity
      style={[
        ...getButtonStyle(),
        disabled && styles.disabled,
        style
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      accessible={true}
      testID={testID}
      activeOpacity={0.7}
    >
      <Text style={[styles.text, getTextStyle(), textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: MIN_TOUCH_TARGET_SIZE,
    minWidth: MIN_TOUCH_TARGET_SIZE,
    ...Elevation.level1,
  },
  // Size variants
  small: {
    paddingVertical: Spacing.xs + 2,
    paddingHorizontal: Spacing.md,
  },
  medium: {
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
  },
  large: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  // Color variants
  primary: {
    backgroundColor: Colors.primary.main,
  },
  secondary: {
    backgroundColor: Colors.secondary.main,
  },
  danger: {
    backgroundColor: Colors.error,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.primary.main,
    ...Elevation.level0,
  },
  textButton: {
    backgroundColor: 'transparent',
    ...Elevation.level0,
  },
  tonal: {
    backgroundColor: Colors.primary.container,
  },
  disabled: {
    opacity: 0.5,
  },
  // Text styles
  text: {
    ...Typography.labelLarge,
  },
  primaryText: {
    color: Colors.text.inverse,
  },
  secondaryText: {
    color: Colors.text.inverse,
  },
  outlinedText: {
    color: Colors.primary.main,
  },
  textButtonText: {
    color: Colors.primary.main,
  },
  tonalText: {
    color: Colors.primary.onContainer,
  },
});
