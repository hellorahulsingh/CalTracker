import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useApp } from '@/contexts/app-context';
import { useAuth } from '@/contexts/auth-context';
import { useNutrition } from '@/contexts/nutrition-context';
import { scheduleMealReminders } from '@/lib/notifications';

export default function SettingsScreen() {
  const { notifications, rewards, updateNotifications, updateRewards, resetAll } = useApp();
  const { user, signOut } = useAuth();
  const { goals, setGoals, loggingStreak } = useNutrition();

  const onNotificationsToggle = async (enabled: boolean) => {
    updateNotifications({ enabled });
    await scheduleMealReminders({ ...notifications, enabled }, loggingStreak);
  };

  const adjustMealTime = (
    meal: 'breakfast' | 'lunch' | 'dinner',
    delta: number,
  ) => {
    const keys = {
      breakfast: { hour: 'breakfastHour' as const, minute: 'breakfastMinute' as const },
      lunch: { hour: 'lunchHour' as const, minute: 'lunchMinute' as const },
      dinner: { hour: 'dinnerHour' as const, minute: 'dinnerMinute' as const },
    };
    const key = keys[meal];
    let hour = notifications[key.hour];
    let minute = notifications[key.minute] + delta;
    if (minute >= 60) {
      minute = 0;
      hour = (hour + 1) % 24;
    }
    if (minute < 0) {
      minute = 45;
      hour = (hour + 23) % 24;
    }
    const next = { ...notifications, [key.hour]: hour, [key.minute]: minute };
    updateNotifications(next);
  };

  const formatTime = (h: number, m: number) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
  };

  const updateGoalField = (field: keyof typeof goals, value: string) => {
    const n = Math.max(0, parseInt(value, 10) || 0);
    setGoals({ ...goals, [field]: n });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <ThemedText type="defaultSemiBold" style={styles.section}>
          Daily goals
        </ThemedText>
        <GoalRow label="Calories" value={String(goals.calories)} onChange={(v) => updateGoalField('calories', v)} />
        <GoalRow label="Protein (g)" value={String(goals.protein)} onChange={(v) => updateGoalField('protein', v)} />
        <GoalRow label="Carbs (g)" value={String(goals.carbs)} onChange={(v) => updateGoalField('carbs', v)} />
        <GoalRow label="Fat (g)" value={String(goals.fat)} onChange={(v) => updateGoalField('fat', v)} />

        <ThemedText type="defaultSemiBold" style={[styles.section, styles.sectionTop]}>
          Meal reminders
        </ThemedText>
        <View style={styles.row}>
          <ThemedText style={styles.rowLabel}>Push notifications</ThemedText>
          <Switch value={notifications.enabled} onValueChange={onNotificationsToggle} />
        </View>
        <TimeRow
          label="Breakfast"
          time={formatTime(notifications.breakfastHour, notifications.breakfastMinute)}
          onAdjust={(d) => adjustMealTime('breakfast', d)}
        />
        <TimeRow
          label="Lunch"
          time={formatTime(notifications.lunchHour, notifications.lunchMinute)}
          onAdjust={(d) => adjustMealTime('lunch', d)}
        />
        <TimeRow
          label="Dinner"
          time={formatTime(notifications.dinnerHour, notifications.dinnerMinute)}
          onAdjust={(d) => adjustMealTime('dinner', d)}
        />

        <ThemedText type="defaultSemiBold" style={[styles.section, styles.sectionTop]}>
          Feedback
        </ThemedText>
        <View style={styles.row}>
          <ThemedText style={styles.rowLabel}>Sound effects</ThemedText>
          <Switch
            value={rewards.soundEnabled}
            onValueChange={(v) => updateRewards({ soundEnabled: v })}
          />
        </View>
        <View style={styles.row}>
          <ThemedText style={styles.rowLabel}>Haptic feedback</ThemedText>
          <Switch
            value={rewards.hapticsEnabled}
            onValueChange={(v) => updateRewards({ hapticsEnabled: v })}
          />
        </View>

        <ThemedText type="defaultSemiBold" style={[styles.section, styles.sectionTop]}>
          Account
        </ThemedText>
        {user?.email ? (
          <ThemedText style={styles.email}>{user.email}</ThemedText>
        ) : null}
        <TouchableOpacity activeOpacity={0.85} onPress={() => signOut()}>
          <View style={styles.signOutBtn}>
            <Text style={styles.signOutBtnText}>Sign Out</Text>
          </View>
        </TouchableOpacity>

        <ThemedText type="defaultSemiBold" style={[styles.section, styles.sectionTop]}>
          Data
        </ThemedText>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            Alert.alert(
              'Reset All Data',
              'Clears all meals, goals, and settings. Onboarding will show again.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Reset', style: 'destructive', onPress: () => resetAll() },
              ],
            );
          }}>
          <View style={styles.resetBtn}>
            <Text style={styles.resetBtnText}>Reset all data</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function GoalRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.row}>
      <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      <TextInput
        style={styles.goalInput}
        value={value}
        onChangeText={onChange}
        keyboardType="number-pad"
      />
    </View>
  );
}

function TimeRow({
  label,
  time,
  onAdjust,
}: {
  label: string;
  time: string;
  onAdjust: (delta: number) => void;
}) {
  return (
    <View style={styles.row}>
      <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      <View style={styles.timeControls}>
        <Pressable onPress={() => onAdjust(-15)} style={styles.timeBtn}>
          <ThemedText>−</ThemedText>
        </Pressable>
        <ThemedText type="defaultSemiBold" style={styles.timeValue}>
          {time}
        </ThemedText>
        <Pressable onPress={() => onAdjust(15)} style={styles.timeBtn}>
          <ThemedText>+</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 60 },
  section: { marginBottom: 8, marginTop: 8 },
  sectionTop: { marginTop: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(128,128,128,0.25)',
  },
  rowLabel: { flex: 1, marginRight: 12, fontSize: 16 },
  goalInput: {
    width: 88,
    textAlign: 'right',
    fontSize: 16,
    paddingVertical: 4,
  },
  timeControls: { flexDirection: 'row', alignItems: 'center' },
  timeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  timeValue: { minWidth: 72, textAlign: 'center' },
  resetBtn: {
    marginTop: 12,
    backgroundColor: '#dc2626',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  resetBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  email: { fontSize: 14, opacity: 0.6, marginBottom: 12 },
  signOutBtn: {
    backgroundColor: '#334155',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  signOutBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
