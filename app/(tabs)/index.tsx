import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/home/app-header';
import { CalorieSummaryCard } from '@/components/home/calorie-summary-card';
import { DateViewBanner } from '@/components/home/date-view-banner';
import { MacroSummaryRow } from '@/components/home/macro-summary-row';
import { RecentMealCard } from '@/components/home/recent-meal-card';
import { WeekCalendar } from '@/components/home/week-calendar';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeader } from '@/components/ui/section-header';
import { Design } from '@/constants/design';
import { useNutrition } from '@/contexts/nutrition-context';
import { todayKey } from '@/lib/date-utils';
import { getEntriesForDate } from '@/lib/nutrition-utils';

export default function HomeScreen() {
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const { goals, entries, todayTotals, loggingStreak, removeEntry } = useNutrition();

  const today = todayKey();
  const isToday = selectedDate === today;
  const dayEntries = getEntriesForDate(entries, selectedDate);
  const displayTotals = isToday
    ? todayTotals
    : dayEntries.reduce(
        (acc, e) => ({
          calories: acc.calories + e.macros.calories,
          protein: acc.protein + e.macros.protein,
          carbs: acc.carbs + e.macros.carbs,
          fat: acc.fat + e.macros.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <AppHeader streak={loggingStreak} />

        <WeekCalendar
          entries={entries}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        {!isToday ? (
          <DateViewBanner dateKey={selectedDate} onBackToToday={() => setSelectedDate(today)} />
        ) : null}

        <CalorieSummaryCard consumed={displayTotals.calories} goal={goals.calories} />

        <MacroSummaryRow
          protein={{ current: displayTotals.protein, goal: goals.protein }}
          carbs={{ current: displayTotals.carbs, goal: goals.carbs }}
          fat={{ current: displayTotals.fat, goal: goals.fat }}
        />

        <SectionHeader
          title="Recently uploaded"
          subtitle={
            dayEntries.length > 0
              ? `${dayEntries.length} meal${dayEntries.length === 1 ? '' : 's'}`
              : undefined
          }
          style={styles.sectionFirst}
        />

        {dayEntries.length === 0 ? (
          <EmptyState
            emoji="📸"
            title="No meals logged"
            message="Tap the + button to scan your food and get instant calorie estimates."
          />
        ) : (
          <View style={styles.mealList}>
            {dayEntries.map((entry) => (
              <RecentMealCard
                key={entry.id}
                entry={entry}
                onRemove={() => removeEntry(entry.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Design.colors.background,
  },
  scroll: {
    paddingHorizontal: Design.spacing.screen,
    paddingBottom: Design.spacing.screenBottom,
  },
  sectionFirst: {
    marginTop: 0,
  },
  mealList: {
    gap: 2,
  },
});
