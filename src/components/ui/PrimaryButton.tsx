import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { COLORS, RADIUS, FONT_SIZE } from '@/constants';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'success' | 'danger' | 'outline';
  style?: ViewStyle;
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}: PrimaryButtonProps) {
  const isDarkText = variant === 'outline';

  const buttonStyle = [
    styles.btn,
    styles[variant],
    disabled && styles.disabled,
    style,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
    >
      {loading ? (
        <ActivityIndicator color={isDarkText ? COLORS.primaryBlue : '#FFFFFF'} />
      ) : (
        <Text style={[styles.btnText, isDarkText ? styles.outlineText : styles.solidText]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 48, // Accessibility: Min 48px touch target
    borderRadius: RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    width: '100%',
  },
  primary: {
    backgroundColor: COLORS.primaryBlue,
  },
  success: {
    backgroundColor: COLORS.tealGreen,
  },
  danger: {
    backgroundColor: COLORS.emergencyRed,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.primaryBlue,
  },
  disabled: {
    backgroundColor: '#CFE2F3',
    borderColor: '#CFE2F3',
    opacity: 0.6,
  },
  btnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  solidText: {
    color: '#FFFFFF',
  },
  outlineText: {
    color: COLORS.primaryBlue,
  },
});
