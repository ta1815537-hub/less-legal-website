import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type Language = 'en' | 'hi' | 'bn';

interface LanguageContextType {
  language: Language;
  isHindi: boolean;
  isBengali: boolean;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  pick: <T,>(en: T, hi: T, bn?: T) => T;
  t: {
    common: {
      home: string;
      articles: string;
      tools: string;
      founder: string;
      about: string;
      contact: string;
      backToHome: string;
      loading: string;
    };
  };
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('app_language');
    if (saved === 'en' || saved === 'hi' || saved === 'bn') return saved;
    return 'hi';
  });

  useEffect(() => {
    localStorage.setItem('app_language', language);
    try {
      document.documentElement.lang = language;
    } catch {}
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'hi' ? 'en' : prev === 'en' ? 'bn' : 'hi'));
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const pick = useCallback(
    <T,>(en: T, hi: T, bn?: T): T => {
      if (language === 'bn' && bn !== undefined) return bn;
      if (language === 'hi') return hi;
      return en;
    },
    [language]
  );

  const t = {
    common: {
      home: pick('Home', 'होम', 'হোম'),
      articles: pick('Articles', 'लेख', 'নিবন্ধ'),
      tools: pick('Tools', 'टूल्स', 'টুলস'),
      founder: pick('Founder', 'संस्थापक', 'প্রতিষ্ঠাতা'),
      about: pick('About', 'परिचय', 'পরিচিতি'),
      contact: pick('Contact', 'संपर्क', 'যোগাযোগ'),
      backToHome: pick('Back to Home', 'होम पर वापस जाएं', 'হোমে ফিরে যান'),
      loading: pick('Loading...', 'लोड हो रहा है...', 'লোড হচ্ছে...'),
    },
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        isHindi: language === 'hi',
        isBengali: language === 'bn',
        toggleLanguage,
        setLanguage,
        pick,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
};
