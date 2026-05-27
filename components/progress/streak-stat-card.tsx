import { StyleSheet, Text, View } from 'react-native';

import { SurfaceCard } from '@/components/ui/surface-card';
import { Design } from '@/constants/design';

type Props = {
  emoji: string;
  value: string | number;
  label: string;
  accent?: string;
};

export function StreakStatCard({ emoji, value, label, accent = Design.colors.borderLight }: Props) {
  return (
    <SurfaceCard style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: accent }]}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 16,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emoji: { fontSize: 20 },
  value: {
    fontSize: 28,
    fontWeight: '800',
    color: Design.colors.text,
    letterSpacing: -0.5,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Design.colors.textSecondary,
    marginTop: 4,
  },
});
