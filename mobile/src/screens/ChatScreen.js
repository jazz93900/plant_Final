import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  useAudioRecorder,
  useAudioPlayer,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
} from 'expo-audio';
import {
  Bot,
  Send,
  Mic,
  Square,
  Volume2,
  VolumeX,
  PhoneCall,
  CheckCircle2,
  ClipboardList,
  Sparkles,
  AlertTriangle,
} from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useTranslation, SUPPORTED_LANGUAGES } from '../i18n/I18nContext';
import {
  fetchChatGreeting,
  sendChatMessage,
  sendVoiceChatMessage,
  HELPLINE_NUMBER,
} from '../config/api';
import MobileHeader from '../components/MobileHeader';
import { CONTAINER_WIDTH } from '../theme';

export default function ChatScreen() {
  const {
    apiBaseUrl,
    diagnosisResults,
    weatherRisk,
    locationLabel,
    triageData,
    addTicket,
    theme,
    setAgribotState,
  } = useApp();
  const { language, setLanguage, t } = useTranslation();

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [pendingTicket, setPendingTicket] = useState(null);
  const [callBanner, setCallBanner] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [audioSource, setAudioSource] = useState(null);

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const audioPlayer = useAudioPlayer(audioSource);

  const scrollRef = useRef(null);
  const lastGreetingKeyRef = useRef('');
  const mascotTimerRef = useRef(null);

  const pulseMascotState = (nextState, durationMs = 3000) => {
    if (mascotTimerRef.current) clearTimeout(mascotTimerRef.current);
    setAgribotState(nextState);
    mascotTimerRef.current = setTimeout(() => {
      setAgribotState('idle');
    }, durationMs);
  };

  useEffect(() => {
    if (loading) {
      setAgribotState('thinking');
    } else if (isRecording || inputText.trim().length > 0) {
      setAgribotState('listening');
    } else if (errorMsg) {
      setAgribotState('error');
    } else {
      setAgribotState('idle');
    }
  }, [loading, isRecording, inputText, errorMsg, setAgribotState]);

  useEffect(() => {
    return () => {
      if (mascotTimerRef.current) clearTimeout(mascotTimerRef.current);
      setAgribotState('idle');
    };
  }, [setAgribotState]);

  useEffect(() => {
    if (audioSource && audioPlayer) {
      try {
        audioPlayer.play();
      } catch {
        // ignore playback errors
      }
    }
  }, [audioSource, audioPlayer]);

  const buildDiagnosisContext = () => {
    if (!diagnosisResults || diagnosisResults.is_leaf === false) return null;
    return {
      plant: diagnosisResults.plant,
      condition: diagnosisResults.condition,
      confidence: diagnosisResults.confidence,
      is_healthy: diagnosisResults.is_healthy,
      severity_level:
        diagnosisResults.severity?.level || (diagnosisResults.is_healthy ? 'Healthy' : 'Moderate'),
      is_critical: Boolean(diagnosisResults.severity?.critical),
      remedy: diagnosisResults.treatment?.primary || diagnosisResults.remedy,
      weather_risk_level: weatherRisk?.level || null,
      location: locationLabel || 'Field Location',
      triage_notes: triageData?.notes || '',
    };
  };

  const playTtsFromResult = async (res) => {
    if (!voiceEnabled) return;
    try {
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
      if (res.audio_id) {
        setAudioSource({ uri: `${apiBaseUrl}/tts-audio/${res.audio_id}` });
      } else if (res.audio_base64 && Platform.OS === 'web') {
        setAudioSource({ uri: `data:${res.audio_mime || 'audio/mpeg'};base64,${res.audio_base64}` });
      }
    } catch {
      // ignore playback error
    }
  };

  // Diagnosis-aware initial greeting whenever scan or language changes
  useEffect(() => {
    const diagCtx = buildDiagnosisContext();
    const key = `${language}::${diagCtx?.plant || 'none'}::${diagCtx?.condition || 'none'}`;
    if (lastGreetingKeyRef.current === key && messages.length > 0) return;
    lastGreetingKeyRef.current = key;

    let cancelled = false;
    setPendingTicket(null);
    setCallBanner(false);
    setErrorMsg('');
    setLoading(true);

    fetchChatGreeting(apiBaseUrl, {
      language,
      diagnosisContext: diagCtx,
      includeTts: false,
    })
      .then((res) => {
        if (cancelled) return;
        setMessages([{ id: Date.now(), role: 'assistant', content: res.reply }]);
      })
      .catch(() => {
        if (cancelled) return;
        const fallback = diagCtx
          ? `Hello! I see your latest leaf scan detected ${diagCtx.plant} — ${diagCtx.condition}. Do you have any questions about this diagnosis?`
          : 'Hello! I am Dr. AgriBot. No leaf has been scanned yet — feel free to scan a leaf or ask me any crop health questions!';
        setMessages([{ id: Date.now(), role: 'assistant', content: fallback }]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [language, diagnosisResults, apiBaseUrl]);

  const dialHelpline = () => {
    const url = `tel:${HELPLINE_NUMBER}`;
    Linking.canOpenURL(url)
      .then((ok) => {
        if (ok) {
          Linking.openURL(url);
        } else {
          Alert.alert('Kisan Helpline', `Please dial toll-free: ${HELPLINE_NUMBER}`);
        }
      })
      .catch(() => Alert.alert('Kisan Helpline', `Please dial toll-free: ${HELPLINE_NUMBER}`));
  };

  const handleApiResult = (res) => {
    const botMsg = {
      id: Date.now() + 1,
      role: 'assistant',
      content: res.reply,
      draftTicket: res.action?.type === 'DRAFT_TICKET' ? res.draft_ticket : null,
      submittedTicket: res.submitted_ticket || null,
    };
    setMessages((prev) => [...prev, botMsg]);

    if (res.draft_ticket !== undefined) {
      setPendingTicket(res.draft_ticket);
    }
    if (res.submitted_ticket) {
      setPendingTicket(null);
      addTicket(res.submitted_ticket);
    }
    if (res.action?.type === 'CALL_HELPLINE') {
      setCallBanner(true);
      dialHelpline();
    }
    if (voiceEnabled && (res.audio_id || res.audio_base64)) {
      playTtsFromResult(res);
    }
    pulseMascotState(res.submitted_ticket ? 'success' : 'answering', 3200);
  };

  const handleSendText = async () => {
    const text = inputText.trim();
    if (!text || loading) return;

    setErrorMsg('');
    const userMsg = { id: Date.now(), role: 'user', content: text };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInputText('');
    setLoading(true);

    try {
      const res = await sendChatMessage(apiBaseUrl, {
        messages: updated.map((m) => ({ role: m.role, content: m.content })),
        language,
        diagnosisContext: buildDiagnosisContext(),
        pendingTicket,
        includeTts: voiceEnabled,
      });
      handleApiResult(res);
    } catch (err) {
      setErrorMsg(err.message || 'Could not reach Dr. AgriBot server.');
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    setErrorMsg('');
    try {
      try {
        if (audioPlayer?.playing) audioPlayer.pause();
      } catch {
        // ignore
      }
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Microphone Permission', 'Please allow microphone access to talk with Dr. AgriBot.');
        return;
      }
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: true,
      });
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      setIsRecording(true);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to start audio recording.');
    }
  };

  const stopAndSendRecording = async () => {
    setIsRecording(false);
    setLoading(true);
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri || audioRecorder.getStatus?.()?.url;
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: false,
      }).catch(() => {});

      if (!uri) {
        setErrorMsg('No audio recording was captured. Please try speaking again.');
        return;
      }

      const res = await sendVoiceChatMessage(apiBaseUrl, {
        audioUri: uri,
        language,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        diagnosisContext: buildDiagnosisContext(),
        pendingTicket,
        includeTts: voiceEnabled,
      });
      if (res.transcript) {
        setMessages((prev) => [
          ...prev,
          { id: Date.now(), role: 'user', content: res.transcript, isVoice: true },
        ]);
        handleApiResult(res);
      } else {
        setErrorMsg(res.error || 'Could not hear speech clearly. Please try again.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Voice chat failed.');
    } finally {
      setLoading(false);
    }
  };

  const diagCtx = buildDiagnosisContext();

  return (
    <View style={[styles.root, { backgroundColor: 'transparent' }]}>
      <MobileHeader />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <View style={styles.chatColumn}>
        {/* Top Controls: Language Chips (EN/HI/KN) + Voice Reply Toggle */}
        <View style={[styles.topStrip, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <View style={styles.langRow}>
            {SUPPORTED_LANGUAGES.map((l) => {
              const active = language === l.code;
              return (
                <TouchableOpacity
                  key={l.code}
                  style={[
                    styles.langPill,
                    {
                      backgroundColor: active ? theme.primary : theme.bgInput,
                    },
                  ]}
                  onPress={() => setLanguage(l.code)}
                >
                  <Text style={{ color: active ? '#ffffff' : theme.textSub, fontSize: 12, fontWeight: '700' }}>
                    {l.native}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[
              styles.voiceToggle,
              { backgroundColor: voiceEnabled ? theme.bgSoftGreen : theme.bgInput },
            ]}
            onPress={() => setVoiceEnabled((v) => !v)}
          >
            {voiceEnabled ? <Volume2 size={16} color={theme.primary} /> : <VolumeX size={16} color={theme.textMuted} />}
          </TouchableOpacity>
        </View>

        {/* Active Scan Context Strip */}
        <View
          style={[
            styles.contextStrip,
            {
              backgroundColor: diagCtx
                ? diagCtx.is_critical
                  ? theme.criticalBg
                  : theme.bgSoftGreen
                : theme.bgInput,
              borderColor: diagCtx
                ? diagCtx.is_critical
                  ? theme.criticalBorder
                  : theme.borderGreen
                : theme.borderCard,
            },
          ]}
        >
          {diagCtx?.is_critical ? (
            <AlertTriangle size={15} color={theme.critical} />
          ) : (
            <Sparkles size={15} color={theme.primary} />
          )}
          <Text
            style={[
              styles.contextText,
              {
                color: diagCtx
                  ? diagCtx.is_critical
                    ? theme.critical
                    : theme.primaryDark
                  : theme.textSub,
              },
            ]}
            numberOfLines={2}
          >
            {diagCtx
              ? t('chat.scanBanner', { plant: diagCtx.plant, condition: diagCtx.condition })
              : t('chat.noScanBanner')}
          </Text>
        </View>

        {/* Call Helpline Banner (only shown if user explicitly asked to call) */}
        {callBanner && (
          <View style={[styles.callStrip, { backgroundColor: theme.criticalBg, borderColor: theme.criticalBorder }]}>
            <PhoneCall size={16} color={theme.critical} />
            <Text style={[styles.callStripText, { color: theme.critical }]}>{t('chat.callConfirmTitle')}</Text>
            <TouchableOpacity style={[styles.callNowPill, { backgroundColor: theme.critical }]} onPress={dialHelpline}>
              <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: '800' }}>{t('chat.callNowBtn')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Messages Scroll */}
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <View key={msg.id} style={{ gap: 6 }}>
                <View
                  style={[
                    styles.bubble,
                    isUser
                      ? [styles.userBubble, { backgroundColor: theme.primary }]
                      : [styles.botBubble, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }],
                  ]}
                >
                  {!isUser && <Bot size={15} color={theme.primary} style={{ marginTop: 2 }} />}
                  <Text
                    style={[
                      styles.bubbleText,
                      { color: isUser ? '#ffffff' : theme.textMain },
                    ]}
                  >
                    {msg.isVoice ? `🎙️ ${msg.content}` : msg.content}
                  </Text>
                </View>

                {msg.draftTicket && (
                  <View style={[styles.ticketCard, { backgroundColor: theme.warningBg, borderColor: theme.warningBorder }]}>
                    <View style={styles.ticketHeader}>
                      <ClipboardList size={15} color={theme.warning} />
                      <Text style={[styles.ticketTitle, { color: theme.warning }]}>
                        {t('chat.ticketDraftTitle')}
                      </Text>
                    </View>
                    <Text style={[styles.ticketBody, { color: theme.textMain }]}>
                      Crop: {msg.draftTicket.crop} • Issue: {msg.draftTicket.disease}
                    </Text>
                    <Text style={[styles.ticketBody, { color: theme.textSub }]}>
                      Severity: {msg.draftTicket.severity} • Location: {msg.draftTicket.location}
                    </Text>
                    {Boolean(msg.draftTicket.notes) && (
                      <Text style={[styles.ticketBody, { color: theme.textSub }]}>
                        Notes: {msg.draftTicket.notes}
                      </Text>
                    )}
                  </View>
                )}

                {msg.submittedTicket && (
                  <View style={[styles.ticketCard, { backgroundColor: theme.healthyBg, borderColor: theme.healthyBorder }]}>
                    <View style={styles.ticketHeader}>
                      <CheckCircle2 size={16} color={theme.healthy} />
                      <Text style={[styles.ticketTitle, { color: theme.primaryDark }]}>
                        {t('chat.ticketSubmittedTitle')}: #{msg.submittedTicket.id}
                      </Text>
                    </View>
                    <Text style={[styles.ticketBody, { color: theme.textMain }]}>
                      {msg.submittedTicket.crop} — {msg.submittedTicket.disease} ({msg.submittedTicket.severity})
                    </Text>
                    <Text style={[styles.ticketBody, { color: theme.primaryDark }]}>
                      Status: {msg.submittedTicket.status}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}

          {loading && (
            <View style={[styles.bubble, styles.botBubble, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
              <ActivityIndicator size="small" color={theme.primary} />
              <Text style={[styles.bubbleText, { color: theme.textMuted }]}>{t('chat.thinking')}</Text>
            </View>
          )}
        </ScrollView>

        {Boolean(errorMsg) && (
          <View style={[styles.errBanner, { backgroundColor: theme.criticalBg }]}>
            <Text style={{ color: theme.critical, fontSize: 12, fontWeight: '600' }}>{errorMsg}</Text>
          </View>
        )}

        {/* Input & Mic Dock */}
        <View style={[styles.inputDock, { backgroundColor: theme.bgCard, borderColor: theme.borderCard }]}>
          <TouchableOpacity
            style={[
              styles.micBtn,
              {
                backgroundColor: isRecording ? theme.critical : theme.bgSoftGreen,
                borderColor: isRecording ? theme.critical : theme.borderGreen,
              },
            ]}
            disabled={loading}
            onPress={isRecording ? stopAndSendRecording : startRecording}
          >
            {isRecording ? (
              <Square size={18} color="#ffffff" />
            ) : (
              <Mic size={19} color={theme.primary} />
            )}
          </TouchableOpacity>

          <TextInput
            style={[
              styles.textInput,
              { backgroundColor: theme.bgInput, color: theme.textMain, borderColor: theme.borderCard },
            ]}
            placeholder={isRecording ? t('chat.recording') : t('chat.placeholder')}
            placeholderTextColor={theme.textMuted}
            value={inputText}
            onChangeText={setInputText}
            editable={!isRecording}
            onSubmitEditing={handleSendText}
          />

          <TouchableOpacity
            style={[
              styles.sendBtn,
              { backgroundColor: inputText.trim() && !loading ? theme.primary : '#94a3b8' },
            ]}
            disabled={!inputText.trim() || loading}
            onPress={handleSendText}
          >
            <Send size={17} color="#ffffff" />
          </TouchableOpacity>
        </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  chatColumn: {
    flex: 1,
    ...CONTAINER_WIDTH.wide,
  },
  topStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 14,
  },
  langRow: { flexDirection: 'row', gap: 6 },
  langPill: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999 },
  voiceToggle: { padding: 8, borderRadius: 10 },
  contextStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  contextText: { flex: 1, fontSize: 12, fontWeight: '700' },
  callStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  callStripText: { flex: 1, fontSize: 12, fontWeight: '700' },
  callNowPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  messagesList: { paddingVertical: 12, paddingHorizontal: 4, gap: 10, paddingBottom: 18 },
  bubble: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    maxWidth: '88%',
  },
  userBubble: { alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  botBubble: { alignSelf: 'flex-start', borderWidth: 1, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 14, lineHeight: 20, flexShrink: 1 },
  ticketCard: {
    alignSelf: 'flex-start',
    maxWidth: '92%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 3,
  },
  ticketHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  ticketTitle: { fontSize: 13, fontWeight: '800' },
  ticketBody: { fontSize: 12, lineHeight: 17 },
  errBanner: { paddingHorizontal: 12, paddingVertical: 6 },
  inputDock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderRadius: 16,
  },
  micBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
