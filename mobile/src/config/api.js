import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { File as ExpoFile } from 'expo-file-system';

/**
 * Dynamically resolve the FastAPI backend URL:
 * 1. On Web localhost -> http://127.0.0.1:8000
 * 2. In Expo Go / Dev Build -> extracts the Metro bundler's LAN IP via expo-constants (so it automatically matches your PC's Wi-Fi IP!)
 * 3. Fallback -> Android emulator 10.0.2.2:8000, iOS simulator 127.0.0.1:8000
 */
export function resolveDefaultApiBaseUrl() {
  if (Platform.OS === 'web') {
    if (
      typeof window !== 'undefined' &&
      window.location &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ) {
      return 'http://127.0.0.1:8000';
    }
    if (typeof window !== 'undefined' && window.location?.hostname) {
      return `http://${window.location.hostname}:8000`;
    }
  }

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    Constants.manifest?.debuggerHost ||
    '';

  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:8000`;
    }
  }

  return Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://127.0.0.1:8000';
}

export const DEFAULT_API_BASE_URL = resolveDefaultApiBaseUrl();
export const HELPLINE_NUMBER = '18001801551';
export const EMERGENCY_HELPLINE = HELPLINE_NUMBER;

export const SEVERITY_LEVELS = {
  HEALTHY: {
    level: 'Healthy',
    color: '#10b981',
    bgColor: '#ecfdf5',
    borderColor: '#a7f3d0',
    description: 'Foliage appears vigorous without pathogenic necrosis.',
    critical: false,
    isCritical: false,
  },
  MODERATE: {
    level: 'Moderate Risk',
    color: '#f59e0b',
    bgColor: '#fffbeb',
    borderColor: '#fde68a',
    description: 'Early or localized infection. Remedial intervention recommended within 48 hours.',
    critical: false,
    isCritical: false,
  },
  CRITICAL: {
    level: 'Critical Outbreak',
    color: '#ef4444',
    bgColor: '#fef2f2',
    borderColor: '#fecaca',
    description: 'Aggressive foliar pathogen detected. Immediate quarantine and systemic action needed.',
    critical: true,
    isCritical: true,
  },
};

export function getDiseaseSeverity(conditionName, isHealthy) {
  if (isHealthy || (conditionName && conditionName.toLowerCase().includes('healthy'))) {
    return SEVERITY_LEVELS.HEALTHY;
  }
  const condLower = (conditionName || '').toLowerCase();
  if (
    condLower.includes('late blight') ||
    condLower.includes('bacterial spot') ||
    condLower.includes('mosaic virus') ||
    condLower.includes('yellow leaf curl') ||
    condLower.includes('citrus greening') ||
    condLower.includes('haunglongbing')
  ) {
    return SEVERITY_LEVELS.CRITICAL;
  }
  return SEVERITY_LEVELS.MODERATE;
}

export async function checkBackendHealth(apiBaseUrl) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(`${apiBaseUrl}/health`, { signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchAgroWeather(latitude = 18.5204, longitude = 73.8567) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&forecast_days=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Open-Meteo status ${res.status}`);
    const data = await res.json();
    const current = data.current || {};
    const code = current.weather_code || 0;

    let condition = 'Clear Sky';
    let icon = '☀️';
    if (code >= 1 && code <= 3) {
      condition = 'Partly Cloudy';
      icon = '⛅';
    } else if (code >= 45 && code <= 48) {
      condition = 'Foggy / High Humidity';
      icon = '🌫️';
    } else if (code >= 51 && code <= 67) {
      condition = 'Drizzle / Light Rain';
      icon = '🌦️';
    } else if (code >= 71 && code <= 82) {
      condition = 'Rain Showers';
      icon = '🌧️';
    } else if (code >= 95) {
      condition = 'Thunderstorm';
      icon = '⛈️';
    }

    return {
      temperature: Math.round(current.temperature_2m ?? 26),
      humidity: Math.round(current.relative_humidity_2m ?? 68),
      precipitation: current.precipitation ?? 0.0,
      windSpeed: Math.round(current.wind_speed_10m ?? 9),
      condition,
      icon,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  } catch {
    return {
      temperature: 25,
      humidity: 74,
      precipitation: 0.2,
      windSpeed: 11,
      condition: 'Partly Cloudy (Estimated)',
      icon: '⛅',
      timestamp: 'Offline estimate',
      offline: true,
    };
  }
}

export function calculateAgroWeatherRisk(weather) {
  const humidity = weather?.humidity ?? 65;
  const temp = weather?.temperature ?? 24;
  const isRain =
    (weather?.precipitation ?? 0) > 0 || (weather?.condition || '').toLowerCase().includes('rain');

  if (humidity >= 78 || (humidity >= 70 && isRain) || (temp >= 22 && temp <= 29 && humidity >= 75)) {
    return {
      level: 'HIGH',
      color: '#ef4444',
      bgColor: '#fef2f2',
      label: 'High Spore Outbreak Risk',
      warning:
        'High moisture and warm foliage create optimal conditions for fungal conidia sporulation (Late Blight, Early Blight, Powdery Mildew).',
      actionDirective:
        'Do not irrigate foliage overhead. Ensure maximum canopy ventilation and scout lower leaves daily.',
    };
  }
  if (humidity >= 60) {
    return {
      level: 'MEDIUM',
      color: '#f59e0b',
      bgColor: '#fffbeb',
      label: 'Moderate Spore Risk',
      warning: 'Mild environmental stress detected. Potential for localized foliar fungal spot germination.',
      actionDirective:
        'Irrigate only at root base early in the morning so sun evaporates any stray moisture.',
    };
  }
  return {
    level: 'LOW',
    color: '#10b981',
    bgColor: '#ecfdf5',
    label: 'Low Environmental Risk',
    warning: 'Dry ambient conditions. Natural airborne spore propagation is suppressed.',
    actionDirective: 'Ideal conditions for foliar nutrient sprays or normal garden maintenance.',
  };
}

function getMimeTypeAndName(uri) {
  const cleanName = uri.split('/').pop()?.split('?')[0] || 'leaf.jpg';
  const extMatch = /\.(\w+)$/i.exec(cleanName);
  const rawExt = extMatch ? extMatch[1].toLowerCase() : 'jpeg';
  const normalizedExt = rawExt === 'jpg' ? 'jpeg' : rawExt;
  const type = ['jpeg', 'png', 'webp', 'bmp'].includes(normalizedExt)
    ? `image/${normalizedExt}`
    : 'image/jpeg';
  const name = extMatch ? cleanName : 'leaf.jpg';
  return { name, type };
}

async function buildImageFormData(fieldName, imageUri) {
  const formData = new FormData();
  const { name } = getMimeTypeAndName(imageUri);

  if (Platform.OS === 'web') {
    const blob = await fetch(imageUri).then((r) => r.blob());
    formData.append(fieldName, blob, name);
  } else {
    // Expo SDK 58 WinterCG fetch requires Expo File (implements Blob) instead of { uri, name, type }
    formData.append(fieldName, new ExpoFile(imageUri));
  }
  return formData;
}

/**
 * Validates leaf image via FastAPI /validate-leaf or /validate-leaf-json (never fakes success when offline or for data URIs).
 */
export async function validateLeafImage(imageUri, apiBaseUrl) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    let res;

    if (imageUri && imageUri.startsWith('data:')) {
      res = await fetch(`${apiBaseUrl}/validate-leaf-json`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: imageUri }),
        signal: controller.signal,
      });
    } else {
      const formData = await buildImageFormData('file', imageUri);
      res = await fetch(`${apiBaseUrl}/validate-leaf`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
    }
    clearTimeout(timeoutId);

    if (!res.ok) {
      return {
        is_proper: null,
        offline: false,
        reason: `Validation error (HTTP ${res.status})`,
      };
    }
    return await res.json();
  } catch (err) {
    return {
      is_proper: null,
      offline: true,
      reason: `Backend unreachable at ${apiBaseUrl}. Check Wi-Fi/API URL in settings.`,
    };
  }
}

/**
 * Run single-leaf AI Diagnosis against FastAPI /predict or /predict-json,
 * then enrich with Triage + Gardening Profile just like the web frontend.
 */
export async function diagnoseLeafSpecimen({
  uri,
  base64Data = null,
  apiBaseUrl,
  triageAnswers = {},
  gardeningProfile = {},
  includeHeatmap = true,
  segMethod = 'none',
}) {
  if (!uri && !base64Data) {
    throw new Error('No leaf image selected.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  let res;
  try {
    const jsonPayloadUri = uri?.startsWith('data:') ? uri : base64Data;
    if (jsonPayloadUri) {
      res = await fetch(`${apiBaseUrl}/predict-json`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_base64: jsonPayloadUri,
          include_heatmap: includeHeatmap,
          seg_method: segMethod,
        }),
        signal: controller.signal,
      });
    } else {
      const formData = await buildImageFormData('file', uri);
      res = await fetch(
        `${apiBaseUrl}/predict?include_heatmap=${includeHeatmap}&seg_method=${segMethod}`,
        {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        }
      );
    }
  } catch (err) {
    clearTimeout(timeoutId);
    throw new Error(
      `Cannot reach FastAPI backend at ${apiBaseUrl}.\n\nDetails: ${err.message}\n\nChecklist:\n1. Start backend: python run.py api --host 0.0.0.0 --port 8000\n2. Ensure phone and laptop are on the same Wi-Fi & Windows Firewall allows port 8000.\n3. Tap ⚙️ to verify the backend IP.`
    );
  }
  clearTimeout(timeoutId);

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || errData.error || `Server returned HTTP ${res.status}`);
  }

  const result = await res.json();

  if (result.is_leaf === false || result.success === false) {
    return {
      success: false,
      is_leaf: result.is_leaf !== undefined ? result.is_leaf : false,
      error: result.message || result.error || 'No plant leaf detected.',
      reason:
        result.reason ||
        result.message ||
        'The uploaded photograph does not appear to contain a supported crop leaf.',
      code: result.code || 'NON_LEAF',
      quality_metrics: result.quality_metrics,
      species_verification: result.species_verification,
    };
  }

  return enrichDiagnosisWithTriage(result, triageAnswers, gardeningProfile);
}

function enrichDiagnosisWithTriage(result, triage = {}, profile = {}) {
  const isHealthy = Boolean(result.is_healthy);
  const isOrganic =
    profile.treatmentPref === 'organic' || profile.treatmentPref === '100% Organic Only';
  const gardenLocation = profile.gardenLocation || 'Field / Garden';
  const duration = triage.duration || '2 to 3 days ago';
  const irrigationCare = triage.care || 'No recent inputs';
  const spreadStatus = triage.spread || 'Isolated to one leaf';
  const freeNotes = triage.notes || '';

  let severity = getDiseaseSeverity(result.condition, isHealthy);
  if (
    !isHealthy &&
    (spreadStatus.includes('Severe') || duration.includes('Over a week'))
  ) {
    severity = SEVERITY_LEVELS.CRITICAL;
  }

  let organicPlan = '';
  let chemicalPlan = '';
  let preventionDirectives = [];

  if (isHealthy) {
    organicPlan =
      'Apply compost tea or seaweed foliar spray once every 14 days to boost immune resilience and strengthen leaf cuticle wax.';
    chemicalPlan = 'No chemical fungicides needed. Maintain standard preventative management.';
    preventionDirectives = [
      'Water at the base of the plant early in the morning.',
      'Ensure mulch barrier prevents soil splashing onto lower foliage.',
      'Maintain adequate spacing between plants for airflow.',
    ];
  } else {
    organicPlan =
      '1. Prune and immediately bag affected leaves.\n2. Spray cold-pressed Neem Oil (5ml/L + 2ml mild soap) thoroughly on upper and lower leaf surfaces every 5 days.\n3. Apply Bacillus subtilis bio-fungicide spray in the evening.';
    chemicalPlan =
      '1. Apply Copper Oxychloride 50% WP (2.5g to 3.0g per liter of water) or Mancozeb protective fungicide.\n2. For systemic late blight control, apply Metalaxyl-M (1.5g/L) with a 7-day pre-harvest interval.\n3. Wear protective gloves and follow label safety rules.';
    preventionDirectives = [
      'Disinfect pruning shears with 70% isopropyl alcohol between cuts.',
      'Stop overhead sprinkler watering immediately; splash water spreads spores.',
      'Apply 2-3 inches of clean straw mulch to block soil-borne spore rebound.',
      'Avoid working among wet plants to prevent manual cross-contamination.',
    ];
  }

  const influenceNotes = [];
  if (isOrganic) {
    influenceNotes.push(
      '🌿 100% Organic Preference: Your prescription prioritizes non-synthetic bio-fungicides and neem botanical barriers.'
    );
  }
  if (irrigationCare.includes('Overhead')) {
    influenceNotes.push(
      '⚠️ Overhead Water Alert: Sprinkler/hose overhead watering was detected in triage; this is the primary vector spreading fungal spores.'
    );
  }
  if (duration.includes('Over a week') || spreadStatus.includes('Severe')) {
    influenceNotes.push(
      '🚨 Chronic Spread Warning: Symptoms active for over a week require aggressive pruning and canopy isolation.'
    );
  }
  if (freeNotes) {
    influenceNotes.push(
      `📝 Custom Field Observation Noted: "${freeNotes}" has been integrated into the agronomic guidance.`
    );
  }

  return {
    ...result,
    severity,
    treatment: {
      primary: isOrganic ? organicPlan : chemicalPlan,
      organicPlan,
      chemicalPlan,
      isOrganicPriority: isOrganic,
    },
    preventionDirectives,
    influenceSummary: influenceNotes,
    triageContext: {
      duration,
      spreadStatus,
      irrigationCare,
      freeNotes,
      gardenLocation,
    },
  };
}

// ---------------------------------------------------------------------------
// Dr. AgriBot (Sarvam AI) + Support Ticket Endpoints
// ---------------------------------------------------------------------------

export async function fetchChatGreeting(apiBaseUrl, { language = 'en', diagnosisContext = null, includeTts = false }) {
  const res = await fetch(`${apiBaseUrl}/chat/greeting`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language,
      diagnosis_context: diagnosisContext,
      include_tts: includeTts,
    }),
  });
  if (!res.ok) throw new Error(`Greeting failed (${res.status})`);
  return await res.json();
}

export async function sendChatMessage(
  apiBaseUrl,
  { messages, language = 'en', diagnosisContext = null, pendingTicket = null, includeTts = false }
) {
  const res = await fetch(`${apiBaseUrl}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      language,
      diagnosis_context: diagnosisContext,
      pending_ticket: pendingTicket,
      include_tts: includeTts,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Chat failed (${res.status})`);
  }
  return await res.json();
}

export async function sendVoiceChatMessage(
  apiBaseUrl,
  { audioUri, language = 'en', messages = [], diagnosisContext = null, pendingTicket = null, includeTts = true }
) {
  const formData = new FormData();
  if (Platform.OS === 'web') {
    const rawBlob = await fetch(audioUri).then((r) => r.blob());
    if (!rawBlob || rawBlob.size === 0) {
      throw new Error('Empty audio recording. Please speak for at least 1 second.');
    }
    const baseMime = (rawBlob.type || 'audio/webm').split(';')[0].trim().toLowerCase() || 'audio/webm';
    const ext = baseMime.includes('mp4') || baseMime.includes('m4a')
      ? 'm4a'
      : baseMime.includes('ogg')
      ? 'ogg'
      : baseMime.includes('wav')
      ? 'wav'
      : 'webm';
    const uploadMime = baseMime === 'audio/m4a' ? 'audio/x-m4a' : baseMime;
    const cleanBlob = new Blob([rawBlob], { type: uploadMime });
    formData.append('audio', cleanBlob, `voice.${ext}`);
  } else {
    formData.append('audio', new ExpoFile(audioUri));
  }
  formData.append('language', language);
  formData.append('messages_json', JSON.stringify(messages));
  formData.append('diagnosis_context_json', diagnosisContext ? JSON.stringify(diagnosisContext) : '');
  formData.append('pending_ticket_json', pendingTicket ? JSON.stringify(pendingTicket) : '');
  formData.append('include_tts', String(includeTts));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  let res;
  try {
    res = await fetch(`${apiBaseUrl}/voice-chat`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Voice chat failed (${res.status})`);
  }
  return await res.json();
}

export async function fetchSupportTickets(apiBaseUrl) {
  try {
    const res = await fetch(`${apiBaseUrl}/tickets`);
    if (res.ok) {
      const data = await res.json();
      return data.tickets || [];
    }
  } catch {
    // offline
  }
  return null;
}

export async function createSupportTicketApi(apiBaseUrl, ticketData) {
  const res = await fetch(`${apiBaseUrl}/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticketData),
  });
  if (!res.ok) throw new Error(`Ticket submit failed (${res.status})`);
  return await res.json();
}
