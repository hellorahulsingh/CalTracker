import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getLastNDays } from '@/lib/date-utils';
import { sumMacros } from '@/lib/nutrition-utils';
import type { MealEntry } from '@/types/nutrition';

type Props = {
  entries: MealEntry[];
  calorieGoal: number;
};

export function WeeklyCalorieChart({ entries, calorieGoal }: Props) {
  const days = getLastNDays(7);
  const totals = days.map((dateKey) => {
    const dayEntries = entries.filter((e) => e.dateKey === dateKey);
    return sumMacros(dayEntries).calories;
  });
  const max = Math.max(calorieGoal, ...totals, 1);

  return (
    <ThemedView style={styles.card}>
      <ThemedText type="defaultSemiBold" style={styles.title}>
        7-day calories
      </ThemedText>
      <View style={styles.chart}>
        {days.map((dateKey, index) => {
          const cal = totals[index];
          const height = Math.max((cal / max) * 100, cal > 0 ? 8 : 4);
          const dayLabel = new Date(`${dateKey}T12:00:00`).toLocaleDateString(undefined, {
            weekday: 'narrow',
          });
          const hitGoal = cal >= calorieGoal * 0.9 && cal <= calorieGoal * 1.1;

          return (
            <View key={dateKey} style={styles.barCol}>
              <ThemedText style={styles.calLabel}>{cal > 0 ? cal : ''}</ThemedText>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { height: `${height}%` },
                    hitGoal && styles.barGoal,
                  ]}
                />
              </View>
              <ThemedText style={styles.dayLabel}>{dayLabel}</ThemedText>
            </View>
          );
        })}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.15)',
    marginBottom: 16,
  },
  title: { marginBottom: 16 },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 140,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  calLabel: {
    fontSize: 10,
    opacity: 0.55,
    marginBottom: 4,
    minHeight: 14,
  },
  barTrack: {
    width: '72%',
    height: 100,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(128,128,128,0.12)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#0a7ea4',
    borderRadius: 6,
  },
  barGoal: {
    backgroundColor: '#22c55e',
  },
  dayLabel: {
    fontSize: 11,
    opacity: 0.6,
    marginTop: 6,
  },
});
