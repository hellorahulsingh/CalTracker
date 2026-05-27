import { StyleSheet, Text, View } from 'react-native';

import { CircularProgress } from '@/components/ui/circular-progress';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Design, MacroColors } from '@/constants/design';

const RING_SIZE = 40;

type MacroItem = {
  label: string;
  current: number;
  goal: number;
  unit: string;
  colors: { main: string; track: string; soft: string };
};

type Props = {
  protein: { current: number; goal: number };
  carbs: { current: number; goal: number };
  fat: { current: number; goal: number };
};

function MacroCard({ label, current, goal, unit, colors }: MacroItem) {
  const progress = goal > 0 ? current / goal : 0;
  const left = Math.max(goal - current, 0);

  return (
    <SurfaceCard style={[styles.card, { backgroundColor: colors.soft }]} padded>
      <View style={[styles.accent, { backgroundColor: colors.main }]} />
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>

      <View style={styles.ringWrap}>
        <CircularProgress
          size={RING_SIZE}
          strokeWidth={4}
          progress={progress}
          color={colors.main}
          trackColor={colors.track}
        />
      </View>

      <Text style={styles.amounts} numberOfLines={1}>
        <Text style={styles.current}>{Math.round(current)}</Text>
        <Text style={styles.goal}>
          /{goal}
          {unit}
        </Text>
      </Text>
      <Text style={styles.left} numberOfLines={1}>
        {left}
        {unit} left
      </Text>
    </SurfaceCard>
  );
}

export function MacroSummaryRow({ protein, carbs, fat }: Props) {
  return (
    <View style={styles.row}>
      <MacroCard
        label="Protein"
        current={protein.current}
        goal={protein.goal}
        unit="g"
        colors={MacroColors.protein}
      />
      <MacroCard
        label="Carbs"
        current={carbs.current}
        goal={carbs.goal}
        unit="g"
        colors={MacroColors.carbs}
      />
      <MacroCard
        label="Fat"
        current={fat.current}
        goal={fat.goal}
        unit="g"
        colors={MacroColors.fat}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: Design.spacing.section,
  },
  card: {
    flex: 1,
    minWidth: 0,
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    borderTopLeftRadius: Design.radius.lg,
    borderTopRightRadius: Design.radius.lg,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Design.colors.text,
    marginBottom: 8,
    alignSelf: 'stretch',
    textAlign: 'center',
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  amounts: {
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  current: {
    fontSize: 17,
    fontWeight: '800',
    color: Design.colors.text,
  },
  goal: {
    fontSize: 11,
    fontWeight: '600',
    color: Design.colors.textMuted,
  },
  left: {
    fontSize: 10,
    fontWeight: '600',
    color: Design.colors.textSecondary,
    marginTop: 6,
    textAlign: 'center',
    alignSelf: 'stretch',
  },
});
