import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Design } from '@/constants/design';
import { IconSymbol } from '@/components/ui/icon-symbol';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

type Props = {
  streak?: number;
};

export function AppHeader({ streak = 0 }: Props) {
  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Text style={styles.logoEmoji}>🥗</Text>
          </View>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.title}>Cal Tracker</Text>
          </View>
        </View>

        <View style={styles.actions}>
          {streak > 0 ? (
            <View style={styles.streakPill}>
              <Text style={styles.streakIcon}>🔥</Text>
              <Text style={styles.streakText}>{streak}</Text>
            </View>
          ) : null}
          <Link href="/settings" asChild>
            <Pressable style={styles.iconBtn} hitSlop={10}>
              <IconSymbol name="gearshape.fill" size={20} color={Design.colors.text} />
            </Pressable>
          </Link>
        </View>
      </View>
      <Text style={styles.date}>{dateLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: Design.spacing.stack,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Design.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Design.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Design.shadow.card,
  },
  logoEmoji: { fontSize: 22 },
  greeting: {
    ...Design.typography.eyebrow,
    color: Design.colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Design.colors.text,
    letterSpacing: -0.5,
  },
  date: {
    ...Design.typography.caption,
    color: Design.colors.textSecondary,
    marginTop: 10,
    marginLeft: 56,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Design.radius.pill,
  },
  streakIcon: { fontSize: 14 },
  streakText: {
    fontSize: 14,
    fontWeight: '800',
    color: Design.colors.text,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Design.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Design.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Design.shadow.card,
  },
});
