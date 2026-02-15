import { createContext, useContext, useState, useCallback } from 'react';
import { translations } from './i18n';

const I18nContext = createContext();

export function I18nProvider({ children }) {
  const [lang, setLang] = useState('ru');

  const t = useCallback((key) => {
    return translations[lang]?.[key] ?? translations.ru[key] ?? key;
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
