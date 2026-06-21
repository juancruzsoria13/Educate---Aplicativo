import React, { createContext, useContext, useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { getToken, removeToken, getUserFromToken } from './src/services/storageService';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import SubjectsScreen from './src/screens/SubjectsScreen';
import UsersScreen from './src/screens/UsersScreen';

// ── Contexto de autenticación global ──────────────────────────────────────────
export const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const NAV_OPTS = {
  headerStyle:           { backgroundColor: '#0A1A2F' },
  headerTintColor:       '#fff',
  headerTitleStyle:      { fontWeight: '700' },
  tabBarStyle:           { backgroundColor: '#0A1A2F', borderTopColor: '#162850', height: 60, paddingBottom: 8 },
  tabBarActiveTintColor:   '#3b82f6',
  tabBarInactiveTintColor: 'rgba(255,255,255,0.4)',
  tabBarLabelStyle:      { fontSize: 12, fontWeight: '600' },
};

function TabIcons({ route, focused, color }) {
  const icons = { Home: '🏠', Materias: '📚', Usuarios: '👥' };
  const icon  = icons[route.name] || '●';
  return <View style={{ opacity: focused ? 1 : 0.5 }}><Text style={{ fontSize: 20 }}>{icon}</Text></View>;
}

// Necesita Text para los íconos
import { Text } from 'react-native';

function MainTabs() {
  const { user } = useAuth();
  const canSeeUsers = user?.role === 'admin' || user?.role === 'teacher';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...NAV_OPTS,
        tabBarIcon: (props) => <TabIcons route={route} {...props} />,
      })}
    >
      <Tab.Screen name="Home"     component={HomeScreen}     options={{ title: 'Inicio' }} />
      <Tab.Screen name="Materias" component={SubjectsScreen} options={{ title: 'Materias' }} />
      {canSeeUsers && (
        <Tab.Screen name="Usuarios" component={UsersScreen} options={{ title: 'Usuarios' }} />
      )}
    </Tab.Navigator>
  );
}

// ── App principal ─────────────────────────────────────────────────────────────
export default function App() {
  const [auth, setAuth] = useState({ token: null, user: null, ready: false });

  useEffect(() => {
    getToken().then(token => {
      const user = token ? getUserFromToken(token) : null;
      setAuth({ token, user, ready: true });
    });
  }, []);

  const signIn = (token) => {
    const user = getUserFromToken(token);
    setAuth({ token, user, ready: true });
  };

  const signOut = async () => {
    await removeToken();
    setAuth({ token: null, user: null, ready: true });
  };

  if (!auth.ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A1A2F' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={{ token: auth.token, user: auth.user, signIn, signOut }}>
      <NavigationContainer>
        <StatusBar style="light" backgroundColor="#0A1A2F" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {auth.token ? (
            <Stack.Screen name="Main" component={MainTabs} />
          ) : (
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
}
