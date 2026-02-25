import { View, Text, StyleSheet } from 'react-native';
import { Calendar, Clock } from 'lucide-react-native';
import { format, parseISO, isToday, isTomorrow } from 'date-fns';
import type { Shift } from '@/src/hooks/use-shifts';
import Colors from '@/constants/Colors';

interface NextShiftCardProps {
  shift: Shift | null | undefined;
  isLoading: boolean;
}

function formatShiftDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'EEE, MMM d');
}

function formatTime(timeStr: string): string {
  // time is in HH:MM:SS or HH:MM format
  const [hours, minutes] = timeStr.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

export function NextShiftCard({ shift, isLoading }: NextShiftCardProps) {
  if (isLoading) {
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Next Shift</Text>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!shift) {
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Next Shift</Text>
        <Text style={styles.noShiftText}>No upcoming shifts scheduled</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Next Shift</Text>
      <View style={styles.row}>
        <Calendar color={Colors.brand.gold} size={18} />
        <Text style={styles.dateText}>{formatShiftDate(shift.date)}</Text>
      </View>
      <View style={styles.row}>
        <Clock color={Colors.light.textSecondary} size={16} />
        <Text style={styles.timeText}>
          {formatTime(shift.start_time)} - {formatTime(shift.end_time)}
        </Text>
      </View>
      {shift.position && (
        <View style={styles.positionBadge}>
          <Text style={styles.positionText}>{shift.position}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.light.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  dateText: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.light.text,
  },
  timeText: {
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
  positionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.brand.goldLight,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
  },
  positionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.brand.gold,
  },
  loadingText: {
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
  noShiftText: {
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
});
