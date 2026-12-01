import { useState, useEffect, useCallback } from 'react';
import { SITE_CONFIG } from '../../data/siteConfig';

function getCookieLang() {
  const match = document.cookie.match('(^|;) ?googtrans=([^;]*)(;|$)');
  return match ? match[2].split('/')[2] : 'en';
}

export default function LanguageSwitcher() {
  const [currentLang, setCurrentLang] = useState(() => getCookieLang() || 'en');

  const ensureGoogleTranslate = useCallback(() => {
    if (window.gt_translate_script) return;
    window.googleTranslateElementInit2 = () => {
      if (window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement(
          { pageLanguage: 'en', autoDisplay: false },
          'google_translate_element2'
        );
      }
    };
    const script = document.createElement('script');
    script.src =
      'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit2';
    script.async = true;
    window.gt_translate_script = script;
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (currentLang !== 'en') {
      ensureGoogleTranslate();
    }
  }, [currentLang, ensureGoogleTranslate]);

  const applyLanguage = (langCode) => {
    setCurrentLang(langCode);
    ensureGoogleTranslate();

    const triggerCombo = (attempts = 0) => {
      const combo = document.querySelector('select.goog-te-combo');
      if (combo) {
        combo.value = langCode;
        combo.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (attempts < 15) {
        setTimeout(() => triggerCombo(attempts + 1), 300);
      }
    };

    if (langCode === 'en') {
      document.cookie = 'googtrans=/en/en; path=/';
      triggerCombo();
    } else {
      document.cookie = `googtrans=/en/${langCode}; path=/`;
      triggerCombo();
    }
  };

  return (
    <div
      className="gtranslate_wrapper"
      onPointerEnter={ensureGoogleTranslate}
    >
      {SITE_CONFIG.languages.map((lang) => {
        const isCurrent = currentLang === lang.code;
        return (
          <a
            key={lang.code}
            href={`#lang-${lang.code}`}
            title={lang.label}
            data-gt-lang={lang.code}
            className={`glink nturl notranslate${isCurrent ? ' gt-current-lang' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              applyLanguage(lang.code);
            }}
          >
            <img
              src={lang.flag}
              width={24}
              height={18}
              alt={lang.code}
              loading="lazy"
            />
            <span>{lang.label}</span>
          </a>
        );
      })}
      <div id="google_translate_element2" />
    </div>
  );
}
