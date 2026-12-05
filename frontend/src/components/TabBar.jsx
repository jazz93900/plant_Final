import React from 'react';
import { Scan, CloudSun, Bot, Headphones } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation } from '../context/I18nContext';

export default function TabBar() {
  const { user, route, navigate, hasCompletedQuestionnaire } = useApp();
  const { t } = useTranslation();

  // Tab bar is hidden during splash, login, questionnaire, and triage survey
  const isHidden = !user || !hasCompletedQuestionnaire || ['welcome', 'login', 'questionnaire', 'triage'].includes(route);

  if (isHidden) {
    return null;
  }

  const isScanActive = route === 'scan' || route === 'results';
  const isWeatherActive = route === 'weather';
  const isChatActive = route === 'chat';
  const isSupportActive = route === 'support';

  return (
    <nav className="mobile-tab-bar" aria-label="Bottom Navigation">
      <button
        className={`mobile-tab-item ${isScanActive ? 'active' : ''}`}
        onClick={() => navigate('scan')}
        aria-label={t('nav.scan')}
      >
        <div className="tab-icon-wrap">
          <Scan size={22} />
        </div>
        <span className="tab-label">{t('nav.scan')}</span>
        {isScanActive && <span className="tab-active-pill" />}
      </button>

      <button
        className={`mobile-tab-item ${isWeatherActive ? 'active' : ''}`}
        onClick={() => navigate('weather')}
        aria-label={t('nav.weather')}
      >
        <div className="tab-icon-wrap">
          <CloudSun size={22} />
        </div>
        <span className="tab-label">{t('nav.weather')}</span>
        {isWeatherActive && <span className="tab-active-pill" />}
      </button>

      <button
        className={`mobile-tab-item ${isChatActive ? 'active' : ''}`}
        onClick={() => navigate('chat')}
        aria-label={t('nav.chat')}
      >
        <div className="tab-icon-wrap">
          <Bot size={22} />
        </div>
        <span className="tab-label">{t('nav.chat')}</span>
        {isChatActive && <span className="tab-active-pill" />}
      </button>

      <button
        className={`mobile-tab-item ${isSupportActive ? 'active' : ''}`}
        onClick={() => navigate('support')}
        aria-label={t('nav.support')}
      >
        <div className="tab-icon-wrap">
          <Headphones size={22} />
        </div>
        <span className="tab-label">{t('nav.support')}</span>
        {isSupportActive && <span className="tab-active-pill" />}
      </button>
    </nav>
  );
}
