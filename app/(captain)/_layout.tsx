import { Stack } from 'expo-router';
import { Colors } from '@/constants/colors';

export default function CaptainLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.bg },
      }}
    >
      <Stack.Screen name="report" />
    </Stack>
  );
}
