import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RecentMealCard } from '@/components/home/recent-meal-card';
import { WeekCalendar } from '@/components/home/week-calendar';
import { CalorieLineChart } from '@/components/progress/calorie-line-chart';
import { StreakStatCard } from '@/components/progress/streak-stat-card';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeader } from '@/components/ui/section-header';
import { Design } from '@/constants/design';
import { useNutrition } from '@/contexts/nutrition-context';
import { formatDisplayDate, todayKey } from '@/lib/date-utils';
import { getEntriesForDate, sumMacros } from '@/lib/nutrition-utils';

export default function ProgressScreen() {
  const { entries, goals, goalStreak, loggingStreak, removeEntry } = useNutrition();
  const [selectedDate, setSelectedDate] = useState(todayKey());

  const dayEntries = getEntriesForDate(entries, selectedDate);
  const dayTotals = sumMacros(dayEntries);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Progress</Text>
        <Text style={styles.subtitle}>Track streaks, trends, and history</Text>

        <View style={styles.statRow}>
          <StreakStatCard
            emoji="🔥"
            value={loggingStreak}
            label="Day streak"
            accent="#FFF7ED"
          />
          <StreakStatCard
            emoji="🎯"
            value={goalStreak}
            label="Goal streak"
            accent="#ECFDF3"
          />
        </View>

        <CalorieLineChart entries={entries} calorieGoal={goals.calories} />

        <SectionHeader title="Calendar" subtitle="Tap a day to see meals" style={styles.section} />

        <WeekCalendar
          entries={entries}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        <SectionHeader
          title={formatDisplayDate(selectedDate)}
          subtitle={`${Math.round(dayTotals.calories)} cal · P ${Math.round(dayTotals.protein)}g · C ${Math.round(dayTotals.carbs)}g · F ${Math.round(dayTotals.fat)}g`}
        />

        {dayEntries.length === 0 ? (
          <EmptyState
            emoji="📅"
            title="Nothing logged"
            message="No meals were recorded on this day."
          />
        ) : (
          dayEntries.map((entry) => (
            <RecentMealCard
              key={entry.id}
              entry={entry}
              onRemove={() => removeEntry(entry.id)}
            />
          ))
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
  title: {
    ...Design.typography.title,
    color: Design.colors.text,
    marginBottom: 4,
  },
  subtitle: {
    ...Design.typography.caption,
    color: Design.colors.textSecondary,
    marginBottom: 20,
  },
  statRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: Design.spacing.stack,
  },
  section: {
    marginTop: 4,
  },
});
