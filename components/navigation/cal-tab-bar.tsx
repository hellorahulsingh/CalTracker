import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Design } from '@/constants/design';
import { IconSymbol } from '@/components/ui/icon-symbol';

export function CalTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? String(options.tabBarLabel)
              : options.title ?? route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const iconName =
            route.name === 'index' ? 'house.fill' : 'chart.bar.fill';

          return (
            <Pressable key={route.key} onPress={onPress} style={styles.tab}>
              <View style={[styles.tabInner, isFocused && styles.tabInnerActive]}>
                <IconSymbol
                  name={iconName}
                  size={24}
                  color={isFocused ? Design.colors.tabActive : Design.colors.tabInactive}
                />
                <Text style={[styles.label, isFocused && styles.labelActive]}>{label}</Text>
              </View>
            </Pressable>
          );
        })}

        <Pressable
          style={styles.fab}
          onPress={() => router.push('/log-meal')}
          accessibilityLabel="Log meal">
          <IconSymbol name="plus" size={28} color={Design.colors.primaryText} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Design.colors.surface,
    borderRadius: Design.radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Design.colors.border,
    paddingVertical: 8,
    paddingHorizontal: 8,
    paddingRight: 4,
    ...Design.shadow.tabBar,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Design.radius.md,
    gap: 3,
    minWidth: 72,
  },
  tabInnerActive: {
    backgroundColor: Design.colors.borderLight,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: Design.colors.tabInactive,
  },
  labelActive: {
    color: Design.colors.tabActive,
    fontWeight: '800',
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Design.colors.fab,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
    ...Design.shadow.fab,
  },
});
