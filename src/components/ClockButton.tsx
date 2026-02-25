import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Colors from '@/constants/Colors';

interface ClockButtonProps {
  isClockedIn: boolean;
  onPress: () => void;
  loading: boolean;
}

export function ClockButton({ isClockedIn, onPress, loading }: ClockButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, isClockedIn ? styles.clockOut : styles.clockIn]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="large" />
      ) : (
        <>
          <Text style={styles.emoji}>{isClockedIn ? '🔴' : '🟢'}</Text>
          <Text style={styles.label}>{isClockedIn ? 'Clock Out' : 'Clock In'}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 180,
    height: 180,
    borderRadius: 90,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  clockIn: {
    backgroundColor: Colors.brand.green,
  },
  clockOut: {
    backgroundColor: Colors.brand.red,
  },
  emoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  label: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
});
