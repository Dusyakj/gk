import { useI18n } from '../i18n-context';
import { buildTimelineData, getTargetLabel, getTargetLabelMode12 } from '../game-logic';

export default function RoundCard({ rd, gameMode }) {
  const { t } = useI18n();
  const { sig, toP } = buildTimelineData(rd);

  const sigP = toP(sig);
  const showW = gameMode === 3;
  const resClass = rd.ok ? 'ok' : 'err';
  const resText = rd.ok
    ? `✅ ${rd.reactionMs ? rd.reactionMs + ' ' + t('ms') : t('correct')}`
    : `❌ ${rd.result}`;

  const targetLabel = gameMode === 3
    ? getTargetLabel(rd.target, t)
    : getTargetLabelMode12(rd.target, t);

  // Build tick marks
  const nTicks = 6;
  const ticks = [];
  const { minT, range } = buildTimelineData(rd);
  for (let i = 0; i <= nTicks; i++) {
    const tVal = minT + (range * i / nTicks);
    const rel = Math.round(tVal - sig);
    const label = (rel >= 0 ? '+' : '') + rel;
    ticks.push(
      <div key={`tick-${i}`} className="tl-label" style={{ left: `${toP(tVal)}%` }}>{label}</div>
    );
  }

  return (
    <div className="round-card">
      <div className="round-header">
        <span className="round-num">{t('round')} {rd.attempt} · {t('target')}: {targetLabel}</span>
        <span className={`round-result ${resClass}`}>{resText}</span>
      </div>
      <div className="timeline-wrap">
        <div className="tl-axis" />
        {/* Pre-signal zone */}
        <div className="tl-prezone" style={{ left: 0, width: `${sigP}%` }} />
        {/* Signal line + marker */}
        <div className="tl-signal-line" style={{ left: `${sigP}%` }} />
        <div className="tl-marker signal-mk" style={{ left: `${sigP}%` }} />
        {/* Signal label */}
        <div className="tl-label top" style={{ left: `${sigP}%`, color: '#fff', fontWeight: 'bold' }}>▼ {t('signal')}</div>
        {/* Space label */}
        {rd.spaceRel != null && (
          <div className="tl-label top" style={{ left: `${toP(rd.spaceRel)}%`, color: 'var(--warn)' }}>SPACE</div>
        )}
        {/* Key segments */}
        {rd.segments.map((s, i) => {
          if (s.code !== 'KeyA' && s.code !== 'KeyD' && s.code !== 'KeyW') return null;
          const l = toP(s.down);
          const r = toP(s.up);
          const isA = s.code === 'KeyA';
          const isW = s.code === 'KeyW';
          const cls = isA ? 'key-a' : isW ? 'key-w' : 'key-d';
          const yOff = isA ? -14 : isW ? -2 : 10;
          const w = Math.max(r - l, 0.4);
          return (
            <div key={`seg-${i}`} className={`tl-bar ${cls}`}
              style={{ left: `${l}%`, width: `${w}%`, top: `calc(50% + ${yOff}px)` }} />
          );
        })}
        {/* Space markers */}
        {rd.allSpaceRel.map((tVal, i) => (
          <div key={`sp-${i}`} className="tl-marker space-mk" style={{ left: `${toP(tVal)}%` }} />
        ))}
        {/* Ticks */}
        {ticks}
      </div>
      <div className="tl-legend">
        <div className="tl-legend-item"><div className="sw" style={{ background: 'var(--accent)' }} />{t('leftA')}</div>
        <div className="tl-legend-item"><div className="sw" style={{ background: 'var(--purple)' }} />{t('rightD')}</div>
        {showW && <div className="tl-legend-item"><div className="sw" style={{ background: 'var(--success)' }} />{t('centerW')}</div>}
        <div className="tl-legend-item"><div className="sw circle" style={{ background: 'var(--warn)' }} />{t('space')}</div>
        <div className="tl-legend-item"><div className="sw circle" style={{ background: '#fff' }} />{t('signalLegend')}</div>
        <div className="tl-legend-item"><div className="sw" style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.15)' }} />{t('preSignal')}</div>
      </div>
    </div>
  );
}
