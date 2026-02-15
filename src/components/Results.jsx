import { useI18n } from '../i18n-context';
import RoundCard from './RoundCard';
import LanguageToggle from './LanguageToggle';

export default function Results({ roundData, reactions, gameMode, onRestart, onMenu }) {
  const { t } = useI18n();

  const avg = reactions.length
    ? Math.round(reactions.reduce((a, b) => a + b, 0) / reactions.length) + ' ' + t('ms')
    : '—';

  return (
    <div id="resultsOverlay" className="show">
      <div id="resultsContent">
        <LanguageToggle />
        <div className="res-title">{t('results')}</div>
        <div className="res-avg">{t('avgReaction')}: {avg}</div>
        {roundData.map((rd, i) => (
          <RoundCard key={i} rd={rd} gameMode={gameMode} />
        ))}
        <div className="btn-row">
          <button className="restart-btn" onClick={onRestart}>{t('playAgain')}</button>
          <button className="back-btn" onClick={onMenu}>{t('toMenu')}</button>
        </div>
      </div>
    </div>
  );
}
