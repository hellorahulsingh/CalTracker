import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { macroProgress } from '@/lib/nutrition-utils';

type Props = {
  consumed: number;
  goal: number;
  remaining: number;
  streak: number;
};

export function CalorieHero({ consumed, goal, remaining, streak }: Props) {
  const progress = macroProgress(consumed, goal);

  return (
    <ThemedView style={styles.card}>
      <View style={styles.topRow}>
        <View>
          <ThemedText style={styles.label}>Calories today</ThemedText>
          <ThemedText type="title" style={styles.big}>
            {Math.round(consumed)}
          </ThemedText>
          <ThemedText style={styles.sub}>
            of {goal} kcal · {remaining > 0 ? `${remaining} left` : 'goal reached'}
          </ThemedText>
        </View>
        {streak > 0 ? (
          <View style={styles.streakBadge}>
            <ThemedText style={styles.streakEmoji}>🔥</ThemedText>
            <ThemedText type="defaultSemiBold">{streak}d</ThemedText>
          </View>
        ) : null}
      </View>
      <View style={styles.ring}>
        <View style={[styles.ringFill, { width: `${Math.min(progress, 100)}%` }]} />
      </View>
      <ThemedText style={styles.progressLabel}>{progress}% of daily goal</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.15)',
    marginBottom: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  label: { fontSize: 14, opacity: 0.65 },
  big: { fontSize: 42, lineHeight: 48, marginTop: 4 },
  sub: { fontSize: 14, opacity: 0.6, marginTop: 4 },
  streakBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(234,88,12,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  streakEmoji: { fontSize: 20 },
  ring: {
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(128,128,128,0.15)',
    overflow: 'hidden',
    marginTop: 16,
  },
  ringFill: {
    height: '100%',
    backgroundColor: '#22c55e',
    borderRadius: 6,
  },
  progressLabel: {
    marginTop: 8,
    fontSize: 13,
    opacity: 0.55,
  },
});
