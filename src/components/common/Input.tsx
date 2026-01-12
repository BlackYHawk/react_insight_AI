import React, { useState } from 'react';
import { TextInput, Text, StyleSheet, View, TextInputProps } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '../../theme';

interface CustomInputProps extends TextInputProps {
  label?: string;
  error?: string;
  helper?: string;
  variant?: 'outlined' | 'filled';
}

export default function Input({
  label,
  error,
  helper,
  style,
  variant = 'outlined',
  onFocus,
  onBlur,
  ...props
}: CustomInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const getInputStyle = () => {
    const baseStyle = variant === 'outlined' ? styles.inputOutlined : styles.inputFilled;
    const focusStyle = isFocused ? styles.inputFocused : {};
    const errorStyle = error ? styles.inputError : {};

    return [baseStyle, focusStyle, errorStyle, style];
  };

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, isFocused && styles.labelFocused]}>
          {label}
        </Text>
      )}
      <TextInput
        style={getInputStyle()}
        placeholderTextColor={Colors.text.hint}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
      {helper && !error && <Text style={styles.helperText}>{helper}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  labelFocused: {
    color: Colors.primary.main,
  },
  inputOutlined: {
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    ...Typography.bodyLarge,
    color: Colors.text.primary,
    backgroundColor: Colors.surface.default,
  },
  inputFilled: {
    backgroundColor: Colors.surface.variant,
    borderRadius: BorderRadius.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    ...Typography.bodyLarge,
    color: Colors.text.primary,
  },
  inputFocused: {
    borderColor: Colors.primary.main,
    borderWidth: 2,
  },
  inputError: {
    borderColor: Colors.error,
  },
  errorText: {
    ...Typography.bodySmall,
    color: Colors.error,
    marginTop: Spacing.xs,
  },
  helperText: {
    ...Typography.bodySmall,
    color: Colors.text.hint,
    marginTop: Spacing.xs,
  },
});
