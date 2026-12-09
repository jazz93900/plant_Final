import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../i18n/I18nContext';
import { CONTAINER_WIDTH } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login, register, loginDemo, hasCompletedQuestionnaire, theme } = useApp();
  const { t } = useTranslation();

  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const proceedAfterAuth = () => {
    if (hasCompletedQuestionnaire) {
      navigation.replace('MainTabs');
    } else {
      navigation.replace('Questionnaire');
    }
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      if (isSignUp) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      proceedAfterAuth();
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    await loginDemo();
    proceedAfterAuth();
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: 'transparent' }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <View style={styles.header}>
              <View style={[styles.badgeIcon, { backgroundColor: theme.bgSoftGreen }]}>
                <Text style={{ fontSize: 28 }}>🌿</Text>
              </View>
              <Text style={[styles.title, { color: theme.textMain }]}>
                {isSignUp ? t('auth.signUpTitle') : t('auth.signInTitle')}
              </Text>
              <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                {t('auth.subtitle')}
              </Text>
            </View>

            {Boolean(errorMsg) && (
              <View style={[styles.errorBanner, { backgroundColor: theme.criticalBg, borderColor: theme.criticalBorder }]}>
                <Text style={[styles.errorText, { color: theme.critical }]}>⚠️ {errorMsg}</Text>
              </View>
            )}

            {isSignUp && (
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.textMain }]}>{t('auth.nameLabel')}</Text>
                <View style={[styles.inputWrap, { backgroundColor: theme.bgInput, borderColor: theme.borderCard }]}>
                  <User size={18} color={theme.textMuted} />
                  <TextInput
                    style={[styles.input, { color: theme.textMain }]}
                    placeholder={t('auth.namePlaceholder')}
                    placeholderTextColor={theme.textMuted}
                    value={name}
                    onChangeText={setName}
                  />
                </View>
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.textMain }]}>{t('auth.emailLabel')}</Text>
              <View style={[styles.inputWrap, { backgroundColor: theme.bgInput, borderColor: theme.borderCard }]}>
                <Mail size={18} color={theme.textMuted} />
                <TextInput
                  style={[styles.input, { color: theme.textMain }]}
                  placeholder={t('auth.emailPlaceholder')}
                  placeholderTextColor={theme.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.textMain }]}>{t('auth.passwordLabel')}</Text>
              <View style={[styles.inputWrap, { backgroundColor: theme.bgInput, borderColor: theme.borderCard }]}>
                <Lock size={18} color={theme.textMuted} />
                <TextInput
                  style={[styles.input, { color: theme.textMain }]}
                  placeholder={t('auth.passwordPlaceholder')}
                  placeholderTextColor={theme.textMuted}
                  secureTextEntry={!showPwd}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPwd((v) => !v)}>
                  {showPwd ? <EyeOff size={18} color={theme.textMuted} /> : <Eye size={18} color={theme.textMuted} />}
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: theme.primary }]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <Text style={styles.submitText}>
                    {isSignUp ? t('auth.signUpBtn') : t('auth.signInBtn')}
                  </Text>
                  <ArrowRight size={18} color="#ffffff" />
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.demoBtn, { backgroundColor: theme.bgSoftGreen, borderColor: theme.borderGreen }]}
              onPress={handleDemo}
            >
              <Sparkles size={16} color={theme.primary} />
              <Text style={[styles.demoText, { color: theme.primaryDark }]}>
                {t('auth.demoLoginBtn')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.toggleBtn} onPress={() => setIsSignUp((v) => !v)}>
              <Text style={[styles.toggleText, { color: theme.primary }]}>
                {isSignUp ? t('auth.toggleToSignIn') : t('auth.toggleToSignUp')}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    ...CONTAINER_WIDTH.narrow,
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 8,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 18,
  },
  badgeIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  errorBanner: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    gap: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 4,
  },
  submitText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
  },
  demoText: {
    fontSize: 13,
    fontWeight: '700',
  },
  toggleBtn: {
    marginTop: 14,
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
