import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from './en.json';
import hi from './hi.json';
import kn from './kn.json';

const translations = { en, hi, kn };
const STORAGE_LANG_KEY = 'agrivision_lang';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
];

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [language, setLanguageState] = useState('en');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_LANG_KEY)
      .then((saved) => {
        if (saved && ['en', 'hi', 'kn'].includes(saved)) {
          setLanguageState(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setLanguage = (langCode) => {
    if (['en', 'hi', 'kn'].includes(langCode)) {
      setLanguageState(langCode);
      AsyncStorage.setItem(STORAGE_LANG_KEY, langCode).catch(() => {});
    }
  };

  const t = (path, params = {}) => {
    const dict = translations[language] || translations.en;
    const fallbackDict = translations.en;
    const keys = path.split('.');
    let val = keys.reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), dict);
    if (val === undefined) {
      val = keys.reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), fallbackDict);
    }
    if (typeof val !== 'string') return path;

    let result = val;
    Object.keys(params).forEach((paramKey) => {
      result = result.replace(new RegExp(`{{${paramKey}}}`, 'g'), String(params[paramKey]));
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
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useTranslation must be used within an I18nProvider');
  return ctx;
}
