import { StyleSheet, Text, View, type ViewProps } from 'react-native';

import { Design } from '@/constants/design';

type Props = ViewProps & {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
};

export function SectionHeader({ title, subtitle, right, style, ...rest }: Props) {
  return (
    <View style={[styles.row, style]} {...rest}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: Design.spacing.stack,
    marginTop: Design.spacing.section,
  },
  copy: { flex: 1, paddingRight: 12 },
  title: {
    ...Design.typography.heading,
    color: Design.colors.text,
  },
  subtitle: {
    ...Design.typography.caption,
    color: Design.colors.textSecondary,
    marginTop: 4,
  },
});
