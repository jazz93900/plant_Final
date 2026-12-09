/**
 * Design tokens, CSS custom property sync, and route-to-scene mapping
 * for the animated <GardenBackground /> layer.
 */

export const GARDEN_SCENES = [
  'home',
  'auth',
  'scanner',
  'results',
  'weather',
  'help',
  'agribot',
];

export const ROUTE_TO_SCENE = {
  Splash: 'home',
  Login: 'auth',
  Questionnaire: 'auth',
  Scanner: 'scanner',
  Triage: 'scanner',
  Results: 'results',
  Weather: 'weather',
  Support: 'help',
  AgriBot: 'agribot',
};

export function mapRouteToScene(routeName) {
  return ROUTE_TO_SCENE[routeName] || 'home';
}

export const THEME_BASE_TOKENS = {
  light: {
    skyTop: '#8ecae6',
    skyMid: '#cceaf7',
    skyBottom: '#f5fbff',
    celestialColor: '#fde047',
    celestialGlow: 'rgba(253, 224, 71, 0.55)',
    cloudFill: 'rgba(255, 255, 255, 0.92)',
    cloudShadow: 'rgba(186, 224, 243, 0.55)',
    farTreeFill: '#9fd0a9',
    farTreeSecondary: '#86bf94',
    foliagePrimary: '#4d9c63',
    foliageSecondary: '#73ba82',
    foliageAccent: '#2f7a49',
    flowerPink: '#f472b6',
    flowerPetal: '#fbcfe8',
    potTerracotta: '#d47a57',
    potPeriwinkle: '#8b9be0',
    woodTone: '#b78458',
    woodShadow: '#95653e',
    groundFill: '#b8dcb6',
    scrimColor: 'rgba(248, 250, 252, 0.54)',
    scrimEdgeColor: 'rgba(248, 250, 252, 0.36)',
    plantTint: 'rgba(255, 255, 255, 0)',
    glowColor: 'rgba(251, 191, 36, 0.22)',
  },
  dark: {
    skyTop: '#070b1e',
    skyMid: '#121b3a',
    skyBottom: '#1c2a4f',
    celestialColor: '#f1f5f9',
    celestialGlow: 'rgba(226, 232, 240, 0.42)',
    cloudFill: 'rgba(71, 85, 132, 0.72)',
    cloudShadow: 'rgba(30, 41, 82, 0.65)',
    farTreeFill: '#1a3630',
    farTreeSecondary: '#142b26',
    foliagePrimary: '#245946',
    foliageSecondary: '#316e57',
    foliageAccent: '#184234',
    flowerPink: '#be5b8c',
    flowerPetal: '#9d4875',
    potTerracotta: '#7f4431',
    potPeriwinkle: '#4c5787',
    woodTone: '#5c412d',
    woodShadow: '#422e20',
    groundFill: '#163028',
    scrimColor: 'rgba(9, 14, 17, 0.56)',
    scrimEdgeColor: 'rgba(9, 14, 17, 0.40)',
    plantTint: 'rgba(15, 23, 42, 0.25)',
    glowColor: 'rgba(251, 191, 36, 0.30)',
  },
};

export const SCENE_OVERRIDES = {
  home: {
    light: { scrimOpacity: 0.46, foliageOpacity: 0.96 },
    dark: { scrimOpacity: 0.52, foliageOpacity: 0.94 },
  },
  auth: {
    light: {
      skyTop: '#a4d6ec',
      skyMid: '#d9eff9',
      scrimOpacity: 0.68,
      foliageOpacity: 0.72,
      centerBlurPx: 4,
    },
    dark: {
      skyTop: '#090e22',
      skyMid: '#152042',
      scrimOpacity: 0.70,
      foliageOpacity: 0.70,
      centerBlurPx: 4,
    },
  },
  scanner: {
    light: {
      skyTop: '#9cd0e0',
      scrimColor: 'rgba(241, 248, 245, 0.66)',
      scrimOpacity: 0.66,
      foliageOpacity: 0.88,
    },
    dark: {
      skyTop: '#060c18',
      scrimColor: 'rgba(8, 13, 18, 0.68)',
      scrimOpacity: 0.68,
      foliageOpacity: 0.88,
    },
  },
  results: {
    light: { scrimOpacity: 0.54, foliageOpacity: 0.92 },
    dark: { scrimOpacity: 0.58, foliageOpacity: 0.90 },
  },
  weather: {
    light: { scrimOpacity: 0.52, foliageOpacity: 0.92 },
    dark: { scrimOpacity: 0.58, foliageOpacity: 0.90 },
  },
  help: {
    light: {
      skyTop: '#f6d8b8',
      skyMid: '#fbead6',
      skyBottom: '#fff8ef',
      scrimOpacity: 0.52,
      foliageOpacity: 0.92,
      glowColor: 'rgba(245, 158, 11, 0.26)',
    },
    dark: {
      skyTop: '#141126',
      skyMid: '#231c3d',
      skyBottom: '#2d2448',
      scrimOpacity: 0.54,
      foliageOpacity: 0.90,
      glowColor: 'rgba(251, 191, 36, 0.34)',
    },
  },
  agribot: {
    light: {
      skyTop: '#bfe7df',
      skyMid: '#def4ef',
      skyBottom: '#f7fcfa',
      scrimOpacity: 0.56,
      foliageOpacity: 0.88,
    },
    dark: {
      skyTop: '#081122',
      skyMid: '#112238',
      skyBottom: '#183047',
      scrimOpacity: 0.60,
      foliageOpacity: 0.86,
      glowColor: 'rgba(52, 211, 153, 0.25)',
    },
  },
};

export function resolveWeatherMood({ weatherData, weatherRisk, theme }) {
  const condition = String(weatherData?.condition || '').toLowerCase();
  const temp = Number(weatherData?.temperature ?? 25);
  const wind = Number(weatherData?.windSpeed ?? 9);
  const precip = Number(weatherData?.precipitation ?? 0);

  let weatherType = 'sunny';
  if (precip > 0.2 || condition.includes('rain') || condition.includes('drizzle') || condition.includes('thunder')) {
    weatherType = 'rainy';
  } else if (condition.includes('cloud') || condition.includes('fog')) {
    weatherType = 'cloudy';
  } else if (wind >= 22) {
    weatherType = 'windy';
  } else if (temp >= 34) {
    weatherType = 'hot';
  }

  const riskLevel = String(weatherRisk?.level || 'LOW').toUpperCase();
  let riskHorizonGlow = 'rgba(16, 185, 129, 0.14)';
  if (riskLevel === 'MEDIUM') {
    riskHorizonGlow = 'rgba(245, 158, 11, 0.20)';
  } else if (riskLevel === 'HIGH') {
    riskHorizonGlow = 'rgba(239, 68, 68, 0.22)';
  }

  return {
    weatherType,
    isRainy: weatherType === 'rainy',
    isWindy: weatherType === 'windy' || wind >= 18,
    isCloudy: weatherType === 'cloudy' || weatherType === 'rainy',
    isHot: weatherType === 'hot',
    isNight: theme === 'dark',
    riskLevel,
    riskHorizonGlow,
  };
}

export function resolveGardenTokens({ theme = 'light', scene = 'home', weatherData, weatherRisk, diagnosisResults }) {
  const mode = theme === 'dark' ? 'dark' : 'light';
  const base = THEME_BASE_TOKENS[mode];
  const sceneOv = (SCENE_OVERRIDES[scene] && SCENE_OVERRIDES[scene][mode]) || {};
  const tokens = { ...base, ...sceneOv };

  if (scene === 'results' && diagnosisResults && diagnosisResults.success !== false && diagnosisResults.is_leaf !== false) {
    if (diagnosisResults.is_healthy) {
      tokens.glowColor = mode === 'dark' ? 'rgba(52, 211, 153, 0.34)' : 'rgba(250, 204, 21, 0.34)';
      tokens.scrimOpacity = mode === 'dark' ? 0.50 : 0.42;
    } else {
      // Slightly muted, calm overcast feel for diseased result without harshness
      tokens.skyTop = mode === 'dark' ? '#0b1020' : '#9fb7c7';
      tokens.skyMid = mode === 'dark' ? '#161e34' : '#cedde6';
      tokens.skyBottom = mode === 'dark' ? '#202940' : '#eef4f7';
      tokens.scrimOpacity = mode === 'dark' ? 0.62 : 0.58;
    }
  }

  if (scene === 'weather') {
    const mood = resolveWeatherMood({ weatherData, weatherRisk, theme: mode });
    if (mood.isRainy) {
      tokens.skyTop = mode === 'dark' ? '#070d1c' : '#7b99ad';
      tokens.skyMid = mode === 'dark' ? '#121d33' : '#a8c0cf';
      tokens.skyBottom = mode === 'dark' ? '#1a2842' : '#d6e3ea';
    } else if (mood.isCloudy) {
      tokens.skyTop = mode === 'dark' ? '#0a1022' : '#95b8cc';
      tokens.skyMid = mode === 'dark' ? '#16213d' : '#c7dde8';
    } else if (mood.isHot && mode === 'light') {
      tokens.skyTop = '#8bc4df';
      tokens.skyMid = '#f8e6bd';
      tokens.skyBottom = '#fff9ec';
      tokens.glowColor = 'rgba(251, 146, 60, 0.28)';
    }
    tokens.horizonGlow = mood.riskHorizonGlow;
  }

  return tokens;
}

export function tokensToCssVars(tokens) {
  return {
    '--gv-sky-top': tokens.skyTop,
    '--gv-sky-mid': tokens.skyMid,
    '--gv-sky-bottom': tokens.skyBottom,
    '--gv-scrim-color': tokens.scrimColor,
    '--gv-scrim-opacity': String(tokens.scrimOpacity ?? 0.5),
    '--gv-plant-tint': tokens.plantTint,
    '--gv-glow-color': tokens.glowColor,
    '--gv-horizon-glow': tokens.horizonGlow || 'transparent',
  };
}
