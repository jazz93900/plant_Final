import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Scan, CloudSun, Bot, Headphones } from 'lucide-react-native';

import { AppProvider, useApp } from './src/context/AppContext';
import { I18nProvider, useTranslation } from './src/i18n/I18nContext';

import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import ProfileQuestionnaireScreen from './src/screens/ProfileQuestionnaireScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import TriageScreen from './src/screens/TriageScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import WeatherScreen from './src/screens/WeatherScreen';
import ChatScreen from './src/screens/ChatScreen';
import SupportScreen from './src/screens/SupportScreen';

const RootStack = createNativeStackNavigator();
const ScanStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function ScanNavigator() {
  return (
    <ScanStack.Navigator screenOptions={{ headerShown: false }}>
      <ScanStack.Screen name="Scanner" component={ScannerScreen} />
      <ScanStack.Screen name="Triage" component={TriageScreen} />
      <ScanStack.Screen name="Results" component={ResultsScreen} />
    </ScanStack.Navigator>
  );
}

function MainTabNavigator() {
  const { theme } = useApp();
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      initialRouteName="ScanTab"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderTopColor: theme.borderCard,
          borderTopWidth: 1,
          paddingBottom: 6,
          paddingTop: 6,
          height: 62,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarIcon: ({ color, focused }) => {
          const sz = focused ? 22 : 20;
          if (route.name === 'ScanTab') return <Scan size={sz} color={color} />;
          if (route.name === 'Weather') return <CloudSun size={sz} color={color} />;
          if (route.name === 'AgriBot') return <Bot size={sz} color={color} />;
          if (route.name === 'Support') return <Headphones size={sz} color={color} />;
          return null;
        },
      })}
    >
      <Tab.Screen name="ScanTab" component={ScanNavigator} options={{ tabBarLabel: t('nav.scan') }} />
      <Tab.Screen name="Weather" component={WeatherScreen} options={{ tabBarLabel: t('nav.weather') }} />
      <Tab.Screen name="AgriBot" component={ChatScreen} options={{ tabBarLabel: t('nav.chat') }} />
      <Tab.Screen name="Support" component={SupportScreen} options={{ tabBarLabel: t('nav.support') }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { hydrated, user, hasCompletedQuestionnaire, themeMode } = useApp();

  if (!hydrated) return null;

  const initialRoute = !user
    ? 'Splash'
    : hasCompletedQuestionnaire
    ? 'MainTabs'
    : 'Questionnaire';

  return (
    <NavigationContainer>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <RootStack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="Splash" component={SplashScreen} />
        <RootStack.Screen name="Login" component={LoginScreen} />
        <RootStack.Screen name="Questionnaire" component={ProfileQuestionnaireScreen} />
        <RootStack.Screen name="MainTabs" component={MainTabNavigator} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <AppProvider>
          <RootNavigator />
        </AppProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
