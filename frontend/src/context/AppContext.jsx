import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getCurrentUser,
  saveCurrentUser,
  clearCurrentUser,
  loginUser,
  registerUser,
  loginDemoUser,
} from '../services/auth';
import {
  diagnoseLeafSpecimen,
  fetchAgroWeather,
  calculateAgroWeatherRisk,
  checkBackendHealth,
  fetchSupportTickets,
} from '../services/api';

const AppContext = createContext(null);

const STORAGE_KEY_PROFILE = 'agrivision_gardening_profile';
const STORAGE_KEY_THEME = 'agrivision_theme';
const STORAGE_KEY_MASCOT = 'agrivision_mascot';

export function AppProvider({ children }) {
  // Authentication State
  const [user, setUser] = useState(() => getCurrentUser());

  // Gardening Profile State
  const [gardeningProfile, setGardeningProfile] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROFILE);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // Current Scan Specimen
  const [scanSpecimen, setScanSpecimen] = useState(null); // { file, previewUrl }

  // Triage Survey Data
  const [triageData, setTriageData] = useState({
    duration: '2 to 3 days ago',
    spread: 'Isolated to one leaf',
    care: 'No recent inputs',
    part: 'Lower older leaves',
    notes: '',
  });

  // Diagnostic Results
  const [diagnosisResults, setDiagnosisResults] = useState(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosisError, setDiagnosisError] = useState(null);

  // Weather & Risk State
  const [weatherData, setWeatherData] = useState(null);
  const [weatherRisk, setWeatherRisk] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [locationLabel, setLocationLabel] = useState('Pune, Maharashtra (Default)');

  // Backend Health
  const [backendOnline, setBackendOnline] = useState(null);

  // Support Tickets (synced with backend + AgriBot)
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    fetchSupportTickets().then((list) => {
      if (Array.isArray(list)) setTickets(list);
    });
  }, []);

  const addTicket = useCallback((ticket) => {
    if (!ticket) return;
    setTickets((prev) => [ticket, ...prev.filter((item) => item.id !== ticket.id)]);
  }, []);

  // Theme State
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  });

  // AgriBot Mascot State ('mr' | 'ms' & live animation state)
  const [mascotVariant, setMascotVariantState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MASCOT);
      return saved === 'ms' ? 'ms' : 'mr';
    } catch {
      return 'mr';
    }
  });
  const [agribotState, setAgribotState] = useState('idle');

  const setMascotVariant = useCallback((variant) => {
    const next = variant === 'ms' ? 'ms' : 'mr';
    setMascotVariantState(next);
    try {
      localStorage.setItem(STORAGE_KEY_MASCOT, next);
    } catch {
      // ignore
    }
  }, []);

  // Route & Navigation State
  // Routes: 'welcome' | 'login' | 'questionnaire' | 'scan' | 'triage' | 'results' | 'weather' | 'chat' | 'support'
  const [route, setRoute] = useState(() => {
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
    if (hash.startsWith('questionnaire')) return 'questionnaire';
    if (['login', 'scan', 'triage', 'results', 'weather', 'chat', 'support'].includes(hash)) return hash;
    return 'welcome';
  });

  const [questionStep, setQuestionStep] = useState(1);

  // Apply Theme to DOM
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark-mode');
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Check Backend Health periodically
  useEffect(() => {
    let mounted = true;
    const probe = async () => {
      const ok = await checkBackendHealth();
      if (mounted) setBackendOnline(ok);
    };
    probe();
    const interval = setInterval(probe, 10000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // Fetch initial weather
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

  // Navigate helper with URL Hash sync
  const navigate = useCallback((targetRoute, options = {}) => {
    let target = targetRoute;
    if (target === 'questionnaire' && options.step) {
      setQuestionStep(options.step);
      window.location.hash = `questionnaire/${options.step}`;
    } else {
      window.location.hash = target;
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Route Guards & Hash Listener
  useEffect(() => {
    const handleHashChange = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
      const parts = rawHash.split('/');
      const base = parts[0] || 'welcome';

      // Route Guard Logic
      const hasAuth = Boolean(user);
      const hasProfile = Boolean(gardeningProfile?.completed);

      if (!hasAuth && ['questionnaire', 'scan', 'triage', 'results', 'weather', 'chat', 'support'].includes(base)) {
        navigate('login');
        return;
      }

      if (hasAuth && !hasProfile && ['scan', 'triage', 'results'].includes(base)) {
        navigate('questionnaire', { step: 1 });
        return;
      }

      if (base === 'questionnaire') {
        const step = parseInt(parts[1], 10) || 1;
        setQuestionStep(Math.min(Math.max(step, 1), 6));
        setRoute('questionnaire');
      } else if (['welcome', 'login', 'scan', 'triage', 'results', 'weather', 'chat', 'support'].includes(base)) {
        setRoute(base);
      } else {
        setRoute('welcome');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    // Initial run
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [user, gardeningProfile, navigate]);

  // Auth Operations
  const handleLogin = async (email, password) => {
    const profile = await loginUser(email, password);
    setUser(profile);
    if (gardeningProfile?.completed) {
      navigate('scan');
    } else {
      navigate('questionnaire', { step: 1 });
    }
    return profile;
  };

  const handleRegister = async (name, email, password) => {
    const profile = await registerUser(name, email, password);
    setUser(profile);
    navigate('questionnaire', { step: 1 });
    return profile;
  };

  const handleDemoLogin = () => {
    const demo = loginDemoUser();
    setUser(demo);
    if (gardeningProfile?.completed) {
      navigate('scan');
    } else {
      navigate('questionnaire', { step: 1 });
    }
  };

  const handleLogout = () => {
    clearCurrentUser();
    setUser(null);
    navigate('welcome');
  };

  // Gardening Profile Save
  const saveProfile = (answers) => {
    const profile = {
      ...answers,
      completed: true,
      completedAt: new Date().toISOString(),
    };
    setGardeningProfile(profile);
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
    } catch {
      // ignore
    }
    navigate('scan');
  };

  // Run Diagnosis Action (from Triage Page)
  const executeDiagnosis = async (updatedTriage) => {
    if (!scanSpecimen || !scanSpecimen.previewUrl) {
      throw new Error('No leaf specimen selected to analyze.');
    }

    setIsDiagnosing(true);
    setDiagnosisError(null);

    try {
      const activeTriage = updatedTriage || triageData;
      const res = await diagnoseLeafSpecimen({
        file: scanSpecimen.file,
        previewUrl: scanSpecimen.previewUrl,
        triageAnswers: activeTriage,
        gardeningProfile: gardeningProfile || {},
        includeHeatmap: true,
        segMethod: 'none',
      });

      setDiagnosisResults(res);
      navigate('results');
    } catch (err) {
      setDiagnosisError(err.message || 'Diagnostic analysis failed.');
    } finally {
      setIsDiagnosing(false);
    }
  };

  const clearScan = () => {
    setScanSpecimen(null);
    setDiagnosisResults(null);
    setDiagnosisError(null);
  };

  return (
    <AppContext.Provider
      value={{
        // Auth
        user,
        login: handleLogin,
        register: handleRegister,
        loginDemo: handleDemoLogin,
        logout: handleLogout,

        // Profile
        gardeningProfile,
        saveProfile,
        hasCompletedQuestionnaire: Boolean(gardeningProfile?.completed),

        // Navigation
        route,
        questionStep,
        navigate,

        // Scanner & Triage
        scanSpecimen,
        setScanSpecimen,
        clearScan,
        triageData,
        setTriageData,

        // Results
        diagnosisResults,
        isDiagnosing,
        diagnosisError,
        executeDiagnosis,

        // Weather
        weatherData,
        weatherRisk,
        weatherLoading,
        locationLabel,
        loadWeather,

        // Support Tickets
        tickets,
        addTicket,

        // System
        backendOnline,
        theme,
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
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
