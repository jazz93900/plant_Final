import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowRight, Globe, ShieldCheck, Sparkles, Flame, Bot } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation, SUPPORTED_LANGUAGES } from '../i18n/I18nContext';
import { CONTAINER_WIDTH } from '../theme';

const BRAND_ROTATIONS = [
  {
    code: 'en',
    name: 'AgriVision',
    quote: 'Save a plant today, and it will feed the world tomorrow.',
  },
  {
    code: 'hi',
    name: 'एग्रीविज़न',
    quote: 'आज एक पौधे की रक्षा करें, कल वह पूरे संसार का पोषण करेगा।',
  },
  {
    code: 'kn',
    name: 'ಅಗ್ರಿವಿಷನ್',
    quote: 'ಇಂದು ಒಂದು ಗಿಡವನ್ನು ಉಳಿಸಿ, ನಾಳೆ ಅದು ಜಗತ್ತನ್ನು ಪೋಷಿಸುತ್ತದೆ.',
  },
];

export default function SplashScreen({ navigation }) {
  const { user, hasCompletedQuestionnaire, theme } = useApp();
  const { language, setLanguage, t } = useTranslation();
  const [rotIdx, setRotIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setRotIdx((prev) => (prev + 1) % BRAND_ROTATIONS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleStart = () => {
    if (user) {
      if (hasCompletedQuestionnaire) {
        navigation.replace('MainTabs');
      } else {
        navigation.replace('Questionnaire');
      }
    } else {
      navigation.navigate('Login');
    }
  };

  const currentBrand = BRAND_ROTATIONS[rotIdx];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: 'transparent' }]}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Top Language Switcher (English, Hindi, Kannada) */}
        <View style={[styles.langBar, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <Globe size={15} color={theme.primary} />
          {SUPPORTED_LANGUAGES.map((l) => {
            const active = language === l.code;
            return (
              <TouchableOpacity
                key={l.code}
                style={[
                  styles.langChip,
                  active && { backgroundColor: theme.primary },
                ]}
                onPress={() => setLanguage(l.code)}
              >
                <Text
                  style={[
                    styles.langChipText,
                    { color: active ? '#ffffff' : theme.textSub },
                  ]}
                >
                  {l.native}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Botanical Hero */}
        <View style={styles.heroCenter}>
          <View style={[styles.logoRing, { backgroundColor: theme.bgSoftGreen, borderColor: theme.borderGreen }]}>
            <Text style={styles.logoEmoji}>🌿</Text>
          </View>

          <Text style={[styles.mainTitle, { color: theme.textMain }]}>
            AgriVision
          </Text>
          <Text style={[styles.altTitle, { color: theme.primary }]}>
            {currentBrand.name} • एग्रीविज़न • ಅಗ್ರಿವಿಷನ್
          </Text>
          <Text style={[styles.tagline, { color: theme.textSub }]}>
            {t('brand.tagline')}
          </Text>

          <View style={[styles.quoteCard, { backgroundColor: theme.bgCard, borderColor: theme.borderGreen }]}>
            <Sparkles size={16} color={theme.primary} />
            <Text style={[styles.quoteText, { color: theme.textMain }]}>
              “{currentBrand.quote}”
            </Text>
          </View>
        </View>

        {/* Highlights */}
        <View style={styles.featuresGrid}>
          <View style={[styles.featureRow, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <ShieldCheck size={20} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureTitle, { color: theme.textMain }]}>
                38-Class Leaf AI + Botanical Gate
              </Text>
              <Text style={[styles.featureDesc, { color: theme.textMuted }]}>
                Rejects non-leaf photos, green fruits, and blurry shots automatically.
              </Text>
            </View>
          </View>

          <View style={[styles.featureRow, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <Flame size={20} color="#ef4444" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureTitle, { color: theme.textMain }]}>
                Grad-CAM Visual Explainability
              </Text>
              <Text style={[styles.featureDesc, { color: theme.textMuted }]}>
                Side-by-side lesion heatmaps + organic & chemical dosage plans.
              </Text>
            </View>
          </View>

          <View style={[styles.featureRow, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <Bot size={20} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.featureTitle, { color: theme.textMain }]}>
                Sarvam AI Voice & Chat (EN / HI / KN)
              </Text>
              <Text style={[styles.featureDesc, { color: theme.textMuted }]}>
                Talk to Dr. AgriBot in English, Hindi, or Kannada with ticket support.
              </Text>
            </View>
          </View>
        </View>

        {/* Primary CTA */}
        <TouchableOpacity
          style={[styles.ctaBtn, { backgroundColor: theme.primary }]}
          onPress={handleStart}
        >
          <Text style={styles.ctaText}>{t('brand.cta')}</Text>
          <ArrowRight size={20} color="#ffffff" />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    ...CONTAINER_WIDTH.standard,
    paddingVertical: 20,
    paddingHorizontal: 8,
    paddingBottom: 36,
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  langBar: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 16,
  },
  langChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  langChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  heroCenter: {
    alignItems: 'center',
    marginVertical: 10,
  },
  logoRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoEmoji: {
    fontSize: 54,
  },
  mainTitle: {
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  altTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 16,
    lineHeight: 20,
  },
  quoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  quoteText: {
    flex: 1,
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 19,
  },
  featuresGrid: {
    gap: 10,
    marginVertical: 18,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  featureDesc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  ctaText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
});
