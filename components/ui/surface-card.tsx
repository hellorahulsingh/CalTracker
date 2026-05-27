import { StyleSheet, View, type ViewProps } from 'react-native';

import { Design } from '@/constants/design';

type Props = ViewProps & {
  padded?: boolean;
  elevated?: boolean;
};

export function SurfaceCard({
  style,
  children,
  padded = true,
  elevated = false,
  ...rest
}: Props) {
  return (
    <View
      style={[
        styles.card,
        elevated && Design.shadow.cardHover,
        padded && styles.padded,
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Design.colors.surface,
    borderRadius: Design.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Design.colors.border,
    overflow: 'hidden',
    ...Design.shadow.card,
  },
  padded: {
    padding: Design.spacing.card,
  },
});
