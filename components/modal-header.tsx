import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Design } from '@/constants/design';

type Props = {
  title: string;
  leftLabel?: string;
  onLeftPress: () => void;
};

export function ModalHeader({ title, leftLabel = 'Cancel', onLeftPress }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          paddingTop: Math.max(insets.top, 12),
          backgroundColor: Design.colors.surface,
          borderBottomColor: Design.colors.border,
        },
      ]}>
      <Pressable
        onPress={onLeftPress}
        hitSlop={16}
        style={styles.leftBtn}
        accessibilityRole="button"
        accessibilityLabel={leftLabel}>
        <Text style={styles.leftLabel}>{leftLabel}</Text>
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.rightSpacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 100,
    elevation: 100,
  },
  leftBtn: {
    minWidth: 80,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  leftLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: Design.colors.text,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
    fontSize: 17,
    fontWeight: '700',
    color: Design.colors.text,
  },
  rightSpacer: {
    minWidth: 80,
  },
});
