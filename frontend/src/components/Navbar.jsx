import React, { useState } from 'react';
import {
  Scan,
  CloudSun,
  Bot,
  Headphones,
  Sun,
  Moon,
  Globe,
  LogOut,
  User,
  Activity,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTranslation, SUPPORTED_LANGUAGES } from '../context/I18nContext';

export default function Navbar() {
  const {
    user,
    route,
    navigate,
    logout,
    hasCompletedQuestionnaire,
    backendOnline,
    theme,
    toggleTheme,
  } = useApp();

  const { language, setLanguage, t } = useTranslation();
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  // Determine if main navigation links should be visible in desktop navbar
  const showNavLinks = Boolean(user && hasCompletedQuestionnaire && !['welcome', 'login', 'questionnaire', 'triage'].includes(route));

  return (
    <header className="navbar-container">
      <div className="navbar-inner">
        {/* Brand Group */}
        <div className="brand-group" onClick={() => navigate(user ? (hasCompletedQuestionnaire ? 'scan' : 'questionnaire') : 'welcome')} role="button" tabIndex={0}>
          <div className="brand-mini-logo">🌿</div>
          <div className="brand-text">
            <span className="brand-title-main">AgriVision</span>
            <span className="brand-badge-tag">AI Pathology</span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        {showNavLinks && (
          <nav className="desktop-nav-links" aria-label="Main Navigation">
            <button
              className={`nav-tab-btn ${route === 'scan' || route === 'results' ? 'active' : ''}`}
              onClick={() => navigate('scan')}
            >
              <Scan size={18} />
              <span>{t('nav.scan')}</span>
            </button>

            <button
              className={`nav-tab-btn ${route === 'weather' ? 'active' : ''}`}
              onClick={() => navigate('weather')}
            >
              <CloudSun size={18} />
              <span>{t('nav.weather')}</span>
            </button>

            <button
              className={`nav-tab-btn ${route === 'chat' ? 'active' : ''}`}
              onClick={() => navigate('chat')}
            >
              <Bot size={18} />
              <span>{t('nav.chat')}</span>
            </button>

            <button
              className={`nav-tab-btn ${route === 'support' ? 'active' : ''}`}
              onClick={() => navigate('support')}
            >
              <Headphones size={18} />
              <span>{t('nav.support')}</span>
            </button>
          </nav>
        )}

        {/* Action Controls */}
        <div className="navbar-actions">
          {/* Backend Status Pill */}
          <div
            className={`api-status-pill ${
              backendOnline === null ? 'status-checking' : backendOnline ? 'status-online' : 'status-offline'
            }`}
            title={backendOnline ? 'FastAPI Inference Microservice Active (Port 8000)' : 'FastAPI Offline - Using Client Diagnostic Engine'}
          >
            <span className="api-status-dot" />
            <span className="api-status-text">
              {backendOnline === null ? 'API...' : backendOnline ? 'FastAPI Online' : 'Local Fallback'}
            </span>
          </div>

          {/* Language Switcher */}
          <div className="lang-switcher-container">
            <button
              className="action-icon-btn lang-btn"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label="Change Language"
              title="Change Language"
            >
              <Globe size={18} />
              <span className="lang-code-text">{language.toUpperCase()}</span>
              <ChevronDown size={14} />
            </button>

            {langMenuOpen && (
              <div className="lang-dropdown-menu">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    className={`lang-option-btn ${language === lang.code ? 'selected' : ''}`}
                    onClick={() => {
                      setLanguage(lang.code);
                      setLangMenuOpen(false);
                    }}
                  >
                    <span className="lang-option-native">{lang.native}</span>
                    <span className="lang-option-name">{lang.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            className="action-icon-btn theme-btn"
            onClick={toggleTheme}
            aria-label="Toggle Dark/Light Mode"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={18} className="theme-sun-icon" /> : <Moon size={18} />}
          </button>

          {/* User Profile / Logout */}
          {user ? (
            <div className="user-profile-menu">
              <div className="user-avatar-badge" title={user.email}>
                <User size={16} />
                <span className="user-short-name">{user.name ? user.name.split(' ')[0] : 'User'}</span>
              </div>
              <button
                className="action-icon-btn logout-btn"
                onClick={logout}
                title={t('nav.logout')}
                aria-label={t('nav.logout')}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            route !== 'login' && (
              <button className="nav-login-btn" onClick={() => navigate('login')}>
                {t('auth.signInBtn').split(' ')[0]}
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
