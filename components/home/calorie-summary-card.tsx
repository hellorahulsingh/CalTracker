import { StyleSheet, Text, View } from 'react-native';

import { CircularProgress } from '@/components/ui/circular-progress';
import { LinearProgress } from '@/components/ui/linear-progress';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Design } from '@/constants/design';

type Props = {
  consumed: number;
  goal: number;
};

export function CalorieSummaryCard({ consumed, goal }: Props) {
  const progress = goal > 0 ? consumed / goal : 0;
  const remaining = Math.max(goal - consumed, 0);
  const goalMet = progress >= 0.9 && progress <= 1.1;

  return (
    <SurfaceCard style={[styles.card, goalMet && styles.cardSuccess]} elevated>
      <Text style={styles.eyebrow}>DAILY CALORIES</Text>

      <View style={styles.row}>
        <View style={styles.copy}>
          <View style={styles.valueRow}>
            <Text style={styles.value}>{Math.round(consumed)}</Text>
            <Text style={styles.goal}>/{goal}</Text>
          </View>
          <Text style={styles.label}>calories eaten</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, goalMet && styles.badgeSuccess]}>
              <Text style={[styles.badgeText, goalMet && styles.badgeTextSuccess]}>
                {goalMet ? 'Goal hit' : `${remaining} kcal left`}
              </Text>
            </View>
          </View>
        </View>

        <CircularProgress
          size={100}
          strokeWidth={8}
          progress={progress}
          color={goalMet ? Design.colors.success : Design.colors.caloriesRing}
          trackColor={Design.colors.caloriesTrack}>
          <Text style={styles.ringPct}>{Math.round(progress * 100)}%</Text>
        </CircularProgress>
      </View>

      <LinearProgress
        progress={progress}
        color={goalMet ? Design.colors.success : Design.colors.primary}
        style={styles.bar}
      />
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Design.spacing.stack,
    padding: Design.spacing.card,
  },
  cardSuccess: {
    backgroundColor: Design.colors.successSoft,
    borderColor: '#BBF7D0',
  },
  eyebrow: {
    ...Design.typography.eyebrow,
    color: Design.colors.textMuted,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  copy: {
    flex: 1,
    paddingRight: 16,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  value: {
    ...Design.typography.hero,
    color: Design.colors.text,
    fontSize: 40,
  },
  goal: {
    fontSize: 22,
    fontWeight: '600',
    color: Design.colors.textMuted,
    marginBottom: 6,
    marginLeft: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: Design.colors.textSecondary,
    marginTop: 2,
    textTransform: 'lowercase',
  },
  badgeRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  badge: {
    backgroundColor: Design.colors.borderLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Design.radius.pill,
  },
  badgeSuccess: {
    backgroundColor: '#DCFCE7',
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Design.colors.textSecondary,
  },
  badgeTextSuccess: {
    color: '#15803D',
  },
  ringPct: {
    fontSize: 15,
    fontWeight: '800',
    color: Design.colors.text,
  },
  bar: {
    marginTop: 4,
  },
});
