import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { COLORS, RADIUS, SHADOW, FONT_SIZE } from '@/constants';

const slides = [
  { emoji: '😴', title: 'No More 4AM Queues', body: 'Book your OPD appointment from your phone the night before.' },
  { emoji: '🎫', title: 'Your Digital Token Pass', body: 'No paper tokens that get lost. Your token lives on your phone.' },
  { emoji: '🚶', title: 'Leave & Come Back', body: "Go live your life. We'll alert you 3 slots before your turn." },
];

export default function OnboardingScreen() {
  const [slide, setSlide] = React.useState(0);
  const current = slides[slide];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.logo}>MediQ</Text>
        <Text style={styles.tagline}>Your Turn. Your Time. Your Care.</Text>

        <View style={[styles.slideCard, SHADOW.elevated]}>
          <Text style={styles.slideEmoji}>{current.emoji}</Text>
          <Text style={styles.slideTitle}>{current.title}</Text>
          <Text style={styles.slideBody}>{current.body}</Text>
        </View>

        {/* Dots */}
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View key={i} style={[styles.dot, slide === i && styles.dotActive]} />
          ))}
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => slide < slides.length - 1 ? setSlide(slide + 1) : router.replace('/(auth)/register')}
        >
          <Text style={styles.primaryBtnText}>
            {slide < slides.length - 1 ? 'Next →' : 'Get Started →'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace('/(auth)/register')} style={styles.skipLink}>
          <Text style={styles.skipText}>Register / Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: COLORS.primaryBlue },
  content:        { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  logo:           { fontSize: 40, fontWeight: '800', color: '#fff', marginBottom: 4 },
  tagline:        { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginBottom: 40 },
  slideCard:      { backgroundColor: '#fff', borderRadius: RADIUS.heroCard, padding: 32, alignItems: 'center', width: '100%', marginBottom: 32 },
  slideEmoji:     { fontSize: 64, marginBottom: 16 },
  slideTitle:     { fontSize: FONT_SIZE.sectionHead, fontWeight: '800', color: COLORS.textDark, textAlign: 'center', marginBottom: 12 },
  slideBody:      { fontSize: FONT_SIZE.body, color: COLORS.textMuted, textAlign: 'center', lineHeight: 22 },
  dots:           { flexDirection: 'row', gap: 8, marginBottom: 32 },
  dot:            { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive:      { backgroundColor: '#fff', width: 20 },
  primaryBtn:     { width: '100%', height: 52, backgroundColor: '#fff', borderRadius: RADIUS.button, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  primaryBtnText: { fontSize: FONT_SIZE.body, fontWeight: '700', color: COLORS.primaryBlue },
  skipLink:       { padding: 10 },
  skipText:       { color: 'rgba(255,255,255,0.6)', fontSize: 13 },
});
