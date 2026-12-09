import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  Alert,
} from 'react-native';
import {
  PhoneCall,
  Bot,
  Camera,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  CheckCircle2,
  Sparkles,
  Globe,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation, SUPPORTED_LANGUAGES } from '../i18n/I18nContext';
import { HELPLINE_NUMBER, createSupportTicketApi } from '../config/api';
import MobileHeader from '../components/MobileHeader';
import { CONTAINER_WIDTH } from '../theme';

const FAQS = [
  {
    q: 'How does AgriVision diagnose plant diseases?',
    a: 'AgriVision uses an edge-optimized MobileNetV3 CNN trained on 38 crop disease classes, verified by a Botanical + CLIP Leaf Gate and visualized with Grad-CAM heatmaps.',
  },
  {
    q: 'What is Grad-CAM and how do I read the heatmap?',
    a: 'Red/orange areas show where the AI detected pathogenic spots or necrosis; blue/green zones indicate healthy tissue.',
  },
  {
    q: 'When should I choose organic vs chemical fungicides?',
    a: 'For early spots or home gardens, use Neem oil (5ml/L) or Bacillus subtilis. For severe commercial outbreaks like Late Blight, targeted copper or systemic sprays may be needed.',
  },
];

export default function SupportScreen({ navigation }) {
  const {
    apiBaseUrl,
    tickets,
    addTicket,
    diagnosisResults,
    locationLabel,
    theme,
  } = useApp();
  const { language, setLanguage, t } = useTranslation();

  const [expandedFaq, setExpandedFaq] = useState(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [msg, setMsg] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const handleCallHelpline = () => {
    const url = `tel:${HELPLINE_NUMBER}`;
    Linking.canOpenURL(url)
      .then((ok) => {
        if (ok) Linking.openURL(url);
        else Alert.alert('Toll-Free Helpline', `Please dial ${HELPLINE_NUMBER}`);
      })
      .catch(() => Alert.alert('Toll-Free Helpline', `Please dial ${HELPLINE_NUMBER}`));
  };

  const handleTicketSubmit = async () => {
    if (!name.trim() || !msg.trim()) {
      Alert.alert('Missing Details', 'Please enter your name and describe your crop issue.');
      return;
    }
    const payload = {
      crop: diagnosisResults?.plant || 'Crop Specimen',
      disease: diagnosisResults?.condition
        ? `${diagnosisResults.plant} ${diagnosisResults.condition}`
        : 'Farmer Inquiry',
      severity: diagnosisResults?.severity?.level || 'Moderate',
      urgency: diagnosisResults?.severity?.critical ? 'Critical' : 'Moderate',
      location: locationLabel || 'Field Location',
      notes: `${name.trim()} (${contact.trim() || 'N/A'}): ${msg.trim()}`,
      source: 'mobile_support_form',
    };
    try {
      const res = await createSupportTicketApi(apiBaseUrl, payload);
      if (res?.ticket) {
        addTicket(res.ticket);
        setSubmittedId(res.ticket.id);
      }
    } catch {
      const id = `AGRI-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      addTicket({ ...payload, id, date: 'Just now', status: 'Submitted' });
      setSubmittedId(id);
    }
    setName('');
    setContact('');
    setMsg('');
  };

  return (
    <View style={[styles.root, { backgroundColor: 'transparent' }]}>
      <MobileHeader />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Helpline Hero */}
        <View style={[styles.heroCard, { backgroundColor: theme.primaryDeep }]}>
          <Text style={styles.heroBadge}>TOLL-FREE GOVERNMENT HOTLINE</Text>
          <Text style={styles.heroTitle}>{t('support.helplineTitle')}</Text>
          <Text style={styles.heroDesc}>{t('support.helplineDesc')}</Text>
          <TouchableOpacity style={styles.callBtn} onPress={handleCallHelpline}>
            <PhoneCall size={18} color={theme.primaryDeep} />
            <Text style={[styles.callBtnText, { color: theme.primaryDeep }]}>
              {t('support.callBtn')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Open Dedicated Dr. AgriBot Tab */}
        <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderGreen }]}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <View style={[styles.botAvatar, { backgroundColor: theme.primary }]}>
                <Bot size={20} color="#ffffff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: theme.textMain }]}>{t('chat.title')}</Text>
                <Text style={[styles.cardSub, { color: theme.textMuted }]}>{t('chat.subtitle')}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.openBotBtn, { backgroundColor: theme.primary }]}
              onPress={() => navigation.navigate('AgriBot')}
            >
              <Sparkles size={14} color="#ffffff" />
              <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '800' }}>Open</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Photography Guide */}
        <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <View style={styles.secHeader}>
            <Camera size={18} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.textMain }]}>{t('support.guideTitle')}</Text>
          </View>
          <Text style={[styles.tipText, { color: theme.textSub }]}>1. {t('support.guideTip1')}</Text>
          <Text style={[styles.tipText, { color: theme.textSub }]}>2. {t('support.guideTip2')}</Text>
          <Text style={[styles.tipText, { color: theme.textSub }]}>3. {t('support.guideTip3')}</Text>
        </View>

        {/* Active Support Tickets (Synced with AgriBot) */}
        {tickets?.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
            <View style={styles.secHeader}>
              <MessageSquare size={18} color={theme.primary} />
              <Text style={[styles.cardTitle, { color: theme.textMain }]}>
                Support Tickets ({tickets.length})
              </Text>
            </View>
            {tickets.slice(0, 6).map((tk) => (
              <View key={tk.id} style={[styles.ticketItem, { backgroundColor: theme.bgInput, borderColor: theme.borderCard }]}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.ticketId, { color: theme.textMain }]}>#{tk.id} — {tk.disease}</Text>
                  <Text style={{ color: theme.primary, fontSize: 11, fontWeight: '700' }}>{tk.status}</Text>
                </View>
                <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 2 }}>
                  {tk.crop} • {tk.severity} • {tk.location}
                </Text>
                {Boolean(tk.notes) && (
                  <Text style={{ color: theme.textSub, fontSize: 12, marginTop: 4 }}>{tk.notes}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* FAQ */}
        <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <Text style={[styles.cardTitle, { color: theme.textMain, marginBottom: 8 }]}>
            {t('support.faqTitle')}
          </Text>
          {FAQS.map((f, idx) => {
            const open = expandedFaq === idx;
            return (
              <View key={idx} style={[styles.faqItem, { borderBottomColor: theme.borderCard }]}>
                <TouchableOpacity
                  style={styles.faqQ}
                  onPress={() => setExpandedFaq(open ? null : idx)}
                >
                  <Text style={[styles.faqQText, { color: theme.textMain }]}>{f.q}</Text>
                  {open ? <ChevronUp size={16} color={theme.textSub} /> : <ChevronDown size={16} color={theme.textSub} />}
                </TouchableOpacity>
                {open && <Text style={[styles.faqA, { color: theme.textSub }]}>{f.a}</Text>}
              </View>
            );
          })}
        </View>

        {/* Submit Inquiry Form */}
        <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <Text style={[styles.cardTitle, { color: theme.textMain, marginBottom: 10 }]}>
            {t('support.contactTitle')}
          </Text>
          {Boolean(submittedId) ? (
            <View style={[styles.successBox, { backgroundColor: theme.healthyBg, borderColor: theme.healthyBorder }]}>
              <CheckCircle2 size={20} color={theme.healthy} />
              <Text style={{ color: theme.primaryDark, fontSize: 13, fontWeight: '700', flex: 1 }}>
                Ticket #{submittedId} logged and sent to the extension officer!
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <TextInput
                style={[styles.input, { backgroundColor: theme.bgInput, color: theme.textMain, borderColor: theme.borderCard }]}
                placeholder={t('support.contactName')}
                placeholderTextColor={theme.textMuted}
                value={name}
                onChangeText={setName}
              />
              <TextInput
                style={[styles.input, { backgroundColor: theme.bgInput, color: theme.textMain, borderColor: theme.borderCard }]}
                placeholder={t('support.contactEmail')}
                placeholderTextColor={theme.textMuted}
                value={contact}
                onChangeText={setContact}
              />
              <TextInput
                style={[styles.input, { backgroundColor: theme.bgInput, color: theme.textMain, borderColor: theme.borderCard, minHeight: 80, textAlignVertical: 'top' }]}
                placeholder={t('support.contactMsg')}
                placeholderTextColor={theme.textMuted}
                multiline
                value={msg}
                onChangeText={setMsg}
              />
              <TouchableOpacity style={[styles.submitBtn, { backgroundColor: theme.primary }]} onPress={handleTicketSubmit}>
                <Text style={{ color: '#ffffff', fontSize: 14, fontWeight: '800' }}>{t('support.contactBtn')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Language Selector (Only English, Hindi, Kannada) */}
        <View style={[styles.card, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <View style={styles.secHeader}>
            <Globe size={17} color={theme.primary} />
            <Text style={[styles.cardTitle, { color: theme.textMain }]}>Language / भाषा / ಭಾಷೆ</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {SUPPORTED_LANGUAGES.map((l) => {
              const active = language === l.code;
              return (
                <TouchableOpacity
                  key={l.code}
                  style={[
                    styles.langChip,
                    { backgroundColor: active ? theme.primary : theme.bgInput },
                  ]}
                  onPress={() => setLanguage(l.code)}
                >
                  <Text style={{ color: active ? '#ffffff' : theme.textMain, fontSize: 12, fontWeight: '700' }}>
                    {l.native}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { ...CONTAINER_WIDTH.standard, paddingVertical: 16, paddingHorizontal: 8, paddingBottom: 36, gap: 12 },
  heroCard: { borderRadius: 18, padding: 18 },
  heroBadge: { color: '#a7f3d0', fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  heroTitle: { color: '#ffffff', fontSize: 19, fontWeight: '900', marginTop: 4 },
  heroDesc: { color: '#d1fae5', fontSize: 13, marginTop: 4, lineHeight: 18 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 14,
  },
  callBtnText: { fontSize: 14, fontWeight: '800' },
  card: { borderRadius: 16, padding: 15, borderWidth: 1, gap: 6 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  botAvatar: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '800' },
  cardSub: { fontSize: 12, marginTop: 1 },
  openBotBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  secHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  tipText: { fontSize: 13, lineHeight: 19 },
  ticketItem: { padding: 10, borderRadius: 10, borderWidth: 1, marginTop: 4 },
  ticketId: { fontSize: 13, fontWeight: '700', flex: 1 },
  faqItem: { borderBottomWidth: 1, paddingVertical: 8 },
  faqQ: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  faqQText: { fontSize: 13, fontWeight: '700', flex: 1 },
  faqA: { fontSize: 12, lineHeight: 18, marginTop: 6 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  submitBtn: { paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  successBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1 },
  langChip: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
});
