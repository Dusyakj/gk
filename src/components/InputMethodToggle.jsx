import { useI18n } from '../i18n-context';

export default function InputMethodToggle({ value, onChange }) {
  const { t } = useI18n();
  const isKb = value === 'keyboard';

  return (
    <div className="input-method-row">
      <span className="input-method-label">{t('inputMethod')}</span>
      <div className="input-switch" onClick={() => onChange(isKb ? 'gamepad' : 'keyboard')}>
        <div className={`input-switch-slider ${isKb ? 'left' : 'right'}`} />
        <span className={`input-switch-option ${isKb ? 'active' : ''}`}>{t('keyboard')}</span>
        <span className={`input-switch-option ${!isKb ? 'active' : ''}`}>{t('gamepad')}</span>
      </div>
    </div>
  );
}
