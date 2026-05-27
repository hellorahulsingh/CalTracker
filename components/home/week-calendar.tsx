import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SurfaceCard } from '@/components/ui/surface-card';
import { Design } from '@/constants/design';
import { addDays, todayKey } from '@/lib/date-utils';
import type { MealEntry } from '@/types/nutrition';

type Props = {
  entries: MealEntry[];
  selectedDate?: string;
  onSelectDate?: (dateKey: string) => void;
};

export function WeekCalendar({ entries, selectedDate, onSelectDate }: Props) {
  const today = todayKey();
  const selected = selectedDate ?? today;
  const days: string[] = [];
  for (let i = -3; i <= 3; i += 1) {
    days.push(addDays(today, i));
  }

  const loggedDays = new Set(entries.map((e) => e.dateKey));

  return (
    <SurfaceCard style={styles.wrap} padded>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}>
        {days.map((dateKey) => {
          const date = new Date(`${dateKey}T12:00:00`);
          const weekday = date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3);
          const dayNum = date.getDate();
          const isToday = dateKey === today;
          const isSelected = dateKey === selected;
          const hasLog = loggedDays.has(dateKey);

          return (
            <Pressable
              key={dateKey}
              onPress={() => onSelectDate?.(dateKey)}
              style={[styles.chip, isSelected && styles.chipSelected]}>
              <Text style={[styles.weekday, isSelected && styles.textOnDark]}>{weekday}</Text>
              <Text style={[styles.dayNum, isSelected && styles.textOnDark]}>{dayNum}</Text>
              <View style={styles.indicator}>
                {hasLog ? (
                  <Text style={styles.flame}>🔥</Text>
                ) : (
                  <View style={[styles.dot, isSelected && styles.dotOn]} />
                )}
              </View>
              {isToday && !isSelected ? (
                <View style={styles.todayBadge}>
                  <Text style={styles.todayText}>Today</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: Design.spacing.stack,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  row: {
    gap: 10,
    paddingHorizontal: 4,
  },
  chip: {
    width: 52,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: Design.radius.md,
    backgroundColor: Design.colors.surfaceMuted,
  },
  chipSelected: {
    backgroundColor: Design.colors.primary,
    transform: [{ scale: 1.02 }],
  },
  weekday: {
    fontSize: 11,
    color: Design.colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  dayNum: {
    fontSize: 18,
    fontWeight: '800',
    color: Design.colors.text,
    marginTop: 4,
  },
  textOnDark: {
    color: Design.colors.primaryText,
  },
  indicator: {
    height: 18,
    marginTop: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Design.colors.border,
  },
  dotOn: {
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  flame: { fontSize: 11 },
  todayBadge: {
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: Design.colors.overlay,
  },
  todayText: {
    fontSize: 9,
    fontWeight: '700',
    color: Design.colors.textSecondary,
    textTransform: 'uppercase',
  },
});
