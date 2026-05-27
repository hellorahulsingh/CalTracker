import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Line, Polyline, Stop } from 'react-native-svg';

import { SurfaceCard } from '@/components/ui/surface-card';
import { Design } from '@/constants/design';
import { getLastNDays } from '@/lib/date-utils';
import { sumMacros } from '@/lib/nutrition-utils';
import type { MealEntry } from '@/types/nutrition';

type Props = {
  entries: MealEntry[];
  calorieGoal: number;
};

export function CalorieLineChart({ entries, calorieGoal }: Props) {
  const days = getLastNDays(14);
  const totals = days.map((dateKey) => {
    const dayEntries = entries.filter((e) => e.dateKey === dateKey);
    return sumMacros(dayEntries).calories;
  });
  const max = Math.max(calorieGoal, ...totals, 1);
  const width = 300;
  const height = 132;
  const padding = 16;
  const chartW = width - padding * 2;
  const chartH = height - padding * 2;

  const points = totals
    .map((cal, i) => {
      const x = padding + (i / Math.max(totals.length - 1, 1)) * chartW;
      const y = padding + chartH - (cal / max) * chartH;
      return `${x},${y}`;
    })
    .join(' ');

  const logged = totals.filter((t) => t > 0);
  const avg =
    logged.length > 0 ? Math.round(logged.reduce((a, b) => a + b, 0) / logged.length) : 0;

  return (
    <SurfaceCard style={styles.card} elevated>
      <Text style={styles.eyebrow}>LAST 14 DAYS</Text>
      <Text style={styles.title}>Calorie trend</Text>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={Design.colors.textMuted} stopOpacity="0.4" />
            <Stop offset="1" stopColor={Design.colors.primary} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Line
          x1={padding}
          y1={padding + chartH - (calorieGoal / max) * chartH}
          x2={width - padding}
          y2={padding + chartH - (calorieGoal / max) * chartH}
          stroke={Design.colors.success}
          strokeWidth={1}
          strokeDasharray="5 5"
          opacity={0.6}
        />
        {totals.length > 1 ? (
          <Polyline
            points={points}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        {totals.map((cal, i) => {
          const x = padding + (i / Math.max(totals.length - 1, 1)) * chartW;
          const y = padding + chartH - (cal / max) * chartH;
          if (cal === 0) return null;
          return (
            <Circle
              key={days[i]}
              cx={x}
              cy={y}
              r={5}
              fill={Design.colors.surface}
              stroke={Design.colors.primary}
              strokeWidth={2}
            />
          );
        })}
      </Svg>
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>Daily average</Text>
          <Text style={styles.footerHint}>On logged days</Text>
        </View>
        <Text style={styles.footerValue}>{avg} cal</Text>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Design.spacing.stack,
    padding: Design.spacing.card,
  },
  eyebrow: {
    ...Design.typography.eyebrow,
    color: Design.colors.textMuted,
    marginBottom: 4,
  },
  title: {
    ...Design.typography.heading,
    color: Design.colors.text,
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Design.colors.border,
  },
  footerLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Design.colors.text,
  },
  footerHint: {
    fontSize: 12,
    color: Design.colors.textMuted,
    marginTop: 2,
  },
  footerValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Design.colors.text,
    letterSpacing: -0.3,
  },
});
