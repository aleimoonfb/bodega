import { Stack } from 'expo-router';
import { Colors } from '@/constants/colors';

export default function ToolsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: Colors.textInverse,
        headerTitleStyle: { fontWeight: '800', fontSize: 18 },
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Herramientas' }} />
      <Stack.Screen name="new" options={{ title: 'Nueva Herramienta' }} />
      <Stack.Screen name="[id]" options={{ title: 'Detalle' }} />
      <Stack.Screen name="loan" options={{ title: 'Registrar Préstamo' }} />
      <Stack.Screen name="return" options={{ title: 'Registrar Devolución' }} />
    </Stack>
  );
}
