import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Download,
  Share2,
  RotateCcw,
  Layers,
  ShieldCheck,
  Zap,
  Info,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../context/I18nContext';

export default function ResultsPage() {
  const { diagnosisResults, scanSpecimen, navigate, clearScan } = useApp();
  const { t } = useTranslation();

  const [activeImageTab, setActiveImageTab] = useState('heatmap'); // 'heatmap' | 'original' | 'split'
  const [copiedToast, setCopiedToast] = useState(false);

  if (!diagnosisResults || !scanSpecimen) {
    return (
      <div className="results-empty-container">
        <div className="results-empty-card">
          <div className="empty-leaf-icon">🍃</div>
          <h2 className="empty-title">{t('results.emptyTitle')}</h2>
          <p className="empty-desc">{t('results.emptyDesc')}</p>
          <button className="empty-scan-btn" onClick={() => navigate('scan')}>
            Go to Scanner
          </button>
        </div>
      </div>
    );
  }

  // Handle Non-Leaf Rejection
  if (diagnosisResults.is_leaf === false) {
    return (
      <div className="results-page-container">
        <div className="results-page-inner">
          <div className="results-hero-card" style={{ borderLeft: '5px solid #ef4444' }}>
            <div className="results-hero-top">
              <div className="results-title-group">
                <span className="results-plant-tag" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                  Validation Rejected
                </span>
                <h1 className="results-condition-title" style={{ color: '#dc2626' }}>
                  No Plant Leaf Detected
                </h1>
                <p className="results-subtitle">
                  {diagnosisResults.reason || diagnosisResults.error || 'The uploaded photograph does not appear to be a crop leaf.'}
                </p>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {scanSpecimen?.previewUrl && (
                <img
                  src={scanSpecimen.previewUrl}
                  alt="Rejected upload"
                  style={{ width: '160px', height: '160px', objectFit: 'cover', borderRadius: '12px', border: '2px solid #fecaca' }}
                />
              )}
              <div style={{ flex: 1, minWidth: '240px' }}>
                <div style={{ padding: '1rem', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fecaca' }}>
                  <h3 style={{ fontWeight: 600, color: '#991b1b', marginBottom: '0.4rem' }}>
                    Why was this image rejected?
                  </h3>
                  <p style={{ color: '#7f1d1d', fontSize: '0.9rem', lineHeight: 1.5 }}>
                    AgriVision is an agricultural AI trained to diagnose specific crop foliar diseases (Tomato, Potato, and Bell Pepper).
                    To prevent false diagnoses and misleading pesticide advice, non-plant subjects (such as faces, pets, objects, or blurred images) are automatically rejected.
                  </p>
                  <ul style={{ color: '#7f1d1d', fontSize: '0.85rem', marginTop: '0.5rem', paddingLeft: '1.25rem' }}>
                    <li>Ensure the crop leaf is clearly visible and centered</li>
                    <li>Avoid photographing people, skin, animals, vehicles, or screens</li>
                    <li>Ensure adequate natural daytime lighting without glare</li>
                  </ul>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="empty-scan-btn"
                onClick={() => {
                  clearScan();
                  navigate('scan');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#16a34a', color: '#fff', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
              >
                <RotateCcw size={18} />
                <span>Upload Another Photo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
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
    triageContext,
  } = diagnosisResults;

  const handleShare = async () => {
    const summaryText = `🌿 AgriVision Diagnostic Report:\nPlant: ${plant}\nCondition: ${condition} (${(confidence * 100).toFixed(1)}% confidence)\nSeverity: ${severity?.level || 'Standard'}\nRemedy: ${treatment?.primary || 'Standard care'}\nDiagnosed via AgriVision AI platform.`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `AgriVision: ${plant} ${condition}`,
          text: summaryText,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 3000);
    } catch {
      // ignore
    }
  };

  const handleDownloadReport = () => {
    const reportContent = `AGRIVISION CROP PATHOLOGY REPORT
=====================================
Date: ${new Date().toLocaleString()}
Crop Specimen: ${plant}
Diagnosed Condition: ${condition}
Health Status: ${is_healthy ? 'HEALTHY' : 'DISEASE DETECTED'}
AI Confidence Score: ${(confidence * 100).toFixed(2)}%
Severity Rating: ${severity?.level || 'Moderate'}
Inference Latency: ${inference_latency_ms || 15} ms (MobileNetV3)

TRIAGE & FIELD CONTEXT:
-------------------------------------
- Duration: ${triageContext?.duration || 'N/A'}
- Spread: ${triageContext?.spreadStatus || 'N/A'}
- Recent Care: ${triageContext?.irrigationCare || 'N/A'}
- Other Notes: ${triageContext?.freeNotes || 'None'}

RECOMMENDED TREATMENT PLAN:
-------------------------------------
${treatment?.primary || 'Standard agricultural maintenance.'}

PREVENTION DIRECTIVES:
-------------------------------------
${(preventionDirectives || []).map((tip, i) => `${i + 1}. ${tip}`).join('\n')}

=====================================
Generated by AgriVision AI Platform (Edge CNN + Grad-CAM)
Helpline: 1800-180-1551
`;

    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AgriVision_Report_${plant}_${condition.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleScanAnother = () => {
    clearScan();
    navigate('scan');
  };

  return (
    <div className="results-page-container">
      <div className="results-page-inner">
        {/* Results Header Card */}
        <div className="results-hero-card">
          <div className="results-hero-top">
            <div className="results-title-group">
              <span className="results-plant-tag">{plant} Specimen</span>
              <h1 className="results-condition-title">{condition}</h1>
              <p className="results-subtitle">
                Diagnosed by MobileNetV3 with Grad-CAM Explainable AI
              </p>
            </div>

            <div className="results-badges-group">
              <span
                className={`diagnosis-badge ${
                  is_healthy ? 'badge-healthy' : 'badge-diseased'
                }`}
              >
                {is_healthy ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>{t('results.healthy')}</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle size={16} />
                    <span>{t('results.diseased')}</span>
                  </>
                )}
              </span>

              {severity && (
                <span className={`severity-pill ${severity.badgeClass || ''}`}>
                  {severity.level}
                </span>
              )}
            </div>
          </div>

          {/* Action Bar */}
          <div className="results-action-bar">
            <button className="results-action-btn" onClick={handleScanAnother}>
              <RotateCcw size={16} />
              <span>{t('results.scanAnother')}</span>
            </button>
            <button className="results-action-btn" onClick={handleDownloadReport}>
              <Download size={16} />
              <span>{t('results.saveReport')}</span>
            </button>
            <button className="results-action-btn share-btn" onClick={handleShare}>
              {copiedToast ? <Check size={16} color="#10b981" /> : <Share2 size={16} />}
              <span>{copiedToast ? t('results.copied') : t('results.share')}</span>
            </button>
          </div>
        </div>

        {/* Visual Inspection Section (Original vs Heatmap) */}
        <div className="results-visual-card">
          <div className="results-image-nav">
            {gradcam_heatmap_base64 && (
              <button
                className={`img-tab-btn ${activeImageTab === 'heatmap' ? 'active' : ''}`}
                onClick={() => setActiveImageTab('heatmap')}
              >
                {t('results.tabHeatmap')}
              </button>
            )}
            <button
              className={`img-tab-btn ${activeImageTab === 'original' ? 'active' : ''}`}
              onClick={() => setActiveImageTab('original')}
            >
              {t('results.tabOriginal')}
            </button>
            {gradcam_heatmap_base64 && (
              <button
                className={`img-tab-btn ${activeImageTab === 'split' ? 'active' : ''}`}
                onClick={() => setActiveImageTab('split')}
              >
                {t('results.tabSplit')}
              </button>
            )}
          </div>

          <div className="results-image-viewport">
            {activeImageTab === 'split' && gradcam_heatmap_base64 ? (
              <div className="results-split-view">
                <div className="split-view-col">
                  <span className="split-caption">📷 Original Specimen</span>
                  <img src={scanSpecimen.previewUrl} alt="Original Specimen" />
                </div>
                <div className="split-view-col">
                  <span className="split-caption">🔥 Grad-CAM Heatmap</span>
                  <img
                    src={`data:image/jpeg;base64,${gradcam_heatmap_base64}`}
                    alt="Grad-CAM Activation"
                  />
                </div>
              </div>
            ) : activeImageTab === 'heatmap' && gradcam_heatmap_base64 ? (
              <div className="results-single-view">
                <img
                  src={`data:image/jpeg;base64,${gradcam_heatmap_base64}`}
                  alt="Grad-CAM Activation Heatmap"
                />
                <span className="view-overlay-tag">🔥 Pathogen Activation Zones</span>
              </div>
            ) : (
              <div className="results-single-view">
                <img src={scanSpecimen.previewUrl} alt="Original Leaf Specimen" />
                <span className="view-overlay-tag">🍃 High-Resolution Specimen</span>
              </div>
            )}
          </div>

          {/* AI Metrics Row */}
          <div className="results-metrics-grid">
            <div className="metric-card">
              <span className="metric-label">{t('results.confidence')}</span>
              <span className="metric-value-huge">{(confidence * 100).toFixed(1)}%</span>
              <div className="confidence-track">
                <div
                  className="confidence-fill"
                  style={{ width: `${Math.min(confidence * 100, 100)}%` }}
                />
              </div>
            </div>

            <div className="metric-card">
              <span className="metric-label">Inference Latency</span>
              <span className="metric-value">{inference_latency_ms || 14} ms</span>
              <span className="metric-sub">MobileNetV3 on CPU</span>
            </div>

            <div className="metric-card">
              <span className="metric-label">Explainability (XAI)</span>
              <span className="metric-value">Grad-CAM v2</span>
              <span className="metric-sub">Layer: features[16]</span>
            </div>
          </div>
        </div>

        {/* Treatment & Prescription Card */}
        <div className="results-content-card">
          <div className="card-header-row">
            <div className="card-icon-pill">
              <Sparkles size={20} color="#059669" />
            </div>
            <div>
              <h2 className="card-section-title">{t('results.treatmentTitle')}</h2>
              <span
                className={`treatment-type-badge ${
                  treatment?.isOrganicPriority ? 'organic' : 'chemical'
                }`}
              >
                {treatment?.isOrganicPriority
                  ? t('results.organicBadge')
                  : t('results.chemicalBadge')}
              </span>
            </div>
          </div>

          <div className="treatment-content-box">
            <pre className="treatment-body-text">{treatment?.primary}</pre>
          </div>

          {/* If organic chosen, provide optional chemical alternative if critical */}
          {treatment?.isOrganicPriority && !is_healthy && (
            <div className="treatment-alt-box">
              <p className="alt-title">🧪 Conventional / Emergency Fallback:</p>
              <pre className="alt-body-text">{treatment?.chemicalPlan}</pre>
            </div>
          )}
        </div>

        {/* Influence of User Input Card */}
        {influenceSummary && influenceSummary.length > 0 && (
          <div className="results-influence-card">
            <div className="card-header-row">
              <div className="card-icon-pill">
                <Info size={20} color="#2563eb" />
              </div>
              <h2 className="card-section-title">{t('results.influenceTitle')}</h2>
            </div>
            <div className="influence-list">
              {influenceSummary.map((item, idx) => (
                <div key={idx} className="influence-item">
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preventative Measures Card */}
        {preventionDirectives && preventionDirectives.length > 0 && (
          <div className="results-prevention-card">
            <h2 className="card-section-title">{t('results.preventionTitle')}</h2>
            <ul className="prevention-list">
              {preventionDirectives.map((tip, idx) => (
                <li key={idx} className="prevention-item">
                  <CheckCircle2 size={16} className="item-icon" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Top 3 Predictions Distribution */}
        {top3_predictions && top3_predictions.length > 0 && (
          <div className="results-prob-card">
            <h3 className="prob-title">Neural Network Probability Distribution</h3>
            <div className="prob-list">
              {top3_predictions.map((p, idx) => (
                <div key={idx} className="prob-row">
                  <span className="prob-class-name">
                    {p.class.replace(/___/g, ' - ').replace(/_/g, ' ')}
                  </span>
                  <div className="prob-bar-container">
                    <div
                      className="prob-bar-fill"
                      style={{ width: `${Math.min(p.probability * 100, 100)}%` }}
                    />
                  </div>
                  <span className="prob-pct">{(p.probability * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
