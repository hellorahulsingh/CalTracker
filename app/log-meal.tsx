import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Design } from '@/constants/design';
import { analyzeFoodImage } from '@/lib/analyze-food';
import { IconSymbol } from '@/components/ui/icon-symbol';

type ScanMode = 'food' | 'barcode' | 'label';

export default function LogMealScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<ScanMode>('food');
  const [analyzing, setAnalyzing] = useState(false);

  const pickImage = async (useCamera: boolean) => {
    const permission = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) return;

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: false })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8, allowsEditing: false });

    if (result.canceled || !result.assets[0]) return;

    const uri = result.assets[0].uri;
    setAnalyzing(true);

    try {
      const analysis = await analyzeFoodImage(uri);
      router.replace({
        pathname: '/review-meal',
        params: {
          imageUri: uri,
          name: analysis.name,
          calories: String(analysis.macros.calories),
          protein: String(analysis.macros.protein),
          carbs: String(analysis.macros.carbs),
          fat: String(analysis.macros.fat),
          confidence: String(analysis.confidence),
        },
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const MODES: { id: ScanMode; label: string }[] = [
    { id: 'food', label: 'Scan Food' },
    { id: 'barcode', label: 'Barcode' },
    { id: 'label', label: 'Food Label' },
  ];

  return (
    <View style={styles.safe}>
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconCircle} hitSlop={12}>
          <IconSymbol name="xmark" size={22} color="#fff" />
        </Pressable>
        <Pressable style={styles.iconCircle} hitSlop={12}>
          <Text style={styles.helpText}>?</Text>
        </Pressable>
      </View>

      <View style={styles.viewfinder}>
        <View style={styles.scanFrame}>
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
        </View>
        <Text style={styles.hint}>Center your meal in the frame</Text>

        {analyzing ? (
          <View style={styles.analyzing}>
            <ActivityIndicator color="#fff" size="large" />
            <Text style={styles.analyzingText}>Analyzing…</Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.modeRow}>
          {MODES.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => setMode(m.id)}
              style={[styles.modeChip, mode === m.id && styles.modeChipOn]}>
              <Text style={[styles.modeText, mode === m.id && styles.modeTextOn]}>{m.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.controls}>
          <Pressable style={styles.sideBtn} onPress={() => pickImage(false)} disabled={analyzing}>
            <IconSymbol name="paperplane.fill" size={22} color="#fff" />
          </Pressable>

          <Pressable
            style={styles.shutter}
            onPress={() => pickImage(true)}
            disabled={analyzing}
          />

          <Pressable style={styles.sideBtn} onPress={() => pickImage(false)} disabled={analyzing}>
            <Text style={styles.galleryEmoji}>🖼️</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const CORNER = 24;
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Design.colors.cameraBg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
    zIndex: 10,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Design.colors.cameraOverlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  viewfinder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  scanFrame: {
    width: '100%',
    aspectRatio: 1,
    maxWidth: 320,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: '#fff',
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 8,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 8,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 8,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 8,
  },
  hint: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 15,
    marginTop: 24,
    fontWeight: '500',
  },
  analyzing: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  analyzingText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  bottom: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  modeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  modeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Design.radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  modeChipOn: {
    backgroundColor: '#fff',
  },
  modeText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '600',
  },
  modeTextOn: {
    color: Design.colors.text,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  sideBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Design.colors.cameraOverlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fff',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  galleryEmoji: { fontSize: 22 },
});
