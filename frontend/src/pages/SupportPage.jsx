import React, { useState } from 'react';
import {
  PhoneCall,
  MessageSquare,
  HelpCircle,
  Camera,
  CheckCircle2,
  AlertCircle,
  Send,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Globe,
  Bot,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation, SUPPORTED_LANGUAGES } from '../context/I18nContext';
import { HELPLINE_NUMBER, createSupportTicketApi } from '../services/api';

const FAQS = [
  {
    q: 'How does AgriVision diagnose plant diseases?',
    a: 'AgriVision utilizes an edge-optimized MobileNetV3 deep learning convolutional neural network trained on over 20,000 foliar pathology images. It identifies cellular necrosis, chlorosis, and halo patterns, generating a Grad-CAM heatmap highlighting the exact diseased lesion areas.'
  },
  {
    q: 'What is Grad-CAM and how do I read the heatmap?',
    a: 'Grad-CAM (Gradient-weighted Class Activation Mapping) visually explains what the AI is seeing. Deep red and orange zones represent high pathogen activation (where the fungal or bacterial spots are concentrated), while yellow and green zones indicate healthy surrounding leaf tissue.'
  },
  {
    q: 'When should I choose organic remedies vs chemical fungicides?',
    a: 'For home gardeners, terrace planters, and early-stage localized spots (within 24-48 hours), 100% organic treatments like cold-pressed Neem oil (5ml/L + soap) and Bacillus subtilis bio-fungicides are safer and preserve pollinators. For commercial farming outbreaks with rapid systemic spread, copper oxychloride or targeted chemical fungicides may be necessary to save the crop.'
  },
  {
    q: 'What is the Pre-Harvest Interval (PHI)?',
    a: 'PHI is the mandatory minimum waiting time between applying a crop spray and safely harvesting fruits or vegetables for consumption. For organic neem oil, the PHI is usually 0-1 days. For synthetic fungicides like metalaxyl or copper, observe at least 5-7 days and wash produce thoroughly.'
  },
];

const BOT_KNOWLEDGE = {
  rain: '🌧️ Fungicide & Rain: Never spray fungicides if rain is expected within 3 hours. Rain washes away active foliar barriers. Wait for leaves to dry completely before applying protective sprays.',
  dilution: '🧪 Standard Dilution: For Copper Oxychloride (50% WP), mix 2.5g to 3.0g per 1 Liter of water. For home gardeners using Neem oil, mix 5 ml Neem oil + 2 ml mild liquid soap per 1 Liter of water.',
  prune: '✂️ Sanitary Pruning: If more than 50% of the leaf is blighted or cankered, immediately prune and dispose of it away from your garden or compost heap. Sterilize shears with 70% alcohol between cuts.',
  yellow: '🍂 Yellowing Leaves (Chlorosis): Yellowing with circular spots indicates fungal blight or septoria. General uniform yellowing of lower leaves usually signifies nitrogen deficiency or overwatering.',
};

export default function SupportPage() {
  const { navigate, tickets, addTicket, diagnosisResults, locationLabel } = useApp();
  const { language, setLanguage, t } = useTranslation();

  const [expandedFaq, setExpandedFaq] = useState(null);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [ticketLogged, setTicketLogged] = useState(null);

  const handleToggleFaq = (index) => {
    setExpandedFaq((prev) => (prev === index ? null : index));
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!contactName.trim() || !contactMsg.trim()) return;

    const payload = {
      crop: diagnosisResults?.plant || 'Crop Specimen',
      disease: diagnosisResults?.condition ? `${diagnosisResults.plant} ${diagnosisResults.condition}` : 'Farmer Inquiry',
      severity: diagnosisResults?.severity?.level || 'Moderate',
      urgency: diagnosisResults?.severity?.critical ? 'Critical' : 'Moderate',
      location: locationLabel || 'Field Location',
      notes: `${contactName.trim()} (${contactEmail.trim() || 'N/A'}): ${contactMsg.trim()}`,
      source: 'support_form',
    };

    try {
      const res = await createSupportTicketApi(payload);
      if (res?.ticket) {
        addTicket(res.ticket);
        setTicketLogged(res.ticket.id);
      }
    } catch {
      const fallbackId = `AGRI-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      addTicket({ ...payload, id: fallbackId, date: 'Just now', status: 'Submitted' });
      setTicketLogged(fallbackId);
    }

    setContactName('');
    setContactEmail('');
    setContactMsg('');
  };

  return (
    <div className="support-page-container">
      <div className="support-page-inner">
        {/* Header */}
        <div className="support-header">
          <div className="support-icon-badge">
            <PhoneCall size={24} />
          </div>
          <div>
            <h1 className="support-title">{t('support.title')}</h1>
            <p className="support-subtitle">{t('support.subtitle')}</p>
          </div>
        </div>

        {/* National Kisan Agricultural Helpline Banner */}
        <div className="helpline-hero-card">
          <div className="helpline-info">
            <div className="helpline-badge">Toll-Free Government Hotline</div>
            <h2 className="helpline-title">{t('support.helplineTitle')}</h2>
            <p className="helpline-desc">{t('support.helplineDesc')}</p>
          </div>
          <a href={`tel:${HELPLINE_NUMBER}`} className="helpline-call-btn">
            <PhoneCall size={18} />
            <span>{t('support.callBtn')}</span>
          </a>
        </div>

        {/* How to Photograph Leaves Guide */}
        <div className="scan-guide-card">
          <div className="guide-header">
            <Camera size={20} color="#059669" />
            <h2 className="guide-title">{t('support.guideTitle')}</h2>
          </div>
          <div className="guide-tips-grid">
            <div className="guide-tip-item">
              <span className="tip-number">1</span>
              <p>{t('support.guideTip1')}</p>
            </div>
            <div className="guide-tip-item">
              <span className="tip-number">2</span>
              <p>{t('support.guideTip2')}</p>
            </div>
            <div className="guide-tip-item">
              <span className="tip-number">3</span>
              <p>{t('support.guideTip3')}</p>
            </div>
          </div>
        </div>

        {/* Dedicated Dr. AgriBot AI Voice & Chat Banner */}
        <div className="agribot-chat-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div className="chat-header" style={{ marginBottom: 0 }}>
            <div className="chat-avatar">
              <Bot size={20} color="#ffffff" />
            </div>
            <div>
              <h2 className="chat-title">{t('chat.title')}</h2>
              <p className="chat-sub">{t('chat.subtitle')}</p>
            </div>
          </div>

          <button type="button" className="chat-send-btn" onClick={() => navigate('chat')}>
            <Sparkles size={16} />
            <span>Open {t('nav.chat')}</span>
          </button>
        </div>

        {/* Active Support Tickets List */}
        {tickets && tickets.length > 0 && (
          <div className="scan-guide-card">
            <div className="guide-header">
              <MessageSquare size={20} color="#059669" />
              <h2 className="guide-title">Support Tickets ({tickets.length})</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {tickets.slice(0, 6).map((tk) => (
                <div
                  key={tk.id}
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-card)',
                    background: 'var(--bg-app)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
                    <span>#{tk.id} — {tk.disease}</span>
                    <span style={{ color: '#059669', fontSize: '0.78rem' }}>{tk.status}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {tk.crop} • {tk.severity} • {tk.location} • {tk.date}
                  </div>
                  {tk.notes && <div style={{ fontSize: '0.84rem', marginTop: '0.3rem' }}>{tk.notes}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAQ Accordion */}
        <div className="faq-section-card">
          <h2 className="faq-section-title">{t('support.faqTitle')}</h2>
          <div className="faq-accordion-list">
            {FAQS.map((faq, idx) => {
              const isExpanded = expandedFaq === idx;
              return (
                <div key={idx} className={`faq-item ${isExpanded ? 'expanded' : ''}`}>
                  <button
                    type="button"
                    className="faq-question-btn"
                    onClick={() => handleToggleFaq(idx)}
                    aria-expanded={isExpanded}
                  >
                    <span>{faq.q}</span>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isExpanded && (
                    <div className="faq-answer-panel">
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Form / Extension Ticket */}
        <div className="contact-officer-card">
          <div className="officer-header">
            <MessageSquare size={20} color="#059669" />
            <h2 className="officer-title">{t('support.contactTitle')}</h2>
          </div>

          {ticketLogged ? (
            <div className="ticket-success-box" role="alert">
              <CheckCircle2 size={24} color="#10b981" />
              <div>
                <p className="success-heading">Ticket Logged Successfully!</p>
                <p className="success-sub">
                  {t('support.ticketSuccess', { id: String(ticketLogged).replace('AGRI-2026-', '') })}
                </p>
              </div>
            </div>
          ) : (
            <form className="officer-form" onSubmit={handleSubmitTicket}>
              <div className="form-row-2col">
                <div className="form-group">
                  <label className="form-label">{t('support.contactName')}</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('support.contactEmail')}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t('support.contactMsg')}</label>
                <textarea
                  required
                  rows={4}
                  className="form-textarea"
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                />
              </div>

              <button type="submit" className="officer-submit-btn">
                <span>{t('support.contactBtn')}</span>
              </button>
            </form>
          )}
        </div>

        {/* In-page Language Selector */}
        <div className="support-language-bar">
          <div className="lang-bar-left">
            <Globe size={18} color="#059669" />
            <span>Select System Language:</span>
          </div>
          <div className="lang-chips-row">
            {SUPPORTED_LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                className={`support-lang-chip ${language === l.code ? 'active' : ''}`}
                onClick={() => setLanguage(l.code)}
              >
                {l.native} ({l.code.toUpperCase()})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
