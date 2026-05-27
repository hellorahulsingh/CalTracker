import type { Macros } from '@/types/nutrition';

/** Mock AI food analysis — swap for a real vision API later. */
const MOCK_FOODS: { name: string; macros: Macros }[] = [
  { name: 'Grilled chicken bowl', macros: { calories: 520, protein: 42, carbs: 38, fat: 18 } },
  { name: 'Avocado toast', macros: { calories: 340, protein: 12, carbs: 28, fat: 22 } },
  { name: 'Greek yogurt & berries', macros: { calories: 280, protein: 18, carbs: 32, fat: 8 } },
  { name: 'Pasta with marinara', macros: { calories: 610, protein: 18, carbs: 88, fat: 16 } },
  { name: 'Salmon & rice', macros: { calories: 580, protein: 38, carbs: 52, fat: 20 } },
  { name: 'Protein smoothie', macros: { calories: 320, protein: 28, carbs: 35, fat: 6 } },
];

export type FoodAnalysis = {
  name: string;
  macros: Macros;
  confidence: number;
};

export async function analyzeFoodImage(_imageUri: string): Promise<FoodAnalysis> {
  await new Promise((resolve) => setTimeout(resolve, 1400));
  const pick = MOCK_FOODS[Math.floor(Math.random() * MOCK_FOODS.length)];
  const variance = 0.9 + Math.random() * 0.2;
  return {
    name: pick.name,
    macros: {
      calories: Math.round(pick.macros.calories * variance),
      protein: Math.round(pick.macros.protein * variance),
      carbs: Math.round(pick.macros.carbs * variance),
      fat: Math.round(pick.macros.fat * variance),
    },
    confidence: Math.round(72 + Math.random() * 20),
  };
}
