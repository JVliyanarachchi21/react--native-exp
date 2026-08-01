import { Tabs } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { COLORS } from '@/constants';

function TabIcon({ emoji, label, focused }: { emoji: string; label: string; focused: boolean }) {
  return (
    <View style={styles.tabIconWrap}>
      <Text style={styles.tabEmoji}>{emoji}</Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
      {focused && <View style={styles.tabDot} />}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="appointments"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="📅" label="Book" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="queue"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="⏱" label="Queue" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="🔔" label="Alerts" focused={focused} />,
          tabBarBadge: 3,
          tabBarBadgeStyle: { backgroundColor: COLORS.emergencyRed, fontSize: 10 },
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 64,
    backgroundColor: '#fff',
    borderTopColor: COLORS.divider,
    borderTopWidth: 1,
    paddingBottom: 0,
  },
  tabIconWrap: { alignItems: 'center', paddingTop: 6 },
  tabEmoji: { fontSize: 20 },
  tabLabel: { fontSize: 11, fontWeight: '400', color: COLORS.textMuted, marginTop: 2 },
  tabLabelActive: { fontWeight: '700', color: COLORS.primaryBlue },
  tabDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.primaryBlue, marginTop: 2 },
});
