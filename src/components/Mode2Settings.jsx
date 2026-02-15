import { useState } from 'react';
import { useI18n } from '../i18n-context';

export default function Mode2Settings({ ballSpeed, onChange }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div id="m2Settings">
      <button className="m2-toggle" onClick={() => setOpen(!open)}>
        {t('settings')}
      </button>
      <div className={`m2-panel ${open ? 'open' : ''}`}>
        <div className="section-title">{t('ballSpeed')}</div>
        <label>
          <span>{t('speedSlow')}</span>
          <span className="val">{ballSpeed}</span>
          <span>{t('speedFast')}</span>
        </label>
        <input type="range" min="1" max="10" value={ballSpeed}
          onChange={e => onChange(parseInt(e.target.value))} />
      </div>
    </div>
  );
}
