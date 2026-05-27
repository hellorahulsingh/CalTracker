import { useState } from 'react';
import {
  InputAccessoryView,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/ui/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Design } from '@/constants/design';
import { useApp } from '@/contexts/app-context';
import { requestNotificationPermissions } from '@/lib/notifications';
import type { DailyGoals } from '@/types/nutrition';
import { DEFAULT_DAILY_GOALS } from '@/types/nutrition';

const STEPS = ['welcome', 'goals'] as const;
type Step = (typeof STEPS)[number];

const GOALS_KEYBOARD_ACCESSORY_ID = 'onboarding-goals-keyboard';

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const tint = Design.colors.primary;
  const [step, setStep] = useState<Step>('welcome');
  const [goals, setGoals] = useState<DailyGoals>({ ...DEFAULT_DAILY_GOALS });

  const updateGoal = (key: keyof DailyGoals, value: string) => {
    const digits = value.replace(/\D/g, '');
    const n = digits === '' ? 0 : Math.max(0, parseInt(digits, 10));
    setGoals((prev) => ({ ...prev, [key]: n }));
  };

  const finish = async () => {
    Keyboard.dismiss();
    await completeOnboarding(goals);
    await requestNotificationPermissions();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
        <ThemedView style={styles.container}>
          <View style={styles.steps}>
            {STEPS.map((s, i) => (
              <View
                key={s}
                style={[styles.dot, STEPS.indexOf(step) >= i && { backgroundColor: tint }]}
              />
            ))}
          </View>

          {step === 'welcome' && (
            <View style={styles.content}>
              <View style={styles.heroWrap}>
                <ThemedText style={styles.hero}>🥗</ThemedText>
              </View>
              <ThemedText type="title">Track calories with AI</ThemedText>
              <ThemedText style={styles.desc}>
                Snap a photo of your meal, get instant calorie and macro estimates, and hit your
                daily goals with satisfying feedback every time you log.
              </ThemedText>
              <PrimaryButton label="Set my goals" onPress={() => setStep('goals')} />
            </View>
          )}

          {step === 'goals' && (
            <>
              {Platform.OS === 'ios' ? (
                <InputAccessoryView nativeID={GOALS_KEYBOARD_ACCESSORY_ID}>
                  <View style={styles.accessoryBar}>
                    <Pressable onPress={() => Keyboard.dismiss()} hitSlop={12}>
                      <ThemedText style={[styles.accessoryDone, { color: tint }]}>Done</ThemedText>
                    </Pressable>
                  </View>
                </InputAccessoryView>
              ) : null}

              <ScrollView
                style={styles.flex}
                contentContainerStyle={styles.goalsScroll}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}>
                <View>
                  <ThemedText type="subtitle">Daily targets</ThemedText>
                  <ThemedText style={styles.desc}>Adjust anytime in settings.</ThemedText>

                  <GoalField
                    label="Calories (kcal)"
                    value={goals.calories === 0 ? '' : String(goals.calories)}
                    onChange={(v) => updateGoal('calories', v)}
                    tint={tint}
                    accessoryId={GOALS_KEYBOARD_ACCESSORY_ID}
                    onSubmit={() => Keyboard.dismiss()}
                  />
                  <GoalField
                    label="Protein (g)"
                    value={goals.protein === 0 ? '' : String(goals.protein)}
                    onChange={(v) => updateGoal('protein', v)}
                    tint={tint}
                    accessoryId={GOALS_KEYBOARD_ACCESSORY_ID}
                    onSubmit={() => Keyboard.dismiss()}
                  />
                  <GoalField
                    label="Carbs (g)"
                    value={goals.carbs === 0 ? '' : String(goals.carbs)}
                    onChange={(v) => updateGoal('carbs', v)}
                    tint={tint}
                    accessoryId={GOALS_KEYBOARD_ACCESSORY_ID}
                    onSubmit={() => Keyboard.dismiss()}
                  />
                  <GoalField
                    label="Fat (g)"
                    value={goals.fat === 0 ? '' : String(goals.fat)}
                    onChange={(v) => updateGoal('fat', v)}
                    tint={tint}
                    accessoryId={GOALS_KEYBOARD_ACCESSORY_ID}
                    onSubmit={() => Keyboard.dismiss()}
                    isLast
                  />

                  {Platform.OS === 'android' ? (
                    <Pressable onPress={() => Keyboard.dismiss()} style={styles.dismissKeyboard}>
                      <ThemedText style={{ color: tint, fontWeight: '600' }}>Hide keyboard</ThemedText>
                    </Pressable>
                  ) : (
                    <ThemedText style={styles.keyboardHint}>
                      Tap Done above the keyboard when finished
                    </ThemedText>
                  )}
                </View>

                <PrimaryButton label="Start tracking" onPress={finish} style={styles.primaryBtnGoals} />
              </ScrollView>
            </>
          )}
        </ThemedView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function GoalField({
  label,
  value,
  onChange,
  tint,
  accessoryId,
  onSubmit,
  isLast,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  tint: string;
  accessoryId: string;
  onSubmit: () => void;
  isLast?: boolean;
}) {
  return (
    <View style={styles.goalRow}>
      <ThemedText style={styles.goalLabel}>{label}</ThemedText>
      <TextInput
        style={[styles.goalInput, { borderColor: tint, color: '#111' }]}
        value={value}
        onChangeText={onChange}
        keyboardType={Platform.OS === 'ios' ? 'number-pad' : 'numeric'}
        inputAccessoryViewID={Platform.OS === 'ios' ? accessoryId : undefined}
        returnKeyType={isLast ? 'done' : 'next'}
        blurOnSubmit
        onSubmitEditing={onSubmit}
        placeholder="0"
        placeholderTextColor="#94a3b8"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Design.colors.background },
  flex: { flex: 1 },
  container: { flex: 1, padding: 24 },
  steps: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(128,128,128,0.3)',
  },
  content: { flex: 1 },
  goalsScroll: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  dismissKeyboard: {
    alignSelf: 'center',
    paddingVertical: 12,
    marginBottom: 4,
  },
  keyboardHint: {
    textAlign: 'center',
    fontSize: 13,
    opacity: 0.5,
    marginBottom: 8,
  },
  heroWrap: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 72,
    paddingTop: 4,
    marginBottom: 16,
  },
  hero: {
    fontSize: 56,
    lineHeight: 68,
    textAlign: 'center',
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : null),
  },
  desc: { opacity: 0.65, lineHeight: 22, marginBottom: 20, marginTop: 8 },
  primaryBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  primaryBtnGoals: {
    marginTop: 24,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 17 },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  goalLabel: { flex: 1, fontSize: 16, marginRight: 12 },
  goalInput: {
    width: 100,
    textAlign: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 10,
    fontSize: 16,
    backgroundColor: '#f8fafc',
  },
  accessoryBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(128,128,128,0.35)',
    backgroundColor: '#f1f5f9',
  },
  accessoryDone: {
    fontSize: 17,
    fontWeight: '600',
  },
});
