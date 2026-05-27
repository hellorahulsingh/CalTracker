import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Image as RNImage, StyleSheet, View, type ViewStyle } from 'react-native';

type Props = {
  uri: string;
  style?: ViewStyle;
};

/**
 * Shows the full food photo without cropping. Container height follows image aspect ratio.
 */
export function FoodPhoto({ uri, style }: Props) {
  const [aspectRatio, setAspectRatio] = useState(3 / 4);

  useEffect(() => {
    let cancelled = false;

    RNImage.getSize(
      uri,
      (width, height) => {
        if (!cancelled && width > 0 && height > 0) {
          setAspectRatio(width / height);
        }
      },
      () => {
        // Keep default aspect ratio if size lookup fails
      },
    );

    return () => {
      cancelled = true;
    };
  }, [uri]);

  return (
    <View style={[styles.wrap, style]}>
      <Image
        source={{ uri }}
        style={[styles.image, { aspectRatio }]}
        contentFit="contain"
        accessibilityLabel="Food photo"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(128,128,128,0.06)',
    borderRadius: 16,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    maxHeight: 520,
  },
});
