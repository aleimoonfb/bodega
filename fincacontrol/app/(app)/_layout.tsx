import React from 'react';
import { Tabs } from 'expo-router';
import { Platform, Text } from 'react-native';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/auth/AuthContext';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    tools: '🔧',
    generators: '⚡',
    plastics: '🏗️',
    admin: '👤',
  };
  return (
    <Text style={{ fontSize: focused ? 26 : 22, opacity: focused ? 1 : 0.6 }}>
      {icons[name] ?? '?'}
    </Text>
  );
}

export default function AppLayout() {
  const { role } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.tabBar,
          borderTopColor: Colors.primaryLight,
          minHeight: 60,
        },
        tabBarActiveTintColor: Colors.tabBarActive,
        tabBarInactiveTintColor: Colors.tabBarInactive,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
      }}
    >
      <Tabs.Screen
        name="tools"
        options={{
          title: 'Herramientas',
          tabBarIcon: ({ focused }) => <TabIcon name="tools" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="generators"
        options={{
          title: 'Generadores',
          tabBarIcon: ({ focused }) => <TabIcon name="generators" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="plastics"
        options={{
          title: 'Plásticos',
          tabBarIcon: ({ focused }) => <TabIcon name="plastics" focused={focused} />,
        }}
      />
      {(role === 'ADMIN' || Platform.OS === 'web') && (
        <Tabs.Screen
          name="admin"
          options={{
            title: 'Admin',
            tabBarIcon: ({ focused }) => <TabIcon name="admin" focused={focused} />,
          }}
        />
      )}
    </Tabs>
  );
}
