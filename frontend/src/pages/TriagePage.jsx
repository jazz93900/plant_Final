import React, { useState } from 'react';
import {
  HelpCircle,
  Clock,
  Activity,
  Droplets,
  Sprout,
  MessageSquare,
  ArrowRight,
  RefreshCw,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../context/I18nContext';

export default function TriagePage() {
  const { triageData, setTriageData, executeDiagnosis, isDiagnosing, diagnosisError, navigate, scanSpecimen } = useApp();
  const { t } = useTranslation();

  const [duration, setDuration] = useState(triageData.duration || '2 to 3 days ago');
  const [spread, setSpread] = useState(triageData.spread || 'Isolated to one leaf');
  const [care, setCare] = useState(triageData.care || 'No recent inputs');
  const [part, setPart] = useState(triageData.part || 'Lower older leaves');
  const [notes, setNotes] = useState(triageData.notes || '');

  const MAX_CHARS = 300;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const updated = {
      duration,
      spread,
      care,
      part,
      notes: notes.trim(),
    };
    setTriageData(updated);
    await executeDiagnosis(updated);
  };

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

  return (
    <div className="triage-page-container">
      <div className="triage-card-wrapper">
        {/* Specimen Thumbnail Banner */}
        {scanSpecimen?.previewUrl && (
          <div className="triage-specimen-bar">
            <img src={scanSpecimen.previewUrl} alt="Specimen Thumbnail" className="triage-thumb-img" />
            <div className="triage-thumb-info">
              <span className="thumb-status-badge">🍃 Specimen Attached</span>
              <p className="thumb-caption">AI leaf features ready for triage synthesis</p>
            </div>
            <button
              type="button"
              className="triage-change-leaf-btn"
              onClick={() => navigate('scan')}
            >
              Change
            </button>
          </div>
        )}

        {/* Heading */}
        <div className="triage-header">
          <div className="triage-icon-badge">
            <Sparkles size={24} />
          </div>
          <h1 className="triage-main-title">{t('triage.heading')}</h1>
          <p className="triage-subtitle">{t('triage.subtitle')}</p>
        </div>

        {diagnosisError && (
          <div className="triage-error-alert" role="alert">
            <span>⚠️</span>
            <span>{diagnosisError}</span>
          </div>
        )}

        {/* Form of Triage Chips */}
        <form className="triage-form" onSubmit={handleSubmit}>
          {/* Section 1: Duration */}
          <div className="triage-section">
            <div className="section-label-group">
              <Clock size={16} className="section-icon" />
              <label className="section-label">{t('triage.durationTitle')}</label>
            </div>
            <div className="chip-group">
              {durationOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  className={`chip-btn ${duration === opt.id ? 'active' : ''}`}
                  onClick={() => setDuration(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Spread */}
          <div className="triage-section">
            <div className="section-label-group">
              <Activity size={16} className="section-icon" />
              <label className="section-label">{t('triage.spreadTitle')}</label>
            </div>
            <div className="chip-group">
              {spreadOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  className={`chip-btn ${spread === opt.id ? 'active' : ''}`}
                  onClick={() => setSpread(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 3: Care in last 7 days */}
          <div className="triage-section">
            <div className="section-label-group">
              <Droplets size={16} className="section-icon" />
              <label className="section-label">{t('triage.careTitle')}</label>
            </div>
            <div className="chip-group">
              {careOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  className={`chip-btn ${care === opt.id ? 'active' : ''}`}
                  onClick={() => setCare(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 4: Affected Part */}
          <div className="triage-section">
            <div className="section-label-group">
              <Sprout size={16} className="section-icon" />
              <label className="section-label">{t('triage.partTitle')}</label>
            </div>
            <div className="chip-group">
              {partOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  className={`chip-btn ${part === opt.id ? 'active' : ''}`}
                  onClick={() => setPart(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Section 5: Multiline Textarea for Other Concerns */}
          <div className="triage-section">
            <div className="section-label-group">
              <MessageSquare size={16} className="section-icon" />
              <label htmlFor="triageNotes" className="section-label">
                {t('triage.notesLabel')}
              </label>
            </div>
            <div className="textarea-container">
              <textarea
                id="triageNotes"
                className="triage-textarea"
                rows={3}
                maxLength={MAX_CHARS}
                placeholder={t('triage.notesPlaceholder')}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <span className="char-counter">
                {t('triage.charsRemaining', { current: notes.length })}
              </span>
            </div>
          </div>

          {/* Navigation & Submit */}
          <div className="triage-action-dock">
            <button
              type="button"
              className="triage-back-btn"
              onClick={() => navigate('scan')}
              disabled={isDiagnosing}
            >
              <ArrowLeft size={18} />
              <span>Back to Scanner</span>
            </button>

            <button
              type="submit"
              className="triage-submit-btn"
              disabled={isDiagnosing}
            >
              {isDiagnosing ? (
                <>
                  <RefreshCw size={18} className="spin-icon" />
                  <span>{t('triage.submitting')}</span>
                </>
              ) : (
                <>
                  <span>{t('triage.submitBtn')}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
