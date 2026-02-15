import { useI18n } from '../i18n-context';

export default function LanguageToggle() {
  const { lang, setLang } = useI18n();
  const isRu = lang === 'ru';

  return (
    <div className="lang-switch" onClick={() => setLang(isRu ? 'en' : 'ru')}>
      <div className={`lang-switch-slider ${isRu ? 'left' : 'right'}`} />
      <span className={`lang-switch-option ${isRu ? 'active' : ''}`}>RU</span>
      <span className={`lang-switch-option ${!isRu ? 'active' : ''}`}>EN</span>
    </div>
  );
}
