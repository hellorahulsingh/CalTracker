import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { SurfaceCard } from '@/components/ui/surface-card';
import { Design } from '@/constants/design';
import type { MealEntry } from '@/types/nutrition';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return 'Yesterday';
}

type Props = {
  entry: MealEntry;
  onPress?: () => void;
  onRemove?: () => void;
};

export function RecentMealCard({ entry, onPress, onRemove }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      <SurfaceCard style={styles.card}>
        <View style={styles.row}>
          {entry.imageUri ? (
            <Image source={{ uri: entry.imageUri }} style={styles.thumb} />
          ) : (
            <View style={styles.thumbPlaceholder}>
              <Text style={styles.thumbEmoji}>🍽️</Text>
            </View>
          )}
          <View style={styles.body}>
            <Text style={styles.name} numberOfLines={1}>
              {entry.name}
            </Text>
            <Text style={styles.time}>{timeAgo(entry.createdAt)}</Text>
            <View style={styles.macroRow}>
              <Text style={styles.macroChip}>P {entry.macros.protein}g</Text>
              <Text style={styles.macroDot}>·</Text>
              <Text style={styles.macroChip}>C {entry.macros.carbs}g</Text>
              <Text style={styles.macroDot}>·</Text>
              <Text style={styles.macroChip}>F {entry.macros.fat}g</Text>
            </View>
          </View>
          <View style={styles.right}>
            <View style={styles.caloriePill}>
              <Text style={styles.calorieValue}>{entry.macros.calories}</Text>
              <Text style={styles.calorieUnit}>cal</Text>
            </View>
            {onRemove ? (
              <Pressable onPress={onRemove} hitSlop={12} style={styles.remove}>
                <Text style={styles.removeText}>×</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </SurfaceCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
  card: {
    marginBottom: 10,
    padding: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: Design.radius.md,
    marginRight: 14,
  },
  thumbPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: Design.radius.md,
    marginRight: 14,
    backgroundColor: Design.colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbEmoji: { fontSize: 26 },
  body: {
    flex: 1,
    paddingRight: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: Design.colors.text,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  time: {
    fontSize: 13,
    color: Design.colors.textMuted,
    marginBottom: 8,
  },
  macroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  macroChip: {
    fontSize: 12,
    fontWeight: '600',
    color: Design.colors.textSecondary,
  },
  macroDot: {
    color: Design.colors.textMuted,
    fontSize: 12,
  },
  right: {
    alignItems: 'flex-end',
    gap: 8,
  },
  caloriePill: {
    alignItems: 'center',
    backgroundColor: Design.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Design.radius.md,
    minWidth: 56,
  },
  calorieValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Design.colors.primaryText,
    letterSpacing: -0.3,
  },
  calorieUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.75)',
    textTransform: 'uppercase',
    marginTop: 1,
  },
  remove: {
    padding: 2,
  },
  removeText: {
    fontSize: 20,
    color: Design.colors.textMuted,
    lineHeight: 22,
  },
});
