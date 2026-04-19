import { Stack } from 'expo-router';
import { Colors } from '@/constants/colors';

export default function GeneratorsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: Colors.textInverse,
        headerTitleStyle: { fontWeight: '800', fontSize: 18 },
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Generadores' }} />
      <Stack.Screen name="new" options={{ title: 'Nuevo Generador' }} />
      <Stack.Screen name="[id]" options={{ title: 'Detalle Generador' }} />
      <Stack.Screen
        name="start"
        options={{ title: 'Encender Generador', headerShown: false }}
      />
      <Stack.Screen
        name="stop"
        options={{ title: 'Apagar Generador', headerShown: false }}
      />
    </Stack>
  );
}
