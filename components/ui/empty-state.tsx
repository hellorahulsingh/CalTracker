import { StyleSheet, Text, View } from 'react-native';

import { SurfaceCard } from '@/components/ui/surface-card';
import { Design } from '@/constants/design';

type Props = {
  emoji?: string;
  title: string;
  message: string;
};

export function EmptyState({ emoji = '📷', title, message }: Props) {
  return (
    <SurfaceCard style={styles.card} padded>
      <View style={styles.inner}>
        <View style={styles.iconCircle}>
          <Text style={styles.emoji}>{emoji}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 4,
  },
  inner: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 12,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Design.colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emoji: { fontSize: 28 },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Design.colors.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  message: {
    ...Design.typography.caption,
    color: Design.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 260,
  },
});
