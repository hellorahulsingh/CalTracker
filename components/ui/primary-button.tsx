import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type ViewStyle,
} from 'react-native';

import { Design } from '@/constants/design';

type Props = Omit<PressableProps, 'style'> & {
  label: string;
  loading?: boolean;
  variant?: 'solid' | 'outline';
  style?: ViewStyle;
};

export function PrimaryButton({ label, loading, variant = 'solid', style, disabled, ...rest }: Props) {
  const isOutline = variant === 'outline';

  return (
    <Pressable
      style={[
        styles.btn,
        isOutline ? styles.outline : styles.solid,
        disabled && styles.pressed,
        style,
      ]}
      disabled={disabled || loading}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={isOutline ? Design.colors.text : Design.colors.primaryText} />
      ) : (
        <Text style={[styles.label, isOutline && styles.labelOutline]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 52,
    borderRadius: Design.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  solid: {
    backgroundColor: Design.colors.primary,
  },
  outline: {
    backgroundColor: Design.colors.surface,
    borderWidth: 1.5,
    borderColor: Design.colors.border,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    color: Design.colors.primaryText,
    fontSize: 17,
    fontWeight: '700',
  },
  labelOutline: {
    color: Design.colors.text,
  },
});
