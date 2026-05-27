import { Image, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { MealEntry } from '@/types/nutrition';

type Props = {
  entry: MealEntry;
  onRemove?: (id: string) => void;
};

const MEAL_LABELS: Record<MealEntry['mealType'], string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

export function MealLogItem({ entry, onRemove }: Props) {
  return (
    <ThemedView style={styles.card}>
      {entry.imageUri ? (
        <Image source={{ uri: entry.imageUri }} style={styles.thumb} />
      ) : (
        <View style={styles.thumbPlaceholder}>
          <ThemedText style={styles.emoji}>🍽️</ThemedText>
        </View>
      )}
      <View style={styles.body}>
        <ThemedText type="defaultSemiBold" numberOfLines={1}>
          {entry.name}
        </ThemedText>
        <ThemedText style={styles.meta}>
          {MEAL_LABELS[entry.mealType]} · {entry.macros.calories} cal
        </ThemedText>
        <ThemedText style={styles.macros}>
          P {entry.macros.protein}g · C {entry.macros.carbs}g · F {entry.macros.fat}g
        </ThemedText>
      </View>
      {onRemove ? (
        <Pressable onPress={() => onRemove(entry.id)} hitSlop={8} style={styles.remove}>
          <ThemedText style={styles.removeText}>×</ThemedText>
        </Pressable>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.15)',
    marginBottom: 10,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
    marginRight: 12,
  },
  thumbPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 10,
    marginRight: 12,
    backgroundColor: 'rgba(128,128,128,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 24 },
  body: { flex: 1 },
  meta: { fontSize: 13, opacity: 0.65, marginTop: 2 },
  macros: { fontSize: 12, opacity: 0.5, marginTop: 4 },
  remove: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: { fontSize: 22, opacity: 0.45, lineHeight: 24 },
});
