import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { addDays, todayKey } from '@/lib/date-utils';
import { sumMacros } from '@/lib/nutrition-utils';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { MealEntry } from '@/types/nutrition';

type Props = {
  entries: MealEntry[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  daysBack?: number;
};

export function DayCalendarStrip({
  entries,
  selectedDate,
  onSelectDate,
  daysBack = 13,
}: Props) {
  const colorScheme = useColorScheme() ?? 'light';
  const tint = Colors[colorScheme].tint;
  const today = todayKey();
  const dates: string[] = [];
  for (let i = daysBack; i >= 0; i -= 1) {
    dates.push(addDays(today, -i));
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
      {dates.map((dateKey) => {
        const dayEntries = entries.filter((e) => e.dateKey === dateKey);
        const hasLog = dayEntries.length > 0;
        const cals = sumMacros(dayEntries).calories;
        const date = new Date(`${dateKey}T12:00:00`);
        const isSelected = dateKey === selectedDate;
        const isToday = dateKey === today;

        return (
          <Pressable
            key={dateKey}
            onPress={() => onSelectDate(dateKey)}
            style={[
              styles.chip,
              isSelected && { backgroundColor: tint, borderColor: tint },
            ]}>
            <ThemedText style={[styles.weekday, isSelected && styles.chipTextOn]}>
              {date.toLocaleDateString(undefined, { weekday: 'narrow' })}
            </ThemedText>
            <ThemedText
              type="defaultSemiBold"
              style={[styles.dayNum, isSelected && styles.chipTextOn]}>
              {date.getDate()}
            </ThemedText>
            <View style={[styles.dot, hasLog && styles.dotLogged, isSelected && styles.dotOn]} />
            {hasLog ? (
              <ThemedText style={[styles.miniCal, isSelected && styles.chipTextOn]}>
                {cals}
              </ThemedText>
            ) : null}
            {isToday && !isSelected ? (
              <ThemedText style={styles.todayTag}>today</ThemedText>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 8,
    gap: 8,
    paddingRight: 16,
  },
  chip: {
    width: 52,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.2)',
    marginRight: 8,
  },
  weekday: { fontSize: 11, opacity: 0.6 },
  dayNum: { fontSize: 16, marginTop: 2 },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    backgroundColor: 'transparent',
  },
  dotLogged: {
    backgroundColor: '#22c55e',
  },
  dotOn: {
    backgroundColor: '#fff',
  },
  miniCal: {
    fontSize: 9,
    opacity: 0.55,
    marginTop: 2,
  },
  chipTextOn: {
    color: '#fff',
  },
  todayTag: {
    fontSize: 8,
    opacity: 0.45,
    marginTop: 2,
    textTransform: 'uppercase',
  },
});
