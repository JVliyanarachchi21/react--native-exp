import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView,
  ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Alert
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';
import { TopBar } from '@/components/ui/TopBar';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/useAuthStore';

export default function OtpScreen() {
  const { sessionId, phone, nic } = useLocalSearchParams<{ sessionId: string; phone: string; nic: string }>();
  const [code, setCode] = useState('');
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const { loginPatient } = useAuthStore();

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleVerify = async () => {
    if (code.length < 4) {
      Alert.alert('Invalid Code', 'Please enter the complete 4-digit code.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.verifyOtp(sessionId || 'mock_session', code, phone, nic);
      if (res.success && res.data && res.data.user) {
        // Log patient session into local store
        await loginPatient(res.data.user);

        if (res.data.isNewUser) {
          // New registration: complete profile details
          router.replace({
            pathname: '/(auth)/profile',
            params: { phone, nic }
          });
        } else {
          // Existing registration: go straight to dashboard
          router.replace('/(tabs)');
        }
      } else {
        Alert.alert('Verification Failed', res.error || 'The code entered is invalid. Try 1234.');
      }
    } catch (err) {
      Alert.alert('Error', 'An unexpected error occurred during verification.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setLoading(true);
    try {
      const res = await authService.registerPhone(phone || '', nic || '');
      if (res.success) {
        setTimer(60);
        setCode('');
        Alert.alert('OTP Sent', 'A new code has been sent to your mobile phone.');
      } else {
        Alert.alert('Error', res.error || 'Failed to resend code.');
      }
    } catch {
      Alert.alert('Error', 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar title="Verify Phone" showBack={true} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.emoji}>💬</Text>
            <Text style={styles.title}>Enter Verification Code</Text>
            <Text style={styles.sub}>
              We sent a 4-digit verification code to +94 {phone || 'XXXXXXXXX'}
            </Text>
          </View>

          <View style={[styles.card, SHADOW.card]}>
            {/* Hidden native input */}
            <TextInput
              ref={inputRef}
              style={styles.hiddenInput}
              keyboardType="number-pad"
              maxLength={4}
              value={code}
              onChangeText={(val) => setCode(val.replace(/[^0-9]/g, ''))}
              autoFocus={true}
            />

            {/* Visual digit box row */}
            <TouchableOpacity
              style={styles.otpGrid}
              onPress={() => inputRef.current?.focus()}
              activeOpacity={1}
            >
              {[0, 1, 2, 3].map((index) => {
                const char = code[index] || '';
                const isFocused = code.length === index;
                return (
                  <View
                    key={index}
                    style={[
                      styles.otpBox,
                      isFocused && styles.otpBoxFocused,
                      char !== '' && styles.otpBoxFilled,
                    ]}
                  >
                    <Text style={styles.otpText}>{char}</Text>
                  </View>
                );
              })}
            </TouchableOpacity>

            <PrimaryButton
              title="Verify Code"
              onPress={handleVerify}
              loading={loading}
              style={{ marginTop: 24 }}
            />

            <View style={styles.resendRow}>
              {timer > 0 ? (
                <Text style={styles.timerText}>Resend code in {timer}s</Text>
              ) : (
                <TouchableOpacity onPress={handleResend}>
                  <Text style={styles.resendLink}>Resend OTP Code</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.appBg,
  },
  scrollContent: {
    padding: 20,
    justifyContent: 'center',
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
    textAlign: 'center',
  },
  sub: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.card,
    padding: 24,
    alignItems: 'center',
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  otpGrid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    width: '100%',
    marginVertical: 10,
  },
  otpBox: {
    width: 56,
    height: 56,
    borderWidth: 2,
    borderColor: COLORS.divider,
    borderRadius: RADIUS.badge,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.appBg,
  },
  otpBoxFocused: {
    borderColor: COLORS.primaryBlue,
    backgroundColor: '#FFFFFF',
  },
  otpBoxFilled: {
    borderColor: COLORS.primaryBlue,
  },
  otpText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  resendRow: {
    marginTop: 16,
    alignItems: 'center',
  },
  timerText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  resendLink: {
    fontSize: 14,
    color: COLORS.primaryBlue,
    fontWeight: '700',
  },
});
