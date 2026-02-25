import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Coffee, Play } from 'lucide-react-native';
import type { TimeClockEntry } from '@/src/hooks/use-time-clock';
import Colors from '@/constants/Colors';

interface BreakControlsProps {
  activeEntry: TimeClockEntry;
  onStartBreak: () => void;
  onEndBreak: (breakId: string) => void;
  startLoading: boolean;
  endLoading: boolean;
}

function formatBreakTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function BreakControls({
  activeEntry,
  onStartBreak,
  onEndBreak,
  startLoading,
  endLoading,
}: BreakControlsProps) {
  const activeBreak = (activeEntry.breaks ?? []).find((b) => !b.break_end);
  const isOnBreak = !!activeBreak;
  const [breakElapsed, setBreakElapsed] = useState(0);

  useEffect(() => {
    if (!activeBreak) {
      setBreakElapsed(0);
      return;
    }
    const calculate = () => {
      const start = new Date(activeBreak.break_start).getTime();
      setBreakElapsed(Date.now() - start);
    };
    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [activeBreak]);

  if (isOnBreak) {
    return (
      <View style={styles.breakBanner}>
        <Coffee color="#fff" size={20} />
        <View style={styles.breakInfo}>
          <Text style={styles.breakTitle}>On Break</Text>
          <Text style={styles.breakTimer}>{formatBreakTime(breakElapsed)}</Text>
        </View>
        <TouchableOpacity
          style={styles.endBreakButton}
          onPress={() => onEndBreak(activeBreak.id)}
          disabled={endLoading}
          activeOpacity={0.8}
        >
          {endLoading ? (
            <ActivityIndicator color={Colors.brand.gold} size="small" />
          ) : (
            <>
              <Play color={Colors.brand.gold} size={16} />
              <Text style={styles.endBreakText}>Resume</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={styles.startBreakButton}
      onPress={onStartBreak}
      disabled={startLoading}
      activeOpacity={0.8}
    >
      {startLoading ? (
        <ActivityIndicator color={Colors.brand.gold} size="small" />
      ) : (
        <>
          <Coffee color={Colors.brand.gold} size={18} />
          <Text style={styles.startBreakText}>Take a Break</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  breakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.brand.yellow,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 24,
    gap: 12,
  },
  breakInfo: {
    flex: 1,
  },
  breakTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  breakTimer: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  endBreakButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  endBreakText: {
    color: Colors.brand.gold,
    fontWeight: '600',
    fontSize: 14,
  },
  startBreakButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.brand.gold,
    borderRadius: 12,
    paddingVertical: 14,
    marginHorizontal: 24,
    gap: 8,
  },
  startBreakText: {
    color: Colors.brand.gold,
    fontWeight: '600',
    fontSize: 16,
  },
});
