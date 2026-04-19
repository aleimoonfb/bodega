import { Stack } from 'expo-router';
import { Colors } from '@/constants/colors';

export default function PlasticsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: Colors.textInverse,
        headerTitleStyle: { fontWeight: '800', fontSize: 18 },
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Plásticos' }} />
      <Stack.Screen name="blocks/index" options={{ title: 'Bloques' }} />
      <Stack.Screen name="blocks/new" options={{ title: 'Nuevo Bloque' }} />
      <Stack.Screen name="blocks/[blockId]/index" options={{ title: 'Naves del Bloque' }} />
      <Stack.Screen name="blocks/[blockId]/new-nave" options={{ title: 'Nueva Nave' }} />
      <Stack.Screen name="blocks/[blockId]/[naveId]" options={{ title: 'Nave' }} />
      <Stack.Screen name="rolls/index" options={{ title: 'Inventario de Rollos' }} />
      <Stack.Screen name="rolls/new" options={{ title: 'Nuevo Rollo' }} />
      <Stack.Screen name="replace" options={{ title: 'Reemplazo de Plástico' }} />
    </Stack>
  );
}
