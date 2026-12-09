import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_API_BASE_URL,
  calculateAgroWeatherRisk,
  checkBackendHealth,
  diagnoseLeafSpecimen,
  fetchAgroWeather,
  fetchSupportTickets,
} from '../config/api';
import { LIGHT_THEME, DARK_THEME } from '../theme';

const AppContext = createContext(null);

const KEY_USER = 'agrivision_user';
const KEY_PROFILE = 'agrivision_gardening_profile';
const KEY_THEME = 'agrivision_theme';
const KEY_API_URL = 'agrivision_api_url';
const KEY_MASCOT = 'agrivision_mascot';

export function AppProvider({ children }) {
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState(null);
  const [gardeningProfile, setGardeningProfile] = useState(null);
  const [apiBaseUrl, setApiBaseUrlState] = useState(DEFAULT_API_BASE_URL);
  const [themeMode, setThemeMode] = useState('light');
  const [mascotVariant, setMascotVariantState] = useState('mr');
  const [agribotState, setAgribotState] = useState('idle');

  // Scan & Triage
  const [scanSpecimen, setScanSpecimen] = useState(null); // { uri, quality }
  const [triageData, setTriageData] = useState({
    duration: '2 to 3 days ago',
    spread: 'Isolated to one leaf',
    care: 'No recent inputs',
    part: 'Lower older leaves',
    notes: '',
  });

  // Diagnosis
  const [diagnosisResults, setDiagnosisResults] = useState(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosisError, setDiagnosisError] = useState(null);

  // Weather
  const [weatherData, setWeatherData] = useState(null);
  const [weatherRisk, setWeatherRisk] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [locationLabel, setLocationLabel] = useState('Pune, Maharashtra (Default)');

  // Backend status & Tickets
  const [backendOnline, setBackendOnline] = useState(null);
  const [tickets, setTickets] = useState([
    {
      id: 'AGRI-2026-1042',
      date: 'Today, 10:15 AM',
      disease: 'Tomato Late Blight',
      severity: 'Critical',
      status: 'In Review by Pathologist',
      urgency: 'Critical',
      crop: 'Tomato',
      location: 'Pune District, Maharashtra',
      notes: 'Water-soaked brown lesions rapidly spreading across lower foliage after continuous rain.',
    },
  ]);

  // Hydrate persisted state from AsyncStorage
  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(KEY_USER),
      AsyncStorage.getItem(KEY_PROFILE),
      AsyncStorage.getItem(KEY_THEME),
      AsyncStorage.getItem(KEY_API_URL),
      AsyncStorage.getItem(KEY_MASCOT),
    ])
      .then(([uRaw, pRaw, tRaw, urlRaw, mRaw]) => {
        if (uRaw) setUser(JSON.parse(uRaw));
        if (pRaw) setGardeningProfile(JSON.parse(pRaw));
        if (tRaw === 'dark' || tRaw === 'light') setThemeMode(tRaw);
        if (urlRaw && urlRaw.startsWith('http')) setApiBaseUrlState(urlRaw);
        if (mRaw === 'mr' || mRaw === 'ms') setMascotVariantState(mRaw);
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  const setApiBaseUrl = useCallback((newUrl) => {
    const cleaned = (newUrl || '').trim().replace(/\/+$/, '');
    if (!cleaned) return;
    setApiBaseUrlState(cleaned);
    AsyncStorage.setItem(KEY_API_URL, cleaned).catch(() => {});
  }, []);

  const resetApiBaseUrl = useCallback(() => {
    setApiBaseUrlState(DEFAULT_API_BASE_URL);
    AsyncStorage.removeItem(KEY_API_URL).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem(KEY_THEME, next).catch(() => {});
      return next;
    });
  }, []);

  const setMascotVariant = useCallback((variant) => {
    const next = variant === 'ms' ? 'ms' : 'mr';
    setMascotVariantState(next);
    AsyncStorage.setItem(KEY_MASCOT, next).catch(() => {});
  }, []);

  const probeBackend = useCallback(async () => {
    const ok = await checkBackendHealth(apiBaseUrl);
    setBackendOnline(ok);
    if (ok) {
      const serverTickets = await fetchSupportTickets(apiBaseUrl);
      if (Array.isArray(serverTickets) && serverTickets.length > 0) {
        setTickets(serverTickets);
      }
    }
    return ok;
  }, [apiBaseUrl]);

  useEffect(() => {
    if (!hydrated) return;
    probeBackend();
  }, [hydrated, probeBackend]);

  const loadWeather = useCallback(async (lat = 18.5204, lon = 73.8567, label = 'Pune, Maharashtra') => {
    setWeatherLoading(true);
    try {
      const data = await fetchAgroWeather(lat, lon);
      const risk = calculateAgroWeatherRisk(data);
      setWeatherData(data);
      setWeatherRisk(risk);
      setLocationLabel(label);
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  // Auth helpers
  const login = async (email, password) => {
    if (!email || !email.includes('@')) throw new Error('Please enter a valid email address.');
    if (!password || password.length < 8) throw new Error('Password must be at least 8 characters.');
    const profile = {
      id: `user_${Date.now()}`,
      name: email.split('@')[0],
      email,
    };
    setUser(profile);
    await AsyncStorage.setItem(KEY_USER, JSON.stringify(profile));
    return profile;
  };

  const register = async (name, email, password) => {
    if (!name || name.trim().length < 2) throw new Error('Please enter your full name.');
    if (!email || !email.includes('@')) throw new Error('Please enter a valid email address.');
    if (!password || password.length < 8) throw new Error('Password must be at least 8 characters.');
    const profile = {
      id: `user_${Date.now()}`,
      name: name.trim(),
      email,
    };
    setUser(profile);
    await AsyncStorage.setItem(KEY_USER, JSON.stringify(profile));
    return profile;
  };

  const loginDemo = async () => {
    const demo = {
      id: 'demo_farmer',
      name: 'Ramesh Patel (Demo)',
      email: 'demo@agrivision.ai',
      isDemo: true,
    };
    setUser(demo);
    await AsyncStorage.setItem(KEY_USER, JSON.stringify(demo));
    return demo;
  };

  const logout = async () => {
    setUser(null);
    setScanSpecimen(null);
    setDiagnosisResults(null);
    await AsyncStorage.removeItem(KEY_USER);
  };

  const saveProfile = async (answers) => {
    const profile = {
      ...answers,
      completed: true,
      completedAt: new Date().toISOString(),
    };
    setGardeningProfile(profile);
    await AsyncStorage.setItem(KEY_PROFILE, JSON.stringify(profile));
    return profile;
  };

  const executeDiagnosis = async (updatedTriage) => {
    if (!scanSpecimen?.uri) {
      throw new Error('No leaf specimen selected to analyze.');
    }
    setIsDiagnosing(true);
    setDiagnosisError(null);
    try {
      const activeTriage = updatedTriage || triageData;
      const res = await diagnoseLeafSpecimen({
        uri: scanSpecimen.uri,
        base64Data: scanSpecimen.base64Data || null,
        apiBaseUrl,
        triageAnswers: activeTriage,
        gardeningProfile: gardeningProfile || {},
        includeHeatmap: true,
        segMethod: 'none',
      });
      setDiagnosisResults(res);
      return res;
    } catch (err) {
      setDiagnosisError(err.message || 'Diagnostic analysis failed.');
      throw err;
    } finally {
      setIsDiagnosing(false);
    }
  };

  const clearScan = () => {
    setScanSpecimen(null);
    setDiagnosisResults(null);
    setDiagnosisError(null);
  };

  const addTicket = useCallback((newTicket) => {
    if (!newTicket) return;
    setTickets((prev) => [newTicket, ...prev.filter((t) => t.id !== newTicket.id)]);
  }, []);

  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

  return (
    <AppContext.Provider
      value={{
        hydrated,
        user,
        login,
        register,
        loginDemo,
        logout,
        gardeningProfile,
        saveProfile,
        hasCompletedQuestionnaire: Boolean(gardeningProfile?.completed),
        apiBaseUrl,
        setApiBaseUrl,
        resetApiBaseUrl,
        backendOnline,
        probeBackend,
        scanSpecimen,
        setScanSpecimen,
        clearScan,
        triageData,
        setTriageData,
        diagnosisResults,
        isDiagnosing,
        diagnosisError,
        executeDiagnosis,
        weatherData,
        weatherRisk,
        weatherLoading,
        locationLabel,
        loadWeather,
        tickets,
        addTicket,
        theme,
        themeMode,
        toggleTheme,
        mascotVariant,
        setMascotVariant,
        agribotState,
        setAgribotState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
}
