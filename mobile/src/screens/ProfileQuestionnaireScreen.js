import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../i18n/I18nContext';
import { CONTAINER_WIDTH } from '../theme';

export default function ProfileQuestionnaireScreen({ navigation }) {
  const { gardeningProfile, saveProfile, theme } = useApp();
  const { t } = useTranslation();

  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({
    crops: gardeningProfile?.crops || ['Vegetables'],
    gardenLocation: gardeningProfile?.gardenLocation || 'Backyard / Garden Beds',
    experience: gardeningProfile?.experience || 'Intermediate',
    treatmentPref: gardeningProfile?.treatmentPref || 'organic',
    checkFrequency: gardeningProfile?.checkFrequency || 'Daily',
    helpPriorities: gardeningProfile?.helpPriorities || ['Disease & Pest Detection', 'Watering Guidance'],
  });
  const [errorMsg, setErrorMsg] = useState('');

  const questions = [
    {
      step: 1,
      id: 'crops',
      isMulti: true,
      title: t('questionnaire.q1.title'),
      subtitle: t('questionnaire.q1.subtitle'),
      options: [
        { id: 'Vegetables', label: t('questionnaire.q1.vegetables'), desc: t('questionnaire.q1.vegetablesDesc'), icon: '🍅' },
        { id: 'Fruits', label: t('questionnaire.q1.fruits'), desc: t('questionnaire.q1.fruitsDesc'), icon: '🍓' },
        { id: 'Flowers', label: t('questionnaire.q1.flowers'), desc: t('questionnaire.q1.flowersDesc'), icon: '🌹' },
        { id: 'Herbs', label: t('questionnaire.q1.herbs'), desc: t('questionnaire.q1.herbsDesc'), icon: '🌿' },
        { id: 'Indoor Plants', label: t('questionnaire.q1.indoor'), desc: t('questionnaire.q1.indoorDesc'), icon: '🪴' },
        { id: 'Field Crops', label: t('questionnaire.q1.field'), desc: t('questionnaire.q1.fieldDesc'), icon: '🌾' },
      ],
    },
    {
      step: 2,
      id: 'gardenLocation',
      isMulti: false,
      title: t('questionnaire.q2.title'),
      subtitle: t('questionnaire.q2.subtitle'),
      options: [
        { id: 'Balcony / Railing', label: t('questionnaire.q2.balcony'), desc: t('questionnaire.q2.balconyDesc'), icon: '🪴' },
        { id: 'Terrace / Rooftop', label: t('questionnaire.q2.terrace'), desc: t('questionnaire.q2.terraceDesc'), icon: '☀️' },
        { id: 'Backyard / Garden Beds', label: t('questionnaire.q2.backyard'), desc: t('questionnaire.q2.backyardDesc'), icon: '🏡' },
        { id: 'Agricultural Farm', label: t('questionnaire.q2.farm'), desc: t('questionnaire.q2.farmDesc'), icon: '🚜' },
        { id: 'Indoors / Windowsill', label: t('questionnaire.q2.indoor'), desc: t('questionnaire.q2.indoorDesc'), icon: '🛋️' },
      ],
    },
    {
      step: 3,
      id: 'experience',
      isMulti: false,
      title: t('questionnaire.q3.title'),
      subtitle: t('questionnaire.q3.subtitle'),
      options: [
        { id: 'Beginner', label: t('questionnaire.q3.beginner'), desc: t('questionnaire.q3.beginnerDesc'), icon: '🌱' },
        { id: 'Intermediate', label: t('questionnaire.q3.intermediate'), desc: t('questionnaire.q3.intermediateDesc'), icon: '🌿' },
        { id: 'Expert', label: t('questionnaire.q3.expert'), desc: t('questionnaire.q3.expertDesc'), icon: '🌳' },
      ],
    },
    {
      step: 4,
      id: 'treatmentPref',
      isMulti: false,
      title: t('questionnaire.q4.title'),
      subtitle: t('questionnaire.q4.subtitle'),
      options: [
        { id: 'organic', label: t('questionnaire.q4.organic'), desc: t('questionnaire.q4.organicDesc'), icon: '🍃' },
        { id: 'mixed', label: t('questionnaire.q4.mixed'), desc: t('questionnaire.q4.mixedDesc'), icon: '⚖️' },
        { id: 'chemical', label: t('questionnaire.q4.chemical'), desc: t('questionnaire.q4.chemicalDesc'), icon: '🧪' },
      ],
    },
    {
      step: 5,
      id: 'checkFrequency',
      isMulti: false,
      title: t('questionnaire.q5.title'),
      subtitle: t('questionnaire.q5.subtitle'),
      options: [
        { id: 'Daily', label: t('questionnaire.q5.daily'), desc: t('questionnaire.q5.dailyDesc'), icon: '☀️' },
        { id: 'Once or Twice a Week', label: t('questionnaire.q5.weekly'), desc: t('questionnaire.q5.weeklyDesc'), icon: '📅' },
        { id: 'Occasionally', label: t('questionnaire.q5.occasional'), desc: t('questionnaire.q5.occasionalDesc'), icon: '🔍' },
      ],
    },
    {
      step: 6,
      id: 'helpPriorities',
      isMulti: true,
      title: t('questionnaire.q6.title'),
      subtitle: t('questionnaire.q6.subtitle'),
      options: [
        { id: 'Disease & Pest Detection', label: t('questionnaire.q6.disease'), desc: t('questionnaire.q6.diseaseDesc'), icon: '🔬' },
        { id: 'Watering Guidance', label: t('questionnaire.q6.watering'), desc: t('questionnaire.q6.wateringDesc'), icon: '💧' },
        { id: 'Insects & Pests', label: t('questionnaire.q6.pests'), desc: t('questionnaire.q6.pestsDesc'), icon: '🐛' },
        { id: 'Fertilizer & Soil Nutrition', label: t('questionnaire.q6.fertilizer'), desc: t('questionnaire.q6.fertilizerDesc'), icon: '🌱' },
        { id: 'Microclimate Weather Alerts', label: t('questionnaire.q6.weather'), desc: t('questionnaire.q6.weatherDesc'), icon: '⛅' },
      ],
    },
  ];

  const currentQ = questions[step - 1];
  const progressPct = (step / 6) * 100;

  const toggleOption = (optionId) => {
    setErrorMsg('');
    setAnswers((prev) => {
      if (currentQ.isMulti) {
        const list = prev[currentQ.id] || [];
        const exists = list.includes(optionId);
        return {
          ...prev,
          [currentQ.id]: exists ? list.filter((i) => i !== optionId) : [...list, optionId],
        };
      }
      return { ...prev, [currentQ.id]: optionId };
    });
  };

  const handleNext = async () => {
    const val = answers[currentQ.id];
    if (currentQ.isMulti ? !val || val.length === 0 : !val) {
      setErrorMsg('Please select at least one option to continue.');
      return;
    }
    if (step < 6) {
      setStep(step + 1);
    } else {
      await saveProfile(answers);
      navigation.replace('MainTabs');
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: 'transparent' }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <View style={styles.progressHeader}>
            <Text style={[styles.stepCounter, { color: theme.primary }]}>
              {t('questionnaire.stepOf', { current: step, total: 6 })}
            </Text>
            <Text style={[styles.progressLabel, { color: theme.textMuted }]}>
              {Math.round(progressPct)}%
            </Text>
          </View>

          <View style={[styles.progressTrack, { backgroundColor: theme.bgInput }]}>
            <View style={[styles.progressFill, { width: `${progressPct}%`, backgroundColor: theme.primary }]} />
          </View>

          <Text style={[styles.title, { color: theme.textMain }]}>{currentQ.title}</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>{currentQ.subtitle}</Text>

          {Boolean(errorMsg) && (
            <View style={[styles.errBox, { backgroundColor: theme.criticalBg, borderColor: theme.criticalBorder }]}>
              <Text style={{ color: theme.critical, fontSize: 13, fontWeight: '600' }}>{errorMsg}</Text>
            </View>
          )}

          <View style={styles.optionsList}>
            {currentQ.options.map((opt) => {
              const selected = currentQ.isMulti
                ? (answers[currentQ.id] || []).includes(opt.id)
                : answers[currentQ.id] === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.optionCard,
                    {
                      backgroundColor: selected ? theme.bgSoftGreen : theme.bgInput,
                      borderColor: selected ? theme.primary : theme.borderCard,
                    },
                  ]}
                  onPress={() => toggleOption(opt.id)}
                >
                  <Text style={styles.optionIcon}>{opt.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.optionTitle, { color: theme.textMain }]}>{opt.label}</Text>
                    <Text style={[styles.optionDesc, { color: theme.textMuted }]}>{opt.desc}</Text>
                  </View>
                  {selected && <CheckCircle2 size={20} color={theme.primary} />}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.navRow}>
            {step > 1 ? (
              <TouchableOpacity
                style={[styles.backBtn, { backgroundColor: theme.bgInput }]}
                onPress={handleBack}
              >
                <ArrowLeft size={16} color={theme.textMain} />
                <Text style={[styles.backText, { color: theme.textMain }]}>{t('questionnaire.back')}</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}

            <TouchableOpacity
              style={[styles.nextBtn, { backgroundColor: theme.primary }]}
              onPress={handleNext}
            >
              <Text style={styles.nextText}>
                {step === 6 ? t('questionnaire.finish') : t('questionnaire.next')}
              </Text>
              {step === 6 ? <Sparkles size={16} color="#ffffff" /> : <ArrowRight size={16} color="#ffffff" />}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { ...CONTAINER_WIDTH.narrow, paddingVertical: 16, paddingHorizontal: 8, paddingBottom: 36, flexGrow: 1, justifyContent: 'center' },
  card: { borderRadius: 20, padding: 18, borderWidth: 1 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  stepCounter: { fontSize: 12, fontWeight: '800' },
  progressLabel: { fontSize: 12, fontWeight: '700' },
  progressTrack: { height: 7, borderRadius: 999, overflow: 'hidden', marginBottom: 16 },
  progressFill: { height: '100%', borderRadius: 999 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 13, lineHeight: 18, marginBottom: 16 },
  errBox: { padding: 10, borderRadius: 10, borderWidth: 1, marginBottom: 12 },
  optionsList: { gap: 10, marginBottom: 18 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  optionIcon: { fontSize: 24 },
  optionTitle: { fontSize: 14, fontWeight: '700' },
  optionDesc: { fontSize: 12, marginTop: 2 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backText: { fontSize: 13, fontWeight: '700' },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 12,
  },
  nextText: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
});
