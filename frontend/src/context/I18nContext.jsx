import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '../i18n/en.json';
import hi from '../i18n/hi.json';
import kn from '../i18n/kn.json';

const translations = { en, hi, kn };

const I18nContext = createContext(null);

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
];

export function I18nProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem('agrivision_lang');
      if (saved && ['en', 'hi', 'kn'].includes(saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'en';
  });

  const setLanguage = (langCode) => {
    if (['en', 'hi', 'kn'].includes(langCode)) {
      setLanguageState(langCode);
      try {
        localStorage.setItem('agrivision_lang', langCode);
        document.documentElement.setAttribute('lang', langCode);
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  /**
   * Translate key with optional parameter substitution
   * e.g. t('brand.name') or t('questionnaire.stepOf', { current: 1, total: 6 })
   */
  const t = (path, params = {}) => {
    const dict = translations[language] || translations.en;
    const fallbackDict = translations.en;

    const keys = path.split('.');
    let val = keys.reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), dict);

    if (val === undefined) {
      val = keys.reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), fallbackDict);
    }

    if (typeof val !== 'string') {
      return path;
    }

    let result = val;
    Object.keys(params).forEach((paramKey) => {
      result = result.replace(new RegExp(`{{${paramKey}}}`, 'g'), params[paramKey]);
    });
    return result;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t, supportedLanguages: SUPPORTED_LANGUAGES }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
}
