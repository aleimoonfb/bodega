import { Stack } from 'expo-router';
import { Colors } from '@/constants/colors';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primaryDark },
        headerTintColor: Colors.textInverse,
        headerTitleStyle: { fontWeight: '800', fontSize: 18 },
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Administración' }} />
      <Stack.Screen name="users" options={{ title: 'Gestión de Usuarios' }} />
      <Stack.Screen name="workers" options={{ title: 'Catálogo de Trabajadores' }} />
    </Stack>
  );
}
