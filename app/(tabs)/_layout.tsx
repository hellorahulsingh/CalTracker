import { Tabs } from 'expo-router';

import { CalTabBar } from '@/components/navigation/cal-tab-bar';
import { Design } from '@/constants/design';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CalTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: Design.colors.surface },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
        }}
      />
    </Tabs>
  );
}
