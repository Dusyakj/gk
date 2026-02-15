import { useState } from 'react';
import { useI18n } from '../i18n-context';

export default function Mode3Settings({ chCorner, chCenter, chMiss, ballSpeed, onChange }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  const total = chCorner + chCenter + chMiss;
  const pct = (v) => total > 0 ? Math.round(v / total * 100) + '%' : '0%';

  return (
    <div id="m3Settings">
      <button id="m3SettingsToggle" onClick={() => setOpen(!open)}>
        {t('settings')}
      </button>
      <div id="m3SettingsPanel" className={open ? 'open' : ''}>
        <div className="section-title">{t('shotTypeChances')}</div>

        <label>
          {t('cornersAD')}
          <span className="val">{pct(chCorner)}</span>
        </label>
        <input type="range" min="0" max="100" value={chCorner}
          onChange={e => onChange('chCorner', parseInt(e.target.value))} />

        <label style={{ marginTop: 6 }}>
          {t('centerW_setting')}
          <span className="val">{pct(chCenter)}</span>
        </label>
        <input type="range" min="0" max="100" value={chCenter}
          onChange={e => onChange('chCenter', parseInt(e.target.value))} />

        <label style={{ marginTop: 6 }}>
          {t('missGoal')}
          <span className="val">{pct(chMiss)}</span>
        </label>
        <input type="range" min="0" max="100" value={chMiss}
          onChange={e => onChange('chMiss', parseInt(e.target.value))} />

        <div className="section-title" style={{ marginTop: 14 }}>{t('ballSpeed')}</div>
        <label>
          <span>{t('speedSlow')}</span>
          <span className="val">{ballSpeed}</span>
          <span>{t('speedFast')}</span>
        </label>
        <input type="range" min="1" max="10" value={ballSpeed}
          onChange={e => onChange('ballSpeed', parseInt(e.target.value))} />
      </div>
    </div>
  );
}
