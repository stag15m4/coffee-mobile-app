import { View, Text, StyleSheet } from 'react-native';
import { CheckSquare } from 'lucide-react-native';
import Colors from '@/constants/Colors';

export default function TasksScreen() {
  return (
    <View style={styles.container}>
      <CheckSquare color={Colors.light.textSecondary} size={48} />
      <Text style={styles.title}>My Tasks</Text>
      <Text style={styles.subtitle}>Coming in Phase 3</Text>
      <Text style={styles.description}>
        View assigned tasks, mark them complete, and stay on top of your to-do list.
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
