import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Design } from '@/constants/design';
import { formatDisplayDate } from '@/lib/date-utils';

type Props = {
  dateKey: string;
  onBackToToday: () => void;
};

export function DateViewBanner({ dateKey, onBackToToday }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Viewing {formatDisplayDate(dateKey)}</Text>
      <Pressable onPress={onBackToToday} hitSlop={8}>
        <Text style={styles.action}>Back to today</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Design.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Design.colors.border,
    borderRadius: Design.radius.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: Design.spacing.stack,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Design.colors.text,
  },
  action: {
    fontSize: 14,
    fontWeight: '700',
    color: Design.colors.text,
    textDecorationLine: 'underline',
  },
});
