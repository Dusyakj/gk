export const TOLERANCE = 20;

export function evaluateRound({ firstDir, firstDirTime, spaceTime, signalTime, target, t }) {
  let result, ok = false, reaction = null;

  if (!firstDir) {
    result = t('spaceNoDir');
  } else if (spaceTime + TOLERANCE < firstDirTime) {
    result = t('spaceBeforeDir');
  } else if (firstDir !== target) {
    result = t('wrongSide');
  } else {
    reaction = Math.round(spaceTime - signalTime);
    result = `${reaction} ${t('ms')}`;
    ok = true;
  }

  return { result, ok, reaction };
}

export function evaluateMode3Round({ firstDir, firstDirTime, spaceTime, signalTime, target, roundNeedsSpace, m3SpacePressed, t }) {
  let result, ok = false;
  const reaction = spaceTime ? Math.round(spaceTime - signalTime) : null;

  if (!roundNeedsSpace) {
    if (m3SpacePressed) {
      result = t('missNoJump');
    } else {
      ok = true;
      result = t('missCorrect');
    }
  } else {
    if (!m3SpacePressed) {
      result = t('noJump');
    } else if (!firstDir) {
      result = t('spaceNoDir');
    } else if (spaceTime + TOLERANCE < firstDirTime) {
      result = t('spaceBeforeDir');
    } else if (firstDir !== target) {
      result = t('wrongSide');
    } else {
      ok = true;
      result = reaction !== null ? `${reaction} ${t('ms')}` : t('correct');
    }
  }

  return { result, ok, reaction: ok && reaction ? reaction : null };
}

export function getRandomMode3Target(chCorner, chCenter, chMiss) {
  const total = chCorner + chCenter + chMiss;
  if (total === 0) {
    return ['A', 'D', 'W', 'OUT_TOP', 'OUT_LEFT', 'OUT_RIGHT'][Math.floor(Math.random() * 6)];
  }

  const r = Math.random() * total;
  if (r < chCorner) {
    return Math.random() < 0.5 ? 'A' : 'D';
  } else if (r < chCorner + chCenter) {
    return 'W';
  } else {
    const m = Math.random();
    if (m < 0.33) return 'OUT_TOP';
    if (m < 0.66) return 'OUT_LEFT';
    return 'OUT_RIGHT';
  }
}

export function getTargetLabel(target, t) {
  switch (target) {
    case 'A': return t('targetLeftCorner');
    case 'D': return t('targetRightCorner');
    case 'W': return t('targetCenter');
    case 'OUT_TOP': return t('targetOverTop');
    case 'OUT_LEFT': return t('targetOutLeft');
    case 'OUT_RIGHT': return t('targetOutRight');
    default: return target;
  }
}

export function getTargetLabelMode12(target, t) {
  return target === 'A' ? t('targetLeftA') : t('targetRightD');
}

export function buildTimelineData(rd) {
  const sig = rd.signalRel;
  let maxT = sig + 200, minT = 0;
  for (const s of rd.segments) {
    maxT = Math.max(maxT, s.up);
    minT = Math.min(minT, s.down);
  }
  if (rd.spaceRel) maxT = Math.max(maxT, rd.spaceRel);
  for (const t of rd.allSpaceRel) maxT = Math.max(maxT, t);

  const pad = Math.max((maxT - minT) * 0.08, 30);
  minT -= pad;
  maxT += pad;
  const range = maxT - minT;
  const toP = t => ((t - minT) / range * 100);

  return { sig, minT, maxT, range, toP };
}
