export default function Hud({ maxAttempts, roundData, currentAttempt }) {
  return (
    <div id="hud">
      {Array.from({ length: maxAttempts }, (_, i) => {
        let cls = 'dot';
        if (i < roundData.length) {
          cls += roundData[i].ok ? ' success' : ' fail';
        } else if (i === currentAttempt) {
          cls += ' current';
        }
        return <div key={i} className={cls} />;
      })}
    </div>
  );
}
