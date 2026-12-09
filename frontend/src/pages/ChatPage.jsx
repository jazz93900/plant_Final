import React, { useState, useEffect, useRef } from 'react';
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
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation, SUPPORTED_LANGUAGES } from '../context/I18nContext';
import {
  fetchChatGreeting,
  sendChatMessage,
  sendVoiceChatMessage,
  HELPLINE_NUMBER,
} from '../services/api';

export default function ChatPage() {
  const {
    diagnosisResults,
    weatherRisk,
    locationLabel,
    triageData,
    addTicket,
    navigate,
    mascotVariant,
    setMascotVariant,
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
  const [errorMsg, setErrorMsg] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioPlayerRef = useRef(null);
  const scrollRef = useRef(null);
  const lastGreetingKeyRef = useRef('');
  const mascotTimerRef = useRef(null);
  const mascotPulseRef = useRef(false);

  const pulseMascotState = (nextState, durationMs = 3000) => {
    if (mascotTimerRef.current) clearTimeout(mascotTimerRef.current);
    mascotPulseRef.current = true;
    setAgribotState(nextState);
    mascotTimerRef.current = setTimeout(() => {
      mascotPulseRef.current = false;
      setAgribotState('idle');
    }, durationMs);
  };

  useEffect(() => {
    if (loading) {
      mascotPulseRef.current = false;
      setAgribotState('thinking');
    } else if (isRecording || inputText.trim().length > 0) {
      mascotPulseRef.current = false;
      setAgribotState('listening');
    } else if (errorMsg) {
      mascotPulseRef.current = false;
      setAgribotState('error');
    } else if (!mascotPulseRef.current) {
      setAgribotState('idle');
    }
  }, [loading, isRecording, inputText, errorMsg, setAgribotState]);

  useEffect(() => {
    return () => {
      if (mascotTimerRef.current) clearTimeout(mascotTimerRef.current);
      setAgribotState('idle');
    };
  }, [setAgribotState]);

  const buildDiagnosisContext = () => {
    if (!diagnosisResults || diagnosisResults.is_leaf === false) return null;
    return {
      plant: diagnosisResults.plant,
      condition: diagnosisResults.condition,
      confidence: diagnosisResults.confidence,
      is_healthy: diagnosisResults.is_healthy,
      severity_level: diagnosisResults.severity?.level || (diagnosisResults.is_healthy ? 'Healthy' : 'Moderate'),
      is_critical: Boolean(diagnosisResults.severity?.critical),
      remedy: diagnosisResults.treatment?.primary || diagnosisResults.remedy,
      weather_risk_level: weatherRisk?.level || null,
      location: locationLabel || 'Field Location',
      triage_notes: triageData?.notes || '',
    };
  };

  const playBase64Audio = (b64, mime = 'audio/mpeg') => {
    if (!b64) return;
    try {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      const audio = new Audio(`data:${mime};base64,${b64}`);
      audioPlayerRef.current = audio;
      audio.play().catch(() => {});
    } catch {
      // ignore playback block
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Diagnosis-aware initial greeting whenever scan or language changes
  useEffect(() => {
    const diagCtx = buildDiagnosisContext();
    const key = `${language}::${diagCtx?.plant || 'none'}::${diagCtx?.condition || 'none'}`;
    if (lastGreetingKeyRef.current === key && messages.length > 0) return;
    lastGreetingKeyRef.current = key;

    let cancelled = false;
    setPendingTicket(null);
    setCallBanner(false);
    setErrorMsg(null);
    setLoading(true);

    fetchChatGreeting({
      language,
      diagnosisContext: diagCtx,
      includeTts: false,
    })
      .then((res) => {
        if (cancelled) return;
        setMessages([
          {
            id: Date.now(),
            role: 'assistant',
            content: res.reply,
          },
        ]);
      })
      .catch(() => {
        if (cancelled) return;
        const fallback = diagCtx
          ? `Hello! Your scan shows ${diagCtx.plant} — ${diagCtx.condition}. Do you have any questions?`
          : 'Hello! I am Dr. AgriBot. Do you have any crop health questions?';
        setMessages([{ id: Date.now(), role: 'assistant', content: fallback }]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [language, diagnosisResults]);

  const handleApiResult = (res) => {
    const botMsg = {
      id: Date.now() + 1,
      role: 'assistant',
      content: res.reply,
      draftTicket: res.action?.type === 'DRAFT_TICKET' ? res.draft_ticket : null,
      submittedTicket: res.submitted_ticket || null,
      callTriggered: res.action?.type === 'CALL_HELPLINE',
    };
    setMessages((prev) => [...prev, botMsg]);

    if (res.draft_ticket !== undefined) {
      setPendingTicket(res.draft_ticket);
    }
    if (res.submitted_ticket) {
      setPendingTicket(null);
      addTicket(res.submitted_ticket);
      pulseMascotState('success', 3800);
    } else {
      pulseMascotState('answering', 2600);
    }
    if (res.action?.type === 'CALL_HELPLINE') {
      setCallBanner(true);
      try {
        window.location.href = `tel:${res.action.phone || HELPLINE_NUMBER}`;
      } catch {
        // fallback banner shown
      }
    }
    if (voiceEnabled && res.audio_base64) {
      playBase64Audio(res.audio_base64, res.audio_mime || 'audio/mpeg');
    }
  };

  const handleSendText = async (e) => {
    e?.preventDefault();
    const text = inputText.trim();
    if (!text || loading) return;

    setErrorMsg(null);
    const userMsg = { id: Date.now(), role: 'user', content: text };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInputText('');
    setLoading(true);

    try {
      const res = await sendChatMessage({
        messages: updatedHistory.map((m) => ({ role: m.role, content: m.content })),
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
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) return;

        setLoading(true);
        try {
          const res = await sendVoiceChatMessage({
            audioBlob: blob,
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
            setErrorMsg(res.error || 'Could not detect speech. Please try again.');
          }
        } catch (err) {
          setErrorMsg(err.message || 'Voice chat failed.');
        } finally {
          setLoading(false);
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorMsg('Microphone permission denied or unavailable in browser.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const diagCtx = buildDiagnosisContext();

  return (
    <div className="support-page-container">
      <div className="support-page-inner">
        {/* Header */}
        <div className="agribot-chat-card" style={{ padding: '1.25rem' }}>
          <div className="chat-header" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="chat-avatar">
                <Bot size={22} color="#ffffff" />
              </div>
              <div>
                <h1 className="chat-title" style={{ fontSize: '1.15rem' }}>{t('chat.title')}</h1>
                <p className="chat-sub">{t('chat.subtitle')}</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {SUPPORTED_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`support-lang-chip ${language === l.code ? 'active' : ''}`}
                  onClick={() => setLanguage(l.code)}
                >
                  {l.native}
                </button>
              ))}
              <button
                type="button"
                className="support-lang-chip"
                onClick={() => setMascotVariant(mascotVariant === 'mr' ? 'ms' : 'mr')}
                title="Switch Garden Mascot (Mr. / Ms. AgriBot)"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Bot size={15} />
                <span>{mascotVariant === 'ms' ? 'Ms. AgriBot' : 'Mr. AgriBot'}</span>
              </button>
              <button
                type="button"
                className="support-lang-chip"
                onClick={() => setVoiceEnabled((v) => !v)}
                title={voiceEnabled ? t('chat.voiceOn') : t('chat.voiceOff')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                <span>{voiceEnabled ? t('chat.voiceOn') : t('chat.voiceOff')}</span>
              </button>
            </div>
          </div>

          {/* Active Diagnosis Context Strip */}
          <div
            style={{
              marginTop: '0.85rem',
              padding: '0.65rem 0.9rem',
              borderRadius: '10px',
              background: diagCtx ? (diagCtx.is_critical ? '#fef2f2' : '#ecfdf5') : '#f1f5f9',
              border: `1px solid ${diagCtx ? (diagCtx.is_critical ? '#fecaca' : '#a7f3d0') : '#cbd5e1'}`,
              color: diagCtx ? (diagCtx.is_critical ? '#991b1b' : '#065f46') : '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {diagCtx?.is_critical ? <AlertTriangle size={16} /> : <Sparkles size={16} />}
              <span>
                {diagCtx
                  ? t('chat.scanBanner', { plant: diagCtx.plant, condition: diagCtx.condition })
                  : t('chat.noScanBanner')}
              </span>
            </div>
            {!diagCtx && (
              <button
                type="button"
                onClick={() => navigate('scan')}
                style={{ color: '#059669', fontWeight: 700, textDecoration: 'underline' }}
              >
                {t('nav.scan')}
              </button>
            )}
          </div>

          {/* Call Trigger Banner (only shown if user explicitly asked to call) */}
          {callBanner && (
            <div
              style={{
                marginTop: '0.75rem',
                padding: '0.85rem 1rem',
                borderRadius: '12px',
                background: '#fef2f2',
                border: '1px solid #fca5a5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#991b1b', fontWeight: 700 }}>
                <PhoneCall size={18} />
                <span>{t('chat.callConfirmTitle')}</span>
              </div>
              <a href={`tel:${HELPLINE_NUMBER}`} className="helpline-call-btn">
                <PhoneCall size={16} />
                <span>{t('chat.callNowBtn')}</span>
              </a>
            </div>
          )}

          {/* Messages */}
          <div className="chat-messages-container" style={{ maxHeight: '430px', minHeight: '280px', marginTop: '0.85rem' }}>
            {messages.map((msg) => (
              <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <div className={`chat-bubble ${msg.role === 'user' ? 'user-bubble' : 'bot-bubble'}`}>
                  {msg.role === 'assistant' && <Bot size={16} className="bubble-icon" />}
                  <p className="bubble-text" style={{ whiteSpace: 'pre-wrap' }}>
                    {msg.isVoice ? `🎙️ ${msg.content}` : msg.content}
                  </p>
                </div>

                {/* Draft Ticket Preview */}
                {msg.draftTicket && (
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      maxWidth: '92%',
                      padding: '0.8rem 1rem',
                      borderRadius: '12px',
                      background: '#fffbeb',
                      border: '1px solid #fde68a',
                      color: '#78350f',
                      fontSize: '0.84rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                      <ClipboardList size={15} />
                      <span>{t('chat.ticketDraftTitle')}</span>
                    </div>
                    <div><strong>Crop:</strong> {msg.draftTicket.crop} • <strong>Issue:</strong> {msg.draftTicket.disease}</div>
                    <div><strong>Severity:</strong> {msg.draftTicket.severity} • <strong>Location:</strong> {msg.draftTicket.location}</div>
                    {msg.draftTicket.notes && <div><strong>Notes:</strong> {msg.draftTicket.notes}</div>}
                  </div>
                )}

                {/* Auto-Submitted Ticket Confirmation */}
                {msg.submittedTicket && (
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      maxWidth: '92%',
                      padding: '0.8rem 1rem',
                      borderRadius: '12px',
                      background: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      color: '#065f46',
                      fontSize: '0.84rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                      <CheckCircle2 size={16} />
                      <span>{t('chat.ticketSubmittedTitle')}: #{msg.submittedTicket.id}</span>
                    </div>
                    <div>{msg.submittedTicket.crop} — {msg.submittedTicket.disease} ({msg.submittedTicket.severity})</div>
                    <div>Status: {msg.submittedTicket.status}</div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="chat-bubble bot-bubble">
                <RefreshCw size={15} className="spin-icon" />
                <p className="bubble-text">{t('chat.thinking')}</p>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {errorMsg && (
            <div className="scanner-alert-box error" role="alert" style={{ marginTop: '0.6rem' }}>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Input + Voice Controls */}
          <form className="chat-input-bar" onSubmit={handleSendText} style={{ marginTop: '0.85rem' }}>
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={loading}
              aria-label="Voice input"
              style={{
                padding: '0.65rem 0.9rem',
                borderRadius: '10px',
                background: isRecording ? '#ef4444' : '#ecfdf5',
                color: isRecording ? '#ffffff' : '#059669',
                border: `1px solid ${isRecording ? '#dc2626' : '#a7f3d0'}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontWeight: 700,
              }}
            >
              {isRecording ? <Square size={16} /> : <Mic size={18} />}
              <span>{isRecording ? 'Stop' : 'Speak'}</span>
            </button>

            <input
              type="text"
              className="chat-input-field"
              placeholder={isRecording ? t('chat.recording') : t('chat.placeholder')}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isRecording}
            />

            <button type="submit" className="chat-send-btn" disabled={loading || !inputText.trim()}>
              <Send size={16} />
              <span>{t('chat.send')}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
