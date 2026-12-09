import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Image as ImageIcon,
  Zap,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../i18n/I18nContext';
import { validateLeafImage } from '../config/api';
import { REAL_BENCHMARK_SAMPLES } from '../data/benchmarkSamples';
import MobileHeader from '../components/MobileHeader';
import { CONTAINER_WIDTH } from '../theme';

export default function ScannerScreen({ navigation }) {
  const { scanSpecimen, setScanSpecimen, clearScan, apiBaseUrl, theme } = useApp();
  const { t } = useTranslation();

  const [validating, setValidating] = useState(false);

  const handleSelectedAsset = async (asset) => {
    const uri = asset.uri;
    const base64Data = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : null;
    setScanSpecimen({ uri, base64Data, quality: null });
    setValidating(true);
    try {
      const q = await validateLeafImage(uri, apiBaseUrl);
      setScanSpecimen({ uri, base64Data, quality: q });
    } finally {
      setValidating(false);
    }
  };

  const handleCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera Permission', 'Please allow camera access to photograph crop leaves.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.85,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      await handleSelectedAsset(res.assets[0]);
    }
  };

  const handleGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Gallery Permission', 'Please allow photo library access to select leaf photos.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.85,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      await handleSelectedAsset(res.assets[0]);
    }
  };

  const handleBenchmarkSample = async (key) => {
    const dataUri = REAL_BENCHMARK_SAMPLES[key];
    if (dataUri) {
      setScanSpecimen({ uri: dataUri, base64Data: dataUri, quality: null });
      setValidating(true);
      try {
        const q = await validateLeafImage(dataUri, apiBaseUrl);
        setScanSpecimen({ uri: dataUri, base64Data: dataUri, quality: q });
      } finally {
        setValidating(false);
      }
    }
  };

  const q = scanSpecimen?.quality;

  return (
    <View style={[styles.root, { backgroundColor: 'transparent' }]}>
      <MobileHeader />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerEmoji}>🔬</Text>
          <Text style={[styles.title, { color: theme.textMain }]}>{t('scanner.title')}</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>{t('scanner.subtitle')}</Text>
        </View>

        {/* Viewfinder Card */}
        <View style={[styles.viewportCard, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <View style={[styles.viewfinderBox, { borderColor: theme.borderGreen, backgroundColor: theme.bgInput }]}>
            {scanSpecimen?.uri ? (
              <View style={styles.previewWrap}>
                <Image source={{ uri: scanSpecimen.uri }} style={styles.previewImg} resizeMode="contain" />
                <TouchableOpacity
                  style={[styles.retakeBtn, { backgroundColor: theme.criticalBg, borderColor: theme.criticalBorder }]}
                  onPress={() => clearScan()}
                >
                  <Trash2 size={14} color={theme.critical} />
                  <Text style={[styles.retakeText, { color: theme.critical }]}>{t('scanner.retake')}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.emptyViewport}>
                <View style={[styles.iconCircle, { backgroundColor: theme.bgSoftGreen }]}>
                  <Camera size={32} color={theme.primary} />
                </View>
                <Text style={[styles.guideText, { color: theme.textSub }]}>
                  {t('scanner.viewfinderGuide')}
                </Text>
                <View style={styles.captureBtnRow}>
                  <TouchableOpacity
                    style={[styles.captureBtn, { backgroundColor: theme.primary }]}
                    onPress={handleCamera}
                  >
                    <Camera size={18} color="#ffffff" />
                    <Text style={styles.captureBtnWhite}>{t('scanner.useCamera')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.captureBtnOutline, { backgroundColor: theme.bgSoftGreen, borderColor: theme.borderGreen }]}
                    onPress={handleGallery}
                  >
                    <ImageIcon size={18} color={theme.primaryDark} />
                    <Text style={[styles.captureBtnGreen, { color: theme.primaryDark }]}>Gallery</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* Validation Feedback */}
          {validating && (
            <View style={[styles.valBanner, { backgroundColor: theme.bgInput, borderColor: theme.borderCard }]}>
              <ActivityIndicator size="small" color={theme.primary} />
              <Text style={[styles.valText, { color: theme.textSub }]}>
                Running Botanical Leaf & Fruit Quality Gate...
              </Text>
            </View>
          )}

          {!validating && q && (
            <View
              style={[
                styles.valBanner,
                {
                  backgroundColor:
                    q.is_proper === true
                      ? theme.healthyBg
                      : q.is_proper === false
                      ? theme.criticalBg
                      : theme.warningBg,
                  borderColor:
                    q.is_proper === true
                      ? theme.healthyBorder
                      : q.is_proper === false
                      ? theme.criticalBorder
                      : theme.warningBorder,
                },
              ]}
            >
              {q.is_proper === true ? (
                <CheckCircle2 size={17} color={theme.healthy} />
              ) : (
                <AlertCircle size={17} color={q.is_proper === false ? theme.critical : theme.warning} />
              )}
              <Text
                style={[
                  styles.valText,
                  {
                    color:
                      q.is_proper === true
                        ? theme.primaryDark
                        : q.is_proper === false
                        ? theme.critical
                        : theme.warning,
                  },
                ]}
              >
                {q.reason}
              </Text>
            </View>
          )}

          {/* 1-Click Benchmark Samples */}
          <View style={styles.samplesSection}>
            <View style={styles.samplesHeader}>
              <Sparkles size={14} color={theme.primary} />
              <Text style={[styles.samplesLabel, { color: theme.textSub }]}>
                {t('scanner.benchmarksTitle')}
              </Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
              <TouchableOpacity
                style={[styles.sampleChip, { backgroundColor: theme.bgSoftGreen, borderColor: theme.borderGreen }]}
                onPress={() => handleBenchmarkSample('early_blight')}
              >
                <Text style={[styles.chipText, { color: theme.primaryDark }]}>{t('scanner.sampleEarlyBlight')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sampleChip, { backgroundColor: theme.bgSoftGreen, borderColor: theme.borderGreen }]}
                onPress={() => handleBenchmarkSample('late_blight')}
              >
                <Text style={[styles.chipText, { color: theme.primaryDark }]}>{t('scanner.sampleLateBlight')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sampleChip, { backgroundColor: theme.bgSoftGreen, borderColor: theme.borderGreen }]}
                onPress={() => handleBenchmarkSample('healthy')}
              >
                <Text style={[styles.chipText, { color: theme.primaryDark }]}>{t('scanner.sampleHealthy')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sampleChip, { backgroundColor: theme.bgSoftGreen, borderColor: theme.borderGreen }]}
                onPress={() => handleBenchmarkSample('apple_scab')}
              >
                <Text style={[styles.chipText, { color: theme.primaryDark }]}>🍎 Apple Scab</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.sampleChip, { backgroundColor: theme.bgSoftGreen, borderColor: theme.borderGreen }]}
                onPress={() => handleBenchmarkSample('corn_rust')}
              >
                <Text style={[styles.chipText, { color: theme.primaryDark }]}>🌽 Corn Rust</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Proceed to Triage */}
          <TouchableOpacity
            style={[
              styles.runBtn,
              { backgroundColor: scanSpecimen?.uri ? theme.primary : '#94a3b8' },
            ]}
            disabled={!scanSpecimen?.uri || validating}
            onPress={() => navigation.navigate('Triage')}
          >
            <Zap size={18} color="#ffffff" />
            <Text style={styles.runBtnText}>{t('scanner.runBtn')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { ...CONTAINER_WIDTH.standard, paddingVertical: 16, paddingHorizontal: 8, paddingBottom: 32 },
  header: { alignItems: 'center', marginBottom: 14 },
  headerEmoji: { fontSize: 28, marginBottom: 4 },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 13, textAlign: 'center', marginTop: 4 },
  viewportCard: { borderRadius: 20, padding: 14, borderWidth: 1 },
  viewfinderBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    minHeight: 260,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
  },
  emptyViewport: { alignItems: 'center', width: '100%' },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  guideText: { fontSize: 13, textAlign: 'center', marginBottom: 16, paddingHorizontal: 10 },
  captureBtnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  captureBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  captureBtnWhite: { color: '#ffffff', fontWeight: '800', fontSize: 14 },
  captureBtnOutline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  captureBtnGreen: { fontWeight: '800', fontSize: 14 },
  previewWrap: { width: '100%', alignItems: 'center' },
  previewImg: { width: '100%', height: 220, borderRadius: 12 },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 10,
  },
  retakeText: { fontSize: 12, fontWeight: '700' },
  valBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 12,
  },
  valText: { flex: 1, fontSize: 12, fontWeight: '600', lineHeight: 17 },
  samplesSection: { marginTop: 16 },
  samplesHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  samplesLabel: { fontSize: 12, fontWeight: '700' },
  chipsScroll: { gap: 8, paddingRight: 10 },
  sampleChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  runBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 16,
  },
  runBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
});
