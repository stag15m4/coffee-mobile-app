import { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { TimeClockEntry } from '@/src/hooks/use-time-clock';
import Colors from '@/constants/Colors';

interface HoursWorkedTodayProps {
  activeEntry: TimeClockEntry | null;
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function calculateElapsed(entry: TimeClockEntry): number {
  const clockIn = new Date(entry.clock_in).getTime();
  const now = Date.now();
  let totalMs = now - clockIn;

  // Subtract break time
  for (const brk of entry.breaks ?? []) {
    const breakStart = new Date(brk.break_start).getTime();
    const breakEnd = brk.break_end ? new Date(brk.break_end).getTime() : now;
    totalMs -= (breakEnd - breakStart);
  }

  return Math.max(0, totalMs);
}

export function HoursWorkedToday({ activeEntry }: HoursWorkedTodayProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!activeEntry) {
      setElapsed(0);
      return;
    }

    const calculate = () => setElapsed(calculateElapsed(activeEntry));
    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [activeEntry]);

  if (!activeEntry) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Time Worked</Text>
      <Text style={styles.timer}>{formatElapsed(elapsed)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  timer: {
    fontSize: 42,
    fontWeight: '700',
    color: Colors.light.text,
    fontVariant: ['tabular-nums'],
  },
});
