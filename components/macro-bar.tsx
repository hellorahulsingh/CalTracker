import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { macroProgress } from '@/lib/nutrition-utils';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = {
  label: string;
  current: number;
  goal: number;
  unit: string;
  color: string;
};

export function MacroBar({ label, current, goal, unit, color }: Props) {
  const colorScheme = useColorScheme() ?? 'light';
  const progress = macroProgress(current, goal);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <ThemedText type="defaultSemiBold">{label}</ThemedText>
        <ThemedText style={styles.values}>
          {Math.round(current)}
          {unit} / {goal}
          {unit}
        </ThemedText>
      </View>
      <View style={[styles.track, { backgroundColor: Colors[colorScheme].border }]}>
        <View style={[styles.fill, { width: `${Math.min(progress, 100)}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  values: { fontSize: 13, opacity: 0.7 },
  track: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 5,
  },
});
