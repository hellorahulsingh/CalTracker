import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/ui/primary-button';
import { SurfaceCard } from '@/components/ui/surface-card';
import { Design, MacroColors } from '@/constants/design';
import {
  allMacrosMet,
  caloriesGoalMet,
  useNutrition,
} from '@/contexts/nutrition-context';
import { useReward } from '@/contexts/reward-context';
import { inferMealType } from '@/lib/nutrition-utils';
import { sumMacros } from '@/lib/nutrition-utils';
import type { MealType } from '@/types/nutrition';

function parseNum(value: string | string[] | undefined, fallback = 0): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : fallback;
}

export default function ReviewMealScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    imageUri?: string;
    name?: string;
    calories?: string;
    protein?: string;
    carbs?: string;
    fat?: string;
    confidence?: string;
  }>();
  const { addEntry, goals, todayEntries } = useNutrition();
  const { triggerReward } = useReward();

  const [name, setName] = useState(String(params.name ?? 'Meal'));
  const [calories, setCalories] = useState(String(parseNum(params.calories, 400)));
  const [protein, setProtein] = useState(String(parseNum(params.protein, 20)));
  const [carbs, setCarbs] = useState(String(parseNum(params.carbs, 40)));
  const [fat, setFat] = useState(String(parseNum(params.fat, 15)));
  const [mealType, setMealType] = useState<MealType>(inferMealType());

  const imageUri = useMemo(() => {
    const raw = params.imageUri;
    return Array.isArray(raw) ? raw[0] : raw;
  }, [params.imageUri]);

  const adjust = (field: 'calories' | 'protein' | 'carbs' | 'fat', delta: number) => {
    const map = { calories, protein, carbs, fat };
    const setters = {
      calories: setCalories,
      protein: setProtein,
      carbs: setCarbs,
      fat: setFat,
    };
    const next = Math.max(0, parseNum(map[field]) + delta);
    setters[field](String(next));
  };

  const save = () => {
    const macros = {
      calories: parseNum(calories),
      protein: parseNum(protein),
      carbs: parseNum(carbs),
      fat: parseNum(fat),
    };

    addEntry({
      name: name.trim() || 'Meal',
      imageUri,
      macros,
      mealType,
    });

    const priorTotals = sumMacros(todayEntries);
    const newTotals = {
      calories: priorTotals.calories + macros.calories,
      protein: priorTotals.protein + macros.protein,
      carbs: priorTotals.carbs + macros.carbs,
      fat: priorTotals.fat + macros.fat,
    };

    triggerReward('log', `+${macros.calories} cal logged`);

    if (allMacrosMet(newTotals, goals)) {
      triggerReward('goal_hit', '🎯 All macros hit!');
    } else if (caloriesGoalMet(newTotals, goals)) {
      triggerReward('goal_hit', '✓ Calorie goal reached!');
    }

    router.dismissAll();
    router.replace('/(tabs)');
  };

  const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

  return (
    <View style={styles.safe}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.heroImage} contentFit="cover" />
      ) : (
        <View style={[styles.heroImage, styles.heroPlaceholder]} />
      )}

      <KeyboardAvoidingView
        style={styles.sheetWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SurfaceCard style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHandle} />

          <View style={styles.titleRow}>
            <TextInput
              style={styles.nameInput}
              value={name}
              onChangeText={setName}
              placeholder="Meal name"
              placeholderTextColor={Design.colors.textMuted}
            />
          </View>

          <View style={styles.calorieHero}>
            <Text style={styles.flame}>🔥</Text>
            <Text style={styles.calorieBig}>{parseNum(calories)}</Text>
            <Text style={styles.calorieUnit}>Calories</Text>
            <View style={styles.calorieStepper}>
              <Pressable onPress={() => adjust('calories', -25)} style={styles.stepBtn}>
                <Text style={styles.stepText}>−</Text>
              </Pressable>
              <Pressable onPress={() => adjust('calories', 25)} style={styles.stepBtn}>
                <Text style={styles.stepText}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.macroPills}>
            <MacroPill
              label="Protein"
              value={protein}
              unit="g"
              color={MacroColors.protein.main}
              onMinus={() => adjust('protein', -2)}
              onPlus={() => adjust('protein', 2)}
            />
            <MacroPill
              label="Carbs"
              value={carbs}
              unit="g"
              color={MacroColors.carbs.main}
              onMinus={() => adjust('carbs', -5)}
              onPlus={() => adjust('carbs', 5)}
            />
            <MacroPill
              label="Fats"
              value={fat}
              unit="g"
              color={MacroColors.fat.main}
              onMinus={() => adjust('fat', -2)}
              onPlus={() => adjust('fat', 2)}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mealTypes}>
            {MEAL_TYPES.map((type) => (
              <Pressable
                key={type}
                onPress={() => setMealType(type)}
                style={[styles.mealChip, mealType === type && styles.mealChipOn]}>
                <Text style={[styles.mealChipText, mealType === type && styles.mealChipTextOn]}>
                  {type}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.actions}>
            <PrimaryButton
              label="Fix Results"
              variant="outline"
              style={styles.fixBtn}
              onPress={() => {}}
            />
            <PrimaryButton label="Done" style={styles.doneBtn} onPress={save} />
          </View>
        </SurfaceCard>
      </KeyboardAvoidingView>

      <Pressable
        style={[styles.closeBtn, { top: insets.top + 8 }]}
        onPress={() => router.back()}
        hitSlop={12}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>
    </View>
  );
}

function MacroPill({
  label,
  value,
  unit,
  color,
  onMinus,
  onPlus,
}: {
  label: string;
  value: string;
  unit: string;
  color: string;
  onMinus: () => void;
  onPlus: () => void;
}) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillLabel}>{label}</Text>
      <View style={styles.pillValueRow}>
        <Pressable onPress={onMinus} hitSlop={8}>
          <Text style={[styles.pillStep, { color }]}>−</Text>
        </Pressable>
        <Text style={styles.pillValue}>
          {value}
          {unit}
        </Text>
        <Pressable onPress={onPlus} hitSlop={8}>
          <Text style={[styles.pillStep, { color }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Design.colors.text,
  },
  heroImage: {
    width: '100%',
    height: '38%',
    minHeight: 260,
  },
  heroPlaceholder: {
    backgroundColor: '#1a1a1a',
  },
  sheetWrap: {
    flex: 1,
    marginTop: -28,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: Design.radius.xl,
    borderTopRightRadius: Design.radius.xl,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Design.colors.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  titleRow: {
    marginBottom: 12,
  },
  nameInput: {
    fontSize: 18,
    fontWeight: '700',
    color: Design.colors.text,
    paddingVertical: 4,
  },
  calorieHero: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  flame: { fontSize: 28 },
  calorieBig: {
    fontSize: 40,
    fontWeight: '800',
    color: Design.colors.text,
    letterSpacing: -1,
  },
  calorieUnit: {
    fontSize: 16,
    fontWeight: '600',
    color: Design.colors.textSecondary,
    flex: 1,
  },
  calorieStepper: {
    flexDirection: 'row',
    gap: 8,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Design.colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 20,
    fontWeight: '600',
    color: Design.colors.text,
  },
  macroPills: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  pill: {
    flex: 1,
    backgroundColor: Design.colors.background,
    borderRadius: Design.radius.md,
    padding: 10,
    alignItems: 'center',
  },
  pillLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Design.colors.textSecondary,
    marginBottom: 6,
  },
  pillValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pillValue: {
    fontSize: 14,
    fontWeight: '800',
    color: Design.colors.text,
    minWidth: 36,
    textAlign: 'center',
  },
  pillStep: {
    fontSize: 16,
    fontWeight: '700',
  },
  mealTypes: {
    gap: 8,
    marginBottom: 20,
  },
  mealChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Design.radius.pill,
    backgroundColor: Design.colors.background,
    borderWidth: 1,
    borderColor: Design.colors.border,
  },
  mealChipOn: {
    backgroundColor: Design.colors.primary,
    borderColor: Design.colors.primary,
  },
  mealChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Design.colors.text,
    textTransform: 'capitalize',
  },
  mealChipTextOn: {
    color: Design.colors.primaryText,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 'auto',
  },
  fixBtn: {
    flex: 1,
  },
  doneBtn: {
    flex: 1.2,
  },
  closeBtn: {
    position: 'absolute',
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
