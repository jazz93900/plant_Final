import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Scan, CloudSun, Bot, Headphones } from 'lucide-react-native';

import { AppProvider, useApp } from './src/context/AppContext';
import { I18nProvider, useTranslation } from './src/i18n/I18nContext';
import GardenBackground from './src/components/GardenBackground';
import { mapRouteToScene } from './src/components/garden/gardenTokens';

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
    <ScanStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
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
      screenOptions={({ route, navigation }) => ({
        headerShown: false,
        sceneStyle: {
          backgroundColor: 'transparent',
          display: navigation.isFocused() ? 'flex' : 'none',
        },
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

function getActiveRouteName(state) {
  if (!state || !state.routes || state.routes.length === 0) return 'Splash';
  const route = state.routes[state.index ?? 0];
  if (route.state) {
    return getActiveRouteName(route.state);
  }
  return route.name;
}

function RootNavigator() {
  const {
    hydrated,
    user,
    hasCompletedQuestionnaire,
    themeMode,
    weatherData,
    weatherRisk,
    diagnosisResults,
    agribotState,
    mascotVariant,
  } = useApp();

  const navRef = useRef(null);
  const [activeRoute, setActiveRoute] = useState(null);

  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        background: 'transparent',
      },
    }),
    []
  );

  if (!hydrated) return null;

  const initialRoute = !user
    ? 'Splash'
    : hasCompletedQuestionnaire
    ? 'MainTabs'
    : 'Questionnaire';

  const resolvedRoute = activeRoute || (!user ? 'Splash' : hasCompletedQuestionnaire ? 'Scanner' : 'Questionnaire');
  const scene = mapRouteToScene(resolvedRoute);

  return (
    <View style={{ flex: 1 }}>
      <GardenBackground
        theme={themeMode}
        scene={scene}
        weatherData={weatherData}
        weatherRisk={weatherRisk}
        diagnosisResults={diagnosisResults}
        agribotState={agribotState}
        mascotVariant={mascotVariant}
      />
      <NavigationContainer
        ref={navRef}
        theme={navTheme}
        onReady={() => {
          const name = navRef.current?.getCurrentRoute?.()?.name;
          if (name) setActiveRoute(name);
        }}
        onStateChange={(state) => {
          const name = getActiveRouteName(state);
          if (name) setActiveRoute(name);
        }}
      >
        <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
        <RootStack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}
        >
          <RootStack.Screen name="Splash" component={SplashScreen} />
          <RootStack.Screen name="Login" component={LoginScreen} />
          <RootStack.Screen name="Questionnaire" component={ProfileQuestionnaireScreen} />
          <RootStack.Screen name="MainTabs" component={MainTabNavigator} />
        </RootStack.Navigator>
      </NavigationContainer>
    </View>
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
