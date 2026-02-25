import { View, Text, StyleSheet } from 'react-native';
import { Calendar } from 'lucide-react-native';
import Colors from '@/constants/Colors';

export default function ScheduleScreen() {
  return (
    <View style={styles.container}>
      <Calendar color={Colors.light.textSecondary} size={48} />
      <Text style={styles.title}>My Schedule</Text>
      <Text style={styles.subtitle}>Coming in Phase 2</Text>
      <Text style={styles.description}>
        View your shifts, accept or decline schedule changes, and request time off.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    paddingHorizontal: 32,
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.light.text,
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.brand.gold,
  },
  description: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 4,
  },
});
