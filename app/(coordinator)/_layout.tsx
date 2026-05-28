import { Stack } from 'expo-router';
import { Colors } from '@/constants/colors';

export default function CoordinatorLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.bg },
      }}
    >
      <Stack.Screen name="map" />
      <Stack.Screen name="fleet" />
      <Stack.Screen name="log" />
    </Stack>
  );
}
