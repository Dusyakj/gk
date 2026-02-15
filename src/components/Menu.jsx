import { useState, useEffect } from 'react';
import { useI18n } from '../i18n-context';
import LanguageToggle from './LanguageToggle';
import InputMethodToggle from './InputMethodToggle';

export default function Menu({ inputMethod, onInputMethodChange, onStartGame }) {
  const { t } = useI18n();
  const [gpConnected, setGpConnected] = useState(false);

  useEffect(() => {
    const check = () => {
      const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
      setGpConnected(Array.from(gamepads).some(gp => gp && gp.connected));
    };
    check();
    window.addEventListener('gamepadconnected', check);
    window.addEventListener('gamepaddisconnected', check);
    const interval = setInterval(check, 1000);
    return () => {
      window.removeEventListener('gamepadconnected', check);
      window.removeEventListener('gamepaddisconnected', check);
      clearInterval(interval);
    };
  }, []);

  const descKey = inputMethod === 'gamepad' ? 'descriptionGamepad' : 'description';

  return (
    <div id="menu">
      <LanguageToggle />
      <h1>{t('title')}</h1>
      <p dangerouslySetInnerHTML={{ __html: t(descKey) }} />
      <InputMethodToggle value={inputMethod} onChange={onInputMethodChange} />
      {inputMethod === 'gamepad' && (
        <span className={`gamepad-status ${gpConnected ? 'ok' : 'warn'}`}>
          {gpConnected ? t('gamepadConnected') : t('noGamepad')}
        </span>
      )}
      <button className="menu-btn" onClick={() => onStartGame(1)}>
        {t('mode1')}<span>{t('mode1desc')}</span>
      </button>
      <button className="menu-btn" onClick={() => onStartGame(2)}>
        {t('mode2')}<span>{t('mode2desc')}</span>
      </button>
      <button className="menu-btn" onClick={() => onStartGame(3)}>
        {t('mode3')}<span>{t('mode3desc')}</span>
      </button>
    </div>
  );
}
