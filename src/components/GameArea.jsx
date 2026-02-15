import Mode2Settings from './Mode2Settings';

export default function GameArea({ leftActive, rightActive, ballStyle, showMode2Settings, ballSpeed, onBallSpeedChange, inputMethod }) {
  const leftLabel = inputMethod === 'gamepad' ? '←' : 'A';
  const rightLabel = inputMethod === 'gamepad' ? '→' : 'D';

  return (
    <div id="gameArea">
      <div id="left" className={`side${leftActive ? ' active' : ''}`}>{leftLabel}</div>
      <div id="right" className={`side${rightActive ? ' active' : ''}`}>{rightLabel}</div>
      <div id="ball" style={ballStyle} />
      {showMode2Settings && (
        <Mode2Settings ballSpeed={ballSpeed} onChange={onBallSpeedChange} />
      )}
    </div>
  );
}
