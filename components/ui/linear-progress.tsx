import { StyleSheet, View, type ViewStyle } from 'react-native';

import { Design } from '@/constants/design';

type Props = {
  progress: number;
  color?: string;
  trackColor?: string;
  height?: number;
  style?: ViewStyle;
};

export function LinearProgress({
  progress,
  color = Design.colors.primary,
  trackColor = Design.colors.caloriesTrack,
  height = 6,
  style,
}: Props) {
  const clamped = Math.min(Math.max(progress, 0), 1);

  return (
    <View
      style={[
        styles.track,
        { height, backgroundColor: trackColor, borderRadius: height / 2 },
        style,
      ]}>
      <View
        style={[
          styles.fill,
          {
            width: `${clamped * 100}%`,
            backgroundColor: color,
            borderRadius: height / 2,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
