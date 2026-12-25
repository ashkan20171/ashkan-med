import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../utils/storage';

const PreferencesContext = createContext(null);
export function PreferencesProvider({ children }) {
  const [language, setLanguage] = useState(() => storage.get('language', 'fa'));
  const [theme, setTheme] = useState(() => storage.get('theme', 'light'));
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme;
    storage.set('language', language);
    storage.set('theme', theme);
  }, [language, theme]);
  const value = useMemo(() => ({ language, setLanguage, theme, setTheme, toggleTheme: () => setTheme(v => v === 'light' ? 'dark' : 'light') }), [language, theme]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used within PreferencesProvider');
  return context;
}
