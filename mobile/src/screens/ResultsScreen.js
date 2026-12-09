import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
} from 'react-native';
import {
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Share2,
  Sparkles,
  Bot,
  Info,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../i18n/I18nContext';
import MobileHeader from '../components/MobileHeader';
import { CONTAINER_WIDTH } from '../theme';

export default function ResultsScreen({ navigation }) {
  const { diagnosisResults, scanSpecimen, clearScan, theme } = useApp();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState('heatmap'); // 'heatmap' | 'original' | 'split'
  const [showChemPlan, setShowChemPlan] = useState(false);

  if (!diagnosisResults || !scanSpecimen) {
    return (
      <View style={[styles.root, { backgroundColor: 'transparent' }]}>
        <MobileHeader />
        <View style={styles.emptyBox}>
          <Text style={{ fontSize: 48, marginBottom: 10 }}>🍃</Text>
          <Text style={[styles.emptyTitle, { color: theme.textMain }]}>{t('results.emptyTitle')}</Text>
          <Text style={[styles.emptyDesc, { color: theme.textMuted }]}>{t('results.emptyDesc')}</Text>
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            onPress={() => navigation.navigate('Scanner')}
          >
            <Text style={styles.primaryBtnText}>Go to Scanner</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Rejection screen (non-leaf, unsupported plant species, or uncertain identification)
  if (diagnosisResults.success === false || diagnosisResults.is_leaf === false) {
    const code = diagnosisResults.code || '';
    const isUnsupported = code === 'UNSUPPORTED_SPECIES' || code === 'UNSUPPORTED_CONDITION';
    const isUncertain = code === 'UNCERTAIN_IDENTIFICATION' || code === 'UNCERTAIN_LEAF';
    const pillLabel = isUnsupported
      ? 'Unsupported Plant'
      : isUncertain
      ? 'Uncertain Identification'
      : 'Validation Rejected';
    const rejectHeading = isUnsupported
      ? 'Plant Not in Training Dataset'
      : isUncertain
      ? 'Please Upload a Clearer Image'
      : 'No Plant Leaf Detected';
    const whyHeading = isUnsupported
      ? 'Why cannot this plant be evaluated?'
      : isUncertain
      ? 'Why was identification paused?'
      : 'Why was this image rejected?';
    const whyExplanation = isUnsupported
      ? 'This plant species or disease category is outside the 38 crop-disease classes the model was trained on, so predictions are blocked to prevent false diagnoses.'
      : isUncertain
      ? 'The model could not identify the plant species or disease with sufficient confidence. Uploading a clearer close-up prevents guessing the wrong plant or condition.'
      : 'AgriVision only diagnoses crop leaves. Non-leaf inputs (fruits, flowers, stems, grass, hands, faces, objects, or blurry frames) are rejected to prevent false diagnoses.';

    return (
      <View style={[styles.root, { backgroundColor: 'transparent' }]}>
        <MobileHeader />
        <ScrollView contentContainerStyle={styles.container}>
          <View style={[styles.rejectCard, { backgroundColor: theme.bgCard, borderColor: theme.critical }]}>
            <View style={[styles.rejectPill, { backgroundColor: theme.criticalBg }]}>
              <Text style={[styles.rejectPillText, { color: theme.critical }]}>{pillLabel}</Text>
            </View>
            <Text style={[styles.rejectTitle, { color: theme.critical }]}>{rejectHeading}</Text>
            <Text style={[styles.rejectReason, { color: theme.textSub }]}>
              {diagnosisResults.reason || diagnosisResults.error}
            </Text>

            {scanSpecimen?.uri && (
              <Image
                source={{ uri: scanSpecimen.uri }}
                style={[styles.rejectImg, { borderColor: theme.criticalBorder }]}
              />
            )}

            <View style={[styles.whyBox, { backgroundColor: theme.criticalBg, borderColor: theme.criticalBorder }]}>
              <Text style={[styles.whyTitle, { color: theme.critical }]}>{whyHeading}</Text>
              <Text style={[styles.whyBody, { color: theme.textMain }]}>
                {whyExplanation}
              </Text>
              <Text style={[styles.whyTip, { color: theme.textSub }]}>• Ensure a single crop leaf is clearly visible and centered</Text>
              <Text style={[styles.whyTip, { color: theme.textSub }]}>• Avoid fruits, flowers, stems, grass, skin, or harsh glare</Text>
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: theme.primary, marginTop: 14 }]}
              onPress={() => {
                clearScan();
                navigation.navigate('Scanner');
              }}
            >
              <RotateCcw size={17} color="#ffffff" />
              <Text style={styles.primaryBtnText}>Upload Another Photo</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  const {
    plant,
    condition,
    is_healthy,
    confidence,
    inference_latency_ms,
    gradcam_heatmap_base64,
    top3_predictions,
    severity,
    treatment,
    preventionDirectives,
    influenceSummary,
  } = diagnosisResults;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `🌿 AgriVision Report\nPlant: ${plant}\nCondition: ${condition} (${(confidence * 100).toFixed(1)}%)\nSeverity: ${severity?.level || 'Moderate'}\n\nRemedy:\n${treatment?.primary || ''}`,
      });
    } catch {
      // cancelled
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: 'transparent' }]}>
      <MobileHeader />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Hero Card */}
        <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <View style={[styles.plantTag, { backgroundColor: theme.bgSoftGreen }]}>
                <Text style={[styles.plantTagText, { color: theme.primaryDark }]}>{plant} Specimen</Text>
              </View>
              <Text style={[styles.condTitle, { color: theme.textMain }]}>{condition}</Text>
              <Text style={[styles.condSub, { color: theme.textMuted }]}>
                MobileNetV3 + Grad-CAM Explainable AI
              </Text>
            </View>

            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: is_healthy ? theme.healthyBg : theme.criticalBg },
                ]}
              >
                {is_healthy ? (
                  <CheckCircle2 size={14} color={theme.healthy} />
                ) : (
                  <AlertTriangle size={14} color={theme.critical} />
                )}
                <Text
                  style={[
                    styles.statusBadgeText,
                    { color: is_healthy ? theme.healthy : theme.critical },
                  ]}
                >
                  {is_healthy ? t('results.healthy') : t('results.diseased')}
                </Text>
              </View>
              {severity && (
                <View style={[styles.sevPill, { backgroundColor: severity.bgColor }]}>
                  <Text style={{ color: severity.color, fontSize: 11, fontWeight: '800' }}>
                    {severity.level}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: theme.bgInput }]}
              onPress={() => {
                clearScan();
                navigation.navigate('Scanner');
              }}
            >
              <RotateCcw size={15} color={theme.textMain} />
              <Text style={[styles.actionText, { color: theme.textMain }]}>{t('results.scanAnother')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: theme.bgSoftGreen }]}
              onPress={handleShare}
            >
              <Share2 size={15} color={theme.primaryDark} />
              <Text style={[styles.actionText, { color: theme.primaryDark }]}>{t('results.share')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Visual Inspection Card */}
        <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <View style={styles.imgTabRow}>
            {gradcam_heatmap_base64 && (
              <TouchableOpacity
                style={[
                  styles.imgTab,
                  { backgroundColor: activeTab === 'heatmap' ? theme.primary : theme.bgInput },
                ]}
                onPress={() => setActiveTab('heatmap')}
              >
                <Text style={{ color: activeTab === 'heatmap' ? '#ffffff' : theme.textSub, fontSize: 11, fontWeight: '700' }}>
                  {t('results.tabHeatmap')}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[
                styles.imgTab,
                { backgroundColor: activeTab === 'original' ? theme.primary : theme.bgInput },
              ]}
              onPress={() => setActiveTab('original')}
            >
              <Text style={{ color: activeTab === 'original' ? '#ffffff' : theme.textSub, fontSize: 11, fontWeight: '700' }}>
                {t('results.tabOriginal')}
              </Text>
            </TouchableOpacity>
            {gradcam_heatmap_base64 && (
              <TouchableOpacity
                style={[
                  styles.imgTab,
                  { backgroundColor: activeTab === 'split' ? theme.primary : theme.bgInput },
                ]}
                onPress={() => setActiveTab('split')}
              >
                <Text style={{ color: activeTab === 'split' ? '#ffffff' : theme.textSub, fontSize: 11, fontWeight: '700' }}>
                  {t('results.tabSplit')}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {activeTab === 'split' && gradcam_heatmap_base64 ? (
            <View style={styles.splitRow}>
              <View style={styles.splitCol}>
                <Text style={[styles.splitLabel, { color: theme.textMuted }]}>📷 Original</Text>
                <Image source={{ uri: scanSpecimen.uri }} style={styles.splitImg} resizeMode="contain" />
              </View>
              <View style={styles.splitCol}>
                <Text style={[styles.splitLabel, { color: theme.textMuted }]}>🔥 Grad-CAM</Text>
                <Image
                  source={{ uri: `data:image/jpeg;base64,${gradcam_heatmap_base64}` }}
                  style={styles.splitImg}
                  resizeMode="contain"
                />
              </View>
            </View>
          ) : activeTab === 'heatmap' && gradcam_heatmap_base64 ? (
            <Image
              source={{ uri: `data:image/jpeg;base64,${gradcam_heatmap_base64}` }}
              style={styles.singleImg}
              resizeMode="contain"
            />
          ) : (
            <Image source={{ uri: scanSpecimen.uri }} style={styles.singleImg} resizeMode="contain" />
          )}

          {/* Metrics Row */}
          <View style={styles.metricsRow}>
            <View style={[styles.metricBox, { backgroundColor: theme.bgInput }]}>
              <Text style={[styles.metricLabel, { color: theme.textMuted }]}>{t('results.confidence')}</Text>
              <Text style={[styles.metricBig, { color: theme.primary }]}>
                {((confidence || 0) * 100).toFixed(1)}%
              </Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: theme.bgInput }]}>
              <Text style={[styles.metricLabel, { color: theme.textMuted }]}>Latency</Text>
              <Text style={[styles.metricBig, { color: theme.textMain }]}>
                {inference_latency_ms || 12} ms
              </Text>
            </View>
          </View>
        </View>

        {/* Ask Dr. AgriBot CTA */}
        <TouchableOpacity
          style={[styles.botBanner, { backgroundColor: theme.primary }]}
          onPress={() => navigation.navigate('AgriBot')}
        >
          <Bot size={22} color="#ffffff" />
          <View style={{ flex: 1 }}>
            <Text style={styles.botBannerTitle}>Questions about this diagnosis?</Text>
            <Text style={styles.botBannerSub}>
              Chat or speak with Dr. AgriBot in English, हिन्दी, or ಕನ್ನಡ (or raise a ticket)
            </Text>
          </View>
        </TouchableOpacity>

        {/* Treatment Plan Card */}
        <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <View style={styles.secHeader}>
            <Sparkles size={18} color={theme.primary} />
            <Text style={[styles.secTitle, { color: theme.textMain }]}>{t('results.treatmentTitle')}</Text>
          </View>

          <View style={styles.planToggleRow}>
            <TouchableOpacity
              style={[
                styles.planChip,
                { backgroundColor: !showChemPlan ? theme.bgSoftGreen : theme.bgInput },
              ]}
              onPress={() => setShowChemPlan(false)}
            >
              <Text style={{ color: !showChemPlan ? theme.primaryDark : theme.textSub, fontSize: 12, fontWeight: '700' }}>
                {t('results.organicBadge')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.planChip,
                { backgroundColor: showChemPlan ? theme.warningBg : theme.bgInput },
              ]}
              onPress={() => setShowChemPlan(true)}
            >
              <Text style={{ color: showChemPlan ? theme.warning : theme.textSub, fontSize: 12, fontWeight: '700' }}>
                {t('results.chemicalBadge')}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.planBody, { color: theme.textMain }]}>
            {showChemPlan ? treatment?.chemicalPlan : treatment?.organicPlan || treatment?.primary}
          </Text>
        </View>

        {/* Influence Summary */}
        {influenceSummary?.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <View style={styles.secHeader}>
              <Info size={18} color="#2563eb" />
              <Text style={[styles.secTitle, { color: theme.textMain }]}>{t('results.influenceTitle')}</Text>
            </View>
            {influenceSummary.map((item, idx) => (
              <Text key={idx} style={[styles.listText, { color: theme.textSub }]}>
                {item}
              </Text>
            ))}
          </View>
        )}

        {/* Preventative Measures */}
        {preventionDirectives?.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <Text style={[styles.secTitle, { color: theme.textMain, marginBottom: 8 }]}>
              {t('results.preventionTitle')}
            </Text>
            {preventionDirectives.map((tip, idx) => (
              <View key={idx} style={styles.tipRow}>
                <CheckCircle2 size={15} color={theme.primary} />
                <Text style={[styles.listText, { color: theme.textSub, flex: 1 }]}>{tip}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Top 3 Probabilities */}
        {top3_predictions?.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <Text style={[styles.secTitle, { color: theme.textMain, marginBottom: 10 }]}>
              Top-3 Neural Network Predictions
            </Text>
            {top3_predictions.map((p, idx) => (
              <View key={idx} style={styles.probRow}>
                <View style={styles.probLabelRow}>
                  <Text style={[styles.probName, { color: theme.textMain }]} numberOfLines={1}>
                    {p.class.replace(/___/g, ' - ').replace(/_/g, ' ')}
                  </Text>
                  <Text style={[styles.probPct, { color: theme.primary }]}>
                    {(p.probability * 100).toFixed(1)}%
                  </Text>
                </View>
                <View style={[styles.probTrack, { backgroundColor: theme.bgInput }]}>
                  <View
                    style={[
                      styles.probFill,
                      { width: `${Math.min(p.probability * 100, 100)}%`, backgroundColor: theme.primary },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { ...CONTAINER_WIDTH.wide, paddingVertical: 16, paddingHorizontal: 8, paddingBottom: 36, gap: 12 },
  emptyBox: { ...CONTAINER_WIDTH.standard, flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyTitle: { fontSize: 19, fontWeight: '800', marginBottom: 6 },
  emptyDesc: { fontSize: 13, textAlign: 'center', marginBottom: 16 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 12,
  },
  primaryBtnText: { color: '#ffffff', fontWeight: '800', fontSize: 14 },
  rejectCard: { borderRadius: 18, padding: 18, borderWidth: 2 },
  rejectPill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginBottom: 8 },
  rejectPillText: { fontSize: 11, fontWeight: '800' },
  rejectTitle: { fontSize: 22, fontWeight: '900', marginBottom: 6 },
  rejectReason: { fontSize: 14, lineHeight: 20, marginBottom: 14 },
  rejectImg: { width: '100%', height: 180, borderRadius: 12, borderWidth: 2, marginBottom: 14 },
  whyBox: { padding: 12, borderRadius: 12, borderWidth: 1, gap: 4 },
  whyTitle: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  whyBody: { fontSize: 13, lineHeight: 18, marginBottom: 4 },
  whyTip: { fontSize: 12 },
  card: { borderRadius: 18, padding: 15, borderWidth: 1 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  plantTag: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginBottom: 6 },
  plantTagText: { fontSize: 11, fontWeight: '800' },
  condTitle: { fontSize: 21, fontWeight: '900' },
  condSub: { fontSize: 12, marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  statusBadgeText: { fontSize: 11, fontWeight: '800' },
  sevPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  actionText: { fontSize: 12, fontWeight: '700' },
  imgTabRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  imgTab: { flex: 1, paddingVertical: 8, paddingHorizontal: 6, borderRadius: 10, alignItems: 'center' },
  singleImg: { width: '100%', height: 220, borderRadius: 12 },
  splitRow: { flexDirection: 'row', gap: 8 },
  splitCol: { flex: 1, alignItems: 'center' },
  splitLabel: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
  splitImg: { width: '100%', height: 150, borderRadius: 10 },
  metricsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  metricBox: { flex: 1, padding: 12, borderRadius: 12, alignItems: 'center' },
  metricLabel: { fontSize: 11, fontWeight: '600' },
  metricBig: { fontSize: 20, fontWeight: '900', marginTop: 2 },
  botBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 15,
    borderRadius: 16,
  },
  botBannerTitle: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
  botBannerSub: { color: '#ecfdf5', fontSize: 12, marginTop: 2 },
  secHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  secTitle: { fontSize: 15, fontWeight: '800' },
  planToggleRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  planChip: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, alignItems: 'center' },
  planBody: { fontSize: 13, lineHeight: 20 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 6 },
  listText: { fontSize: 13, lineHeight: 19 },
  probRow: { marginBottom: 10 },
  probLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  probName: { fontSize: 12, fontWeight: '600', flex: 1, paddingRight: 8 },
  probPct: { fontSize: 12, fontWeight: '800' },
  probTrack: { height: 7, borderRadius: 999, overflow: 'hidden' },
  probFill: { height: '100%', borderRadius: 999 },
});
