import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import * as Location from 'expo-location';
import {
  CloudSun,
  Droplets,
  Thermometer,
  Wind,
  CloudRain,
  MapPin,
  RefreshCw,
  Search,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../i18n/I18nContext';
import MobileHeader from '../components/MobileHeader';
import { CONTAINER_WIDTH } from '../theme';

const POPULAR_CITIES = [
  { name: 'Pune, Maharashtra', lat: 18.5204, lon: 73.8567 },
  { name: 'Bengaluru, Karnataka', lat: 12.9716, lon: 77.5946 },
  { name: 'New Delhi, Delhi', lat: 28.6139, lon: 77.2090 },
  { name: 'Nashik, Maharashtra', lat: 19.9975, lon: 73.7898 },
  { name: 'Mysuru, Karnataka', lat: 12.2958, lon: 76.6394 },
  { name: 'Hyderabad, Telangana', lat: 17.3850, lon: 78.4867 },
];

export default function WeatherScreen() {
  const { weatherData, weatherRisk, weatherLoading, locationLabel, loadWeather, theme } = useApp();
  const { t } = useTranslation();

  const [cityInput, setCityInput] = useState('');
  const [gpsError, setGpsError] = useState('');

  const handleGps = async () => {
    setGpsError('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGpsError('Location permission denied. Using Pune agricultural baseline.');
        await loadWeather(18.5204, 73.8567, 'Pune, Maharashtra (Default)');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = pos.coords;
      let label = `${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E (GPS)`;
      try {
        const rev = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (rev?.[0]) {
          label = [rev[0].city || rev[0].district, rev[0].region].filter(Boolean).join(', ') || label;
        }
      } catch {
        // fallback to coords
      }
      await loadWeather(latitude, longitude, label);
    } catch {
      setGpsError('Could not fetch GPS coordinates. Showing regional weather.');
    }
  };

  const handleCitySearch = () => {
    if (!cityInput.trim()) return;
    const q = cityInput.trim().toLowerCase();
    const match = POPULAR_CITIES.find((c) => c.name.toLowerCase().includes(q));
    if (match) {
      loadWeather(match.lat, match.lon, match.name);
    } else {
      loadWeather(18.5204, 73.8567, `${cityInput.trim()} (Regional Forecast)`);
    }
    setCityInput('');
  };

  return (
    <View style={[styles.root, { backgroundColor: 'transparent' }]}>
      <MobileHeader />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <View style={[styles.iconBadge, { backgroundColor: theme.bgSoftGreen }]}>
            <CloudSun size={24} color={theme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.textMain }]}>{t('weather.title')}</Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>{t('weather.subtitle')}</Text>
          </View>
        </View>

        {/* Search + GPS */}
        <View style={styles.searchRow}>
          <View style={[styles.searchBox, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <Search size={16} color={theme.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: theme.textMain }]}
              placeholder={t('weather.searchPlaceholder')}
              placeholderTextColor={theme.textMuted}
              value={cityInput}
              onChangeText={setCityInput}
              onSubmitEditing={handleCitySearch}
            />
            <TouchableOpacity style={[styles.searchBtn, { backgroundColor: theme.primary }]} onPress={handleCitySearch}>
              <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '700' }}>{t('weather.searchBtn')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.gpsBtn, { backgroundColor: theme.bgSoftGreen, borderColor: theme.borderGreen }]}
          onPress={handleGps}
        >
          <MapPin size={16} color={theme.primary} />
          <Text style={[styles.gpsText, { color: theme.primaryDark }]}>{t('weather.useGps')}</Text>
        </TouchableOpacity>

        {/* Quick Cities */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.citiesRow}>
          {POPULAR_CITIES.map((c) => (
            <TouchableOpacity
              key={c.name}
              style={[styles.cityChip, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}
              onPress={() => loadWeather(c.lat, c.lon, c.name)}
            >
              <Text style={[styles.cityChipText, { color: theme.textSub }]}>{c.name.split(',')[0]}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {Boolean(gpsError) && (
          <View style={[styles.noticeBox, { backgroundColor: theme.warningBg, borderColor: theme.warningBorder }]}>
            <AlertTriangle size={15} color={theme.warning} />
            <Text style={{ color: theme.warning, fontSize: 12, flex: 1 }}>{gpsError}</Text>
          </View>
        )}

        {/* Active Location Bar */}
        <View style={[styles.locBar, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <MapPin size={15} color={theme.primary} />
          <Text style={[styles.locText, { color: theme.textMain }]}>{locationLabel}</Text>
          {weatherLoading ? (
            <ActivityIndicator size="small" color={theme.primary} />
          ) : (
            <TouchableOpacity onPress={handleGps}>
              <RefreshCw size={15} color={theme.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Metrics Grid */}
        {weatherData && (
          <View style={styles.metricsGrid}>
            <View style={[styles.metricCard, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
              <Thermometer size={20} color="#ef4444" />
              <Text style={[styles.metricVal, { color: theme.textMain }]}>{weatherData.temperature}°C</Text>
              <Text style={[styles.metricLabel, { color: theme.textMuted }]}>{t('weather.temp')}</Text>
            </View>
            <View style={[styles.metricCard, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
              <Droplets size={20} color="#3b82f6" />
              <Text style={[styles.metricVal, { color: theme.textMain }]}>{weatherData.humidity}%</Text>
              <Text style={[styles.metricLabel, { color: theme.textMuted }]}>{t('weather.humidity')}</Text>
            </View>
            <View style={[styles.metricCard, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
              <CloudRain size={20} color="#06b6d4" />
              <Text style={[styles.metricVal, { color: theme.textMain }]}>{weatherData.precipitation} mm</Text>
              <Text style={[styles.metricLabel, { color: theme.textMuted }]}>{t('weather.rain')}</Text>
            </View>
            <View style={[styles.metricCard, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
              <Wind size={20} color={theme.primary} />
              <Text style={[styles.metricVal, { color: theme.textMain }]}>{weatherData.windSpeed} km/h</Text>
              <Text style={[styles.metricLabel, { color: theme.textMuted }]}>{t('weather.wind')}</Text>
            </View>
          </View>
        )}

        {/* Spore Outbreak Risk */}
        {weatherRisk && (
          <View
            style={[
              styles.riskCard,
              { backgroundColor: theme.bgCard, borderColor: weatherRisk.color },
            ]}
          >
            <View style={styles.riskTop}>
              {weatherRisk.level === 'HIGH' ? (
                <AlertTriangle size={20} color={weatherRisk.color} />
              ) : (
                <ShieldCheck size={20} color={weatherRisk.color} />
              )}
              <Text style={[styles.riskTitle, { color: weatherRisk.color }]}>
                {weatherRisk.label}
              </Text>
            </View>
            <Text style={[styles.riskDesc, { color: theme.textMain }]}>{weatherRisk.warning}</Text>
            <View style={[styles.directiveBox, { backgroundColor: theme.bgInput }]}>
              <Text style={[styles.directiveText, { color: theme.textSub }]}>
                💡 {weatherRisk.actionDirective}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { ...CONTAINER_WIDTH.standard, paddingVertical: 16, paddingHorizontal: 8, paddingBottom: 36, gap: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBadge: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 2 },
  searchRow: { flexDirection: 'row' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingLeft: 10,
    paddingRight: 5,
    paddingVertical: 4,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, paddingVertical: 6 },
  searchBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9 },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  gpsText: { fontSize: 13, fontWeight: '700' },
  citiesRow: { gap: 8 },
  cityChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  cityChipText: { fontSize: 12, fontWeight: '600' },
  noticeBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, borderWidth: 1 },
  locBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  locText: { flex: 1, fontSize: 13, fontWeight: '700' },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metricCard: {
    width: '48%',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  metricVal: { fontSize: 21, fontWeight: '900', marginTop: 4 },
  metricLabel: { fontSize: 12, fontWeight: '600' },
  riskCard: { borderRadius: 16, padding: 15, borderWidth: 1.5, gap: 8 },
  riskTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  riskTitle: { fontSize: 16, fontWeight: '800' },
  riskDesc: { fontSize: 13, lineHeight: 19 },
  directiveBox: { padding: 10, borderRadius: 10 },
  directiveText: { fontSize: 12, lineHeight: 18, fontWeight: '600' },
});
