import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Sun,
  Moon,
  Globe,
  LogOut,
  Settings,
  RefreshCw,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation, SUPPORTED_LANGUAGES } from '../i18n/I18nContext';
import { CONTAINER_WIDTH } from '../theme';

export default function MobileHeader({ title, subtitle }) {
  const {
    user,
    logout,
    backendOnline,
    probeBackend,
    apiBaseUrl,
    setApiBaseUrl,
    resetApiBaseUrl,
    theme,
    themeMode,
    toggleTheme,
    mascotVariant,
    setMascotVariant,
  } = useApp();
  const { language, setLanguage } = useTranslation();

  const [showSettings, setShowSettings] = useState(false);
  const [tempUrl, setTempUrl] = useState(apiBaseUrl);

  const cycleLanguage = () => {
    const order = ['en', 'hi', 'kn'];
    const next = order[(order.indexOf(language) + 1) % order.length];
    setLanguage(next);
  };

  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: theme.bgCard }}>
      <View
        style={[
          styles.header,
          { backgroundColor: theme.bgCard, borderBottomColor: theme.borderCard },
        ]}
      >
        <View style={styles.headerInner}>
        <View style={styles.brandRow}>
          <View style={[styles.logoBox, { backgroundColor: theme.bgSoftGreen }]}>
            <Text style={styles.logoEmoji}>🌿</Text>
          </View>
          <View>
            <Text style={[styles.brandTitle, { color: theme.textMain }]}>
              {title || 'AgriVision'}
            </Text>
            <View style={styles.subRow}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      backendOnline === null ? '#f59e0b' : backendOnline ? '#10b981' : '#ef4444',
                  },
                ]}
              />
              <Text style={[styles.brandSub, { color: theme.textMuted }]} numberOfLines={1}>
                {subtitle || (backendOnline ? 'FastAPI Online' : 'Backend Offline')}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.pillBtn, { backgroundColor: theme.bgInput }]}
            onPress={cycleLanguage}
            accessibilityLabel="Switch Language"
          >
            <Globe size={14} color={theme.primary} />
            <Text style={[styles.pillText, { color: theme.textMain }]}>
              {activeLang.code.toUpperCase()}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: theme.bgInput }]}
            onPress={toggleTheme}
            accessibilityLabel="Toggle Dark Mode"
          >
            {themeMode === 'dark' ? (
              <Sun size={16} color="#fbbf24" />
            ) : (
              <Moon size={16} color={theme.textSub} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: theme.bgInput }]}
            onPress={() => {
              setTempUrl(apiBaseUrl);
              setShowSettings(true);
            }}
            accessibilityLabel="Server Settings"
          >
            <Settings size={16} color={theme.primary} />
          </TouchableOpacity>

          {user && (
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: theme.criticalBg }]}
              onPress={logout}
              accessibilityLabel="Sign Out"
            >
              <LogOut size={16} color={theme.critical} />
            </TouchableOpacity>
          )}
        </View>
        </View>
      </View>

      <Modal visible={showSettings} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <Text style={[styles.modalTitle, { color: theme.textMain }]}>FastAPI Server Connection</Text>
            <Text style={[styles.modalSub, { color: theme.textSub }]}>
              Auto-detected from Expo host. Edit only if your laptop uses a custom IP or tunnel URL:
            </Text>
            <TextInput
              style={[
                styles.ipInput,
                {
                  backgroundColor: theme.bgInput,
                  color: theme.textMain,
                  borderColor: theme.borderCard,
                },
              ]}
              value={tempUrl}
              onChangeText={setTempUrl}
              placeholder="http://192.168.1.5:8000"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={[styles.modalSub, { color: theme.textSub, marginBottom: 8 }]}>
              AgriBot Garden Mascot
            </Text>
            <View style={[styles.modalRow, { justifyContent: 'flex-start', marginBottom: 14 }]}>
              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  { backgroundColor: mascotVariant === 'mr' ? theme.primary : theme.bgInput },
                ]}
                onPress={() => setMascotVariant('mr')}
              >
                <Text
                  style={[
                    styles.modalBtnText,
                    { color: mascotVariant === 'mr' ? '#ffffff' : theme.textSub },
                  ]}
                >
                  Mr. AgriBot
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  { backgroundColor: mascotVariant === 'ms' ? theme.primary : theme.bgInput },
                ]}
                onPress={() => setMascotVariant('ms')}
              >
                <Text
                  style={[
                    styles.modalBtnText,
                    { color: mascotVariant === 'ms' ? '#ffffff' : theme.textSub },
                  ]}
                >
                  Ms. AgriBot
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalRow}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.bgInput }]}
                onPress={() => {
                  resetApiBaseUrl();
                  setShowSettings(false);
                }}
              >
                <RefreshCw size={14} color={theme.textSub} />
                <Text style={[styles.modalBtnText, { color: theme.textSub }]}>Auto-Detect</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.bgInput }]}
                onPress={() => setShowSettings(false)}
              >
                <Text style={[styles.modalBtnText, { color: theme.textSub }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.primary }]}
                onPress={() => {
                  setApiBaseUrl(tempUrl);
                  setShowSettings(false);
                  setTimeout(() => probeBackend(), 200);
                }}
              >
                <Text style={[styles.modalBtnText, { color: '#ffffff' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  headerInner: {
    ...CONTAINER_WIDTH.header,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: {
    fontSize: 20,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  brandSub: {
    fontSize: 11,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  iconBtn: {
    padding: 7,
    borderRadius: 10,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    ...CONTAINER_WIDTH.narrow,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6,
  },
  modalSub: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  ipInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 14,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  modalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  modalBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
