import { View, Text, ScrollView, StyleSheet, Alert, RefreshControl } from 'react-native';
import { useState, useCallback } from 'react';
import { format } from 'date-fns';
import { useAuth } from '@/src/contexts/AuthContext';
import { useActiveClockEntry, useClockIn, useClockOut, useStartBreak, useEndBreak } from '@/src/hooks/use-time-clock';
import { useNextShift } from '@/src/hooks/use-shifts';
import { ClockButton } from '@/src/components/ClockButton';
import { HoursWorkedToday } from '@/src/components/HoursWorkedToday';
import { BreakControls } from '@/src/components/BreakControls';
import { NextShiftCard } from '@/src/components/NextShiftCard';
import Colors from '@/constants/Colors';

export default function HomeScreen() {
  const { profile, tenant } = useAuth();
  const { data: activeEntry, isLoading: entryLoading, refetch: refetchEntry } = useActiveClockEntry();
  const { data: nextShift, isLoading: shiftLoading, refetch: refetchShift } = useNextShift();
  const clockIn = useClockIn();
  const clockOut = useClockOut();
  const startBreak = useStartBreak();
  const endBreak = useEndBreak();
  const [refreshing, setRefreshing] = useState(false);

  const isClockedIn = !!activeEntry;
  const isOnBreak = !!(activeEntry?.breaks ?? []).find((b) => !b.break_end);

  const handleClockToggle = useCallback(async () => {
    try {
      if (isClockedIn && activeEntry) {
        if (isOnBreak) {
          Alert.alert('End Break First', 'Please end your break before clocking out.');
          return;
        }
        await clockOut.mutateAsync({ id: activeEntry.id });
      } else {
        await clockIn.mutateAsync(undefined);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Something went wrong.');
    }
  }, [isClockedIn, isOnBreak, activeEntry, clockIn, clockOut]);

  const handleStartBreak = useCallback(async () => {
    if (!activeEntry) return;
    try {
      await startBreak.mutateAsync({ entryId: activeEntry.id });
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not start break.');
    }
  }, [activeEntry, startBreak]);

  const handleEndBreak = useCallback(async (breakId: string) => {
    try {
      await endBreak.mutateAsync(breakId);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not end break.');
    }
  }, [endBreak]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchEntry(), refetchShift()]);
    setRefreshing(false);
  }, [refetchEntry, refetchShift]);

  const today = format(new Date(), 'EEEE, MMMM d');

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Colors.brand.gold}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>
          Hi, {profile?.full_name?.split(' ')[0] ?? 'there'}
        </Text>
        <Text style={styles.date}>{today}</Text>
        {tenant && <Text style={styles.tenant}>{tenant.name}</Text>}
      </View>

      {/* Clock Status */}
      <View style={styles.clockSection}>
        {isClockedIn && activeEntry && (
          <HoursWorkedToday activeEntry={activeEntry} />
        )}

        <ClockButton
          isClockedIn={isClockedIn}
          onPress={handleClockToggle}
          loading={clockIn.isPending || clockOut.isPending || entryLoading}
        />

        {!isClockedIn && !entryLoading && (
          <Text style={styles.statusText}>You're not clocked in</Text>
        )}
      </View>

      {/* Break Controls */}
      {isClockedIn && activeEntry && (
        <View style={styles.section}>
          <BreakControls
            activeEntry={activeEntry}
            onStartBreak={handleStartBreak}
            onEndBreak={handleEndBreak}
            startLoading={startBreak.isPending}
            endLoading={endBreak.isPending}
          />
        </View>
      )}

      {/* Next Shift */}
      <View style={styles.section}>
        <NextShiftCard shift={nextShift} isLoading={shiftLoading} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    paddingBottom: 32,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.light.text,
  },
  date: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  tenant: {
    fontSize: 13,
    color: Colors.brand.gold,
    fontWeight: '600',
    marginTop: 4,
  },
  clockSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  statusText: {
    fontSize: 15,
    color: Colors.light.textSecondary,
    marginTop: 16,
  },
  section: {
    marginTop: 16,
  },
});
