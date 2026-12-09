import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { ArrowLeft, ArrowRight, Clock, Activity, Droplets, Sprout } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../i18n/I18nContext';
import MobileHeader from '../components/MobileHeader';
import { CONTAINER_WIDTH } from '../theme';

export default function TriageScreen({ navigation }) {
  const { scanSpecimen, triageData, setTriageData, executeDiagnosis, isDiagnosing, theme } = useApp();
  const { t } = useTranslation();

  const [duration, setDuration] = useState(triageData.duration || '2 to 3 days ago');
  const [spread, setSpread] = useState(triageData.spread || 'Isolated to one leaf');
  const [care, setCare] = useState(triageData.care || 'No recent inputs');
  const [part, setPart] = useState(triageData.part || 'Lower older leaves');
  const [notes, setNotes] = useState(triageData.notes || '');

  const durationOptions = [
    { id: 'Just today / 24 hrs', label: t('triage.duration1') },
    { id: '2 to 3 days ago', label: t('triage.duration2') },
    { id: 'Over a week (spreading)', label: t('triage.duration3') },
  ];

  const spreadOptions = [
    { id: 'Isolated to one leaf', label: t('triage.spread1') },
    { id: 'Spreading to neighboring foliage', label: t('triage.spread2') },
    { id: 'Severe canopy outbreak', label: t('triage.spread3') },
  ];

  const careOptions = [
    { id: 'No recent inputs', label: t('triage.care1') },
    { id: 'Overhead hose/sprinkler watering', label: t('triage.care2') },
    { id: 'Fertilizer applied', label: t('triage.care3') },
    { id: 'Organic Neem spray', label: t('triage.care4') },
    { id: 'Chemical fungicide spray', label: t('triage.care5') },
  ];

  const partOptions = [
    { id: 'Lower older leaves', label: t('triage.part1') },
    { id: 'New top shoots & buds', label: t('triage.part2') },
    { id: 'Stems & fruit', label: t('triage.part3') },
  ];

  const handleRun = async () => {
    const updated = { duration, spread, care, part, notes: notes.trim() };
    setTriageData(updated);
    try {
      await executeDiagnosis(updated);
      navigation.navigate('Results');
    } catch (err) {
      Alert.alert('Prediction Error', err.message || 'Unable to reach FastAPI server.');
    }
  };

  const renderGroup = (icon, title, options, selectedVal, onSelect) => (
    <View style={[styles.groupCard, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
      <View style={styles.groupHeader}>
        {icon}
        <Text style={[styles.groupTitle, { color: theme.textMain }]}>{title}</Text>
      </View>
      <View style={styles.optionsWrap}>
        {options.map((opt) => {
          const active = selectedVal === opt.id;
          return (
            <TouchableOpacity
              key={opt.id}
              style={[
                styles.optBtn,
                {
                  backgroundColor: active ? theme.bgSoftGreen : theme.bgInput,
                  borderColor: active ? theme.primary : theme.borderCard,
                },
              ]}
              onPress={() => onSelect(opt.id)}
            >
              <Text
                style={[
                  styles.optText,
                  { color: active ? theme.primaryDark : theme.textMain },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: 'transparent' }]}>
      <MobileHeader />
      <ScrollView contentContainerStyle={styles.container}>
        {scanSpecimen?.uri && (
          <View style={[styles.thumbBar, { backgroundColor: theme.bgCard, borderColor: theme.borderGreen }]}>
            <Image source={{ uri: scanSpecimen.uri }} style={styles.thumbImg} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.thumbBadge, { color: theme.primary }]}>🍃 Specimen Attached</Text>
              <Text style={[styles.thumbSub, { color: theme.textMuted }]}>
                AI leaf features ready for triage synthesis
              </Text>
            </View>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backIconBtn}>
              <ArrowLeft size={16} color={theme.textSub} />
            </TouchableOpacity>
          </View>
        )}

        <Text style={[styles.heading, { color: theme.textMain }]}>{t('triage.heading')}</Text>
        <Text style={[styles.subheading, { color: theme.textMuted }]}>{t('triage.subtitle')}</Text>

        {renderGroup(<Clock size={18} color={theme.primary} />, t('triage.durationTitle'), durationOptions, duration, setDuration)}
        {renderGroup(<Activity size={18} color={theme.primary} />, t('triage.spreadTitle'), spreadOptions, spread, setSpread)}
        {renderGroup(<Droplets size={18} color={theme.primary} />, t('triage.careTitle'), careOptions, care, setCare)}
        {renderGroup(<Sprout size={18} color={theme.primary} />, t('triage.partTitle'), partOptions, part, setPart)}

        <View style={[styles.groupCard, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <Text style={[styles.groupTitle, { color: theme.textMain, marginBottom: 8 }]}>
            {t('triage.notesLabel')}
          </Text>
          <TextInput
            style={[
              styles.notesInput,
              { backgroundColor: theme.bgInput, color: theme.textMain, borderColor: theme.borderCard },
            ]}
            multiline
            numberOfLines={3}
            maxLength={300}
            placeholder={t('triage.notesPlaceholder')}
            placeholderTextColor={theme.textMuted}
            value={notes}
            onChangeText={setNotes}
          />
          <Text style={[styles.charCount, { color: theme.textMuted }]}>
            {t('triage.charsRemaining', { current: notes.length })}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: theme.primary }]}
          onPress={handleRun}
          disabled={isDiagnosing}
        >
          {isDiagnosing ? (
            <>
              <ActivityIndicator color="#ffffff" size="small" />
              <Text style={styles.submitText}>{t('triage.submitting')}</Text>
            </>
          ) : (
            <>
              <Text style={styles.submitText}>{t('triage.submitBtn')}</Text>
              <ArrowRight size={18} color="#ffffff" />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { ...CONTAINER_WIDTH.standard, paddingVertical: 16, paddingHorizontal: 8, paddingBottom: 36 },
  thumbBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  thumbImg: { width: 52, height: 52, borderRadius: 10 },
  thumbBadge: { fontSize: 13, fontWeight: '800' },
  thumbSub: { fontSize: 11, marginTop: 2 },
  backIconBtn: { padding: 8 },
  heading: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  subheading: { fontSize: 13, marginBottom: 14, lineHeight: 18 },
  groupCard: { borderRadius: 16, padding: 14, borderWidth: 1, marginBottom: 12 },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  groupTitle: { fontSize: 14, fontWeight: '700', flex: 1 },
  optionsWrap: { gap: 8 },
  optBtn: { paddingHorizontal: 12, paddingVertical: 11, borderRadius: 10, borderWidth: 1.5 },
  optText: { fontSize: 13, fontWeight: '600' },
  notesInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: { fontSize: 11, textAlign: 'right', marginTop: 4 },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 6,
  },
  submitText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
});
