import React, { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, Globe, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation, SUPPORTED_LANGUAGES } from '../context/I18nContext';
import LogoAnimation from '../components/LogoAnimation';

export default function SplashPage() {
  const { navigate, user, hasCompletedQuestionnaire } = useApp();
  const { language, setLanguage, t } = useTranslation();

  // Rotating languages for brand & quotes
  const [activeLangIndex, setActiveLangIndex] = useState(0);

  const brandRotations = [
    { code: 'en', name: 'AgriVision', script: 'Latin', quote: 'Save a plant today, and it will feed the world tomorrow.' },
    { code: 'hi', name: 'एग्रीविज़न', script: 'Devanagari', quote: 'आज एक पौधे की रक्षा करें, कल वह पूरे संसार का पोषण करेगा।' },
    { code: 'kn', name: 'ಅಗ್ರಿವಿಷನ್', script: 'Kannada', quote: 'ಇಂದು ಒಂದು ಗಿಡವನ್ನು ಉಳಿಸಿ, ನಾಳೆ ಅದು ಜಗತ್ತನ್ನು ಪೋಷಿಸುತ್ತದೆ.' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveLangIndex((prev) => (prev + 1) % brandRotations.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [brandRotations.length]);

  const handleStart = () => {
    if (user) {
      if (hasCompletedQuestionnaire) {
        navigate('scan');
      } else {
        navigate('questionnaire', { step: 1 });
      }
    } else {
      navigate('login');
    }
  };

  const currentBrand = brandRotations[activeLangIndex];

  return (
    <div className="splash-screen-container">
      {/* Blurred Animated Nature Backdrop */}
      <div className="nature-backdrop">
        <div className="gradient-blob blob-1" />
        <div className="gradient-blob blob-2" />
        <div className="gradient-blob blob-3" />
        <div className="nature-leaf-particle leaf-p1">🍃</div>
        <div className="nature-leaf-particle leaf-p2">🌿</div>
        <div className="nature-leaf-particle leaf-p3">🌱</div>
        <div className="backdrop-blur-overlay" />
      </div>

      {/* Top Language Bar */}
      <div className="splash-top-bar">
        <div className="splash-lang-pill">
          <Globe size={15} />
          {SUPPORTED_LANGUAGES.map((l) => (
            <button
              key={l.code}
              className={`splash-lang-chip ${language === l.code ? 'active' : ''}`}
              onClick={() => setLanguage(l.code)}
            >
              {l.native}
            </button>
          ))}
        </div>
      </div>

      {/* Center Hero Card */}
      <div className="splash-center-content">
        {/* Interactive Animated Logo */}
        <div className="splash-logo-holder">
          <LogoAnimation size={130} interactive={true} />
        </div>

        {/* Brand Name Multi-lingual Display */}
        <div className="splash-brand-titles">
          <h1 className="splash-main-title">
            <span className="brand-en">AgriVision</span>
            <span className="brand-divider">·</span>
            <span className="brand-hi">एग्रीविज़न</span>
            <span className="brand-divider">·</span>
            <span className="brand-kn">ಅಗ್ರಿವಿಷನ್</span>
          </h1>
          <p className="splash-tagline">{t('brand.tagline')}</p>
        </div>

        {/* Plant Saving Quotes Card */}
        <div className="splash-quote-card">
          <div className="quote-icon">🌱</div>
          <div className="quote-text-container">
            <p className="quote-text-primary">
              "{t('brand.quote')}"
            </p>
            {/* Sub-quote cycling native rendering */}
            <p className="quote-text-secondary">
              {currentBrand.quote}
            </p>
          </div>
        </div>

        {/* Primary Call to Action Button */}
        <div className="splash-cta-container">
          <button
            className="splash-primary-btn"
            onClick={handleStart}
            aria-label={t('brand.cta')}
          >
            <span className="btn-glow-pulse" />
            <Sparkles size={18} className="btn-sparkle-icon" />
            <span className="btn-cta-text">{t('brand.cta')}</span>
            <ArrowRight size={18} className="btn-arrow-icon" />
          </button>
        </div>

        {/* Micro-trust indicators */}
        <div className="splash-trust-badges">
          <div className="trust-pill">
            <ShieldCheck size={14} color="#10b981" />
            <span>98.87% Diagnostic Accuracy</span>
          </div>
          <div className="trust-pill">
            <span>⚡ Sub-15ms AI Inference</span>
          </div>
          <div className="trust-pill">
            <span>🔥 Grad-CAM Visual Heatmap</span>
          </div>
        </div>
      </div>
    </div>
  );
}
