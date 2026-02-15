export function getGoalGeometry(W, H) {
  const cx = W / 2;
  const horizonY = H * 0.18;
  const crossbarY = H * 0.34;
  const crossbarHalf = W * 0.312;
  const postBaseY = H * 0.84;
  const goalHeight = postBaseY - crossbarY;
  const postBaseHalf = crossbarHalf - Math.tan(5 * Math.PI / 180) * goalHeight;
  const depthY = H * 0.18;

  const backTL = { x: cx - crossbarHalf - W * 0.09, y: crossbarY + depthY };
  const backTR = { x: cx + crossbarHalf + W * 0.09, y: crossbarY + depthY };
  const backBL = { x: cx - postBaseHalf - W * 0.10, y: postBaseY + depthY };
  const backBR = { x: cx + postBaseHalf + W * 0.10, y: postBaseY + depthY };

  const depthX = W * 0.04;

  return {
    cx,
    tl: { x: cx - crossbarHalf, y: crossbarY },
    tr: { x: cx + crossbarHalf, y: crossbarY },
    bl: { x: cx - postBaseHalf, y: postBaseY },
    br: { x: cx + postBaseHalf, y: postBaseY },
    backTL, backTR, backBL, backBR,
    crossbarY, postBaseY, crossbarHalf, postBaseHalf,
    goalLineY: postBaseY,
    horizonY, depthX, depthY
  };
}

export function drawMode3Scene(ctx, W, H, ballPos, impactDot) {
  const g = getGoalGeometry(W, H);

  // SKY
  const skyGrad = ctx.createLinearGradient(0, 0, 0, g.horizonY);
  skyGrad.addColorStop(0, '#b8c8e0');
  skyGrad.addColorStop(1, '#8aa0c0');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, g.horizonY + 2);

  // PITCH
  const pitchGrad = ctx.createLinearGradient(0, g.horizonY, 0, H);
  pitchGrad.addColorStop(0, '#3a6e3a');
  pitchGrad.addColorStop(0.3, '#2d5e2d');
  pitchGrad.addColorStop(0.7, '#265426');
  pitchGrad.addColorStop(1, '#1f4a1f');
  ctx.fillStyle = pitchGrad;
  ctx.fillRect(0, g.horizonY, W, H - g.horizonY);

  // Pitch stripes
  const stripeCount = 14;
  for (let i = 0; i < stripeCount; i++) {
    const t0 = i / stripeCount;
    const t1 = (i + 1) / stripeCount;
    if (i % 2 === 0) continue;
    const y0 = g.horizonY + (g.crossbarY - g.horizonY) * Math.pow(t0, 1.5);
    const y1 = g.horizonY + (g.crossbarY - g.horizonY) * Math.pow(t1, 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    ctx.fillRect(0, y0, W, y1 - y0);
  }

  // Pitch center line
  const clY = g.horizonY + (g.crossbarY - g.horizonY) * 0.35;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2;
  const clHalf = W * 0.35;
  ctx.beginPath(); ctx.moveTo(W / 2 - clHalf, clY); ctx.lineTo(W / 2 + clHalf, clY); ctx.stroke();

  // Center circle
  ctx.beginPath(); ctx.ellipse(W / 2, clY, W * 0.06, H * 0.02, 0, 0, Math.PI * 2); ctx.stroke();

  // Penalty area
  const paY = g.crossbarY - H * 0.06;
  const paHalf = W * 0.18;
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - paHalf * 1.3, g.crossbarY);
  ctx.lineTo(W / 2 - paHalf * 0.7, paY);
  ctx.lineTo(W / 2 + paHalf * 0.7, paY);
  ctx.lineTo(W / 2 + paHalf * 1.3, g.crossbarY);
  ctx.stroke();

  // Penalty spot
  const penY = g.horizonY + (g.crossbarY - g.horizonY) * 0.72;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath(); ctx.arc(W / 2, penY, 3, 0, Math.PI * 2); ctx.fill();

  // NET INSIDE GOAL
  ctx.fillStyle = 'rgba(5,5,12,0.35)';
  ctx.beginPath();
  ctx.moveTo(g.bl.x, g.bl.y); ctx.lineTo(g.br.x, g.br.y);
  ctx.lineTo(g.backBR.x, g.backBR.y); ctx.lineTo(g.backBL.x, g.backBL.y);
  ctx.closePath(); ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(g.tl.x, g.tl.y); ctx.lineTo(g.tr.x, g.tr.y);
  ctx.lineTo(g.br.x, g.br.y); ctx.lineTo(g.bl.x, g.bl.y);
  ctx.closePath(); ctx.clip();

  const netBg = ctx.createLinearGradient(0, g.crossbarY, 0, g.postBaseY);
  netBg.addColorStop(0, '#080810'); netBg.addColorStop(1, '#050508');
  ctx.fillStyle = netBg;
  ctx.fillRect(0, g.crossbarY, W, g.postBaseY - g.crossbarY);

  // Net mesh
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
  const nv = 20;
  for (let i = 0; i <= nv; i++) {
    const t = i / nv;
    const tx = g.tl.x + (g.tr.x - g.tl.x) * t;
    const bx = g.bl.x + (g.br.x - g.bl.x) * t;
    ctx.beginPath(); ctx.moveTo(tx, g.crossbarY); ctx.lineTo(bx, g.postBaseY); ctx.stroke();
  }
  const nh = 8;
  for (let i = 0; i <= nh; i++) {
    const t = i / nh;
    const lx = g.tl.x + (g.bl.x - g.tl.x) * t;
    const rx = g.tr.x + (g.br.x - g.tr.x) * t;
    const y = g.crossbarY + (g.postBaseY - g.crossbarY) * t;
    ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(rx, y); ctx.stroke();
  }
  ctx.restore();

  // 3D GOAL STRUCTURE
  const pw = Math.max(6, W * 0.007);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // Left side net
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(g.tl.x, g.tl.y); ctx.lineTo(g.backTL.x, g.backTL.y);
  ctx.lineTo(g.backBL.x, g.backBL.y); ctx.lineTo(g.bl.x, g.bl.y);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const fx = g.tl.x + (g.bl.x - g.tl.x) * t;
    const fy = g.tl.y + (g.bl.y - g.tl.y) * t;
    const bx = g.backTL.x + (g.backBL.x - g.backTL.x) * t;
    const by = g.backTL.y + (g.backBL.y - g.backTL.y) * t;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(bx, by); ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const lx = g.tl.x + (g.backTL.x - g.tl.x) * t;
    const ly = g.tl.y + (g.backTL.y - g.tl.y) * t;
    const lx2 = g.bl.x + (g.backBL.x - g.bl.x) * t;
    const ly2 = g.bl.y + (g.backBL.y - g.bl.y) * t;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx2, ly2); ctx.stroke();
  }
  ctx.restore();

  // Right side net
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(g.tr.x, g.tr.y); ctx.lineTo(g.backTR.x, g.backTR.y);
  ctx.lineTo(g.backBR.x, g.backBR.y); ctx.lineTo(g.br.x, g.br.y);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const fx = g.tr.x + (g.br.x - g.tr.x) * t;
    const fy = g.tr.y + (g.br.y - g.tr.y) * t;
    const bx = g.backTR.x + (g.backBR.x - g.backTR.x) * t;
    const by = g.backTR.y + (g.backBR.y - g.backTR.y) * t;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(bx, by); ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const rx = g.tr.x + (g.backTR.x - g.tr.x) * t;
    const ry = g.tr.y + (g.backTR.y - g.tr.y) * t;
    const rx2 = g.br.x + (g.backBR.x - g.br.x) * t;
    const ry2 = g.br.y + (g.backBR.y - g.br.y) * t;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx2, ry2); ctx.stroke();
  }
  ctx.restore();

  // Top net
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(g.tl.x, g.tl.y); ctx.lineTo(g.tr.x, g.tr.y);
  ctx.lineTo(g.backTR.x, g.backTR.y); ctx.lineTo(g.backTL.x, g.backTL.y);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const fx = g.tl.x + (g.tr.x - g.tl.x) * t;
    const bx = g.backTL.x + (g.backTR.x - g.backTL.x) * t;
    ctx.beginPath(); ctx.moveTo(fx, g.tl.y); ctx.lineTo(bx, g.backTL.y); ctx.stroke();
  }
  for (let i = 0; i <= 4; i++) {
    const t = i / 4;
    const lx = g.tl.x + (g.backTL.x - g.tl.x) * t;
    const rx = g.tr.x + (g.backTR.x - g.tr.x) * t;
    const y = g.tl.y + (g.backTL.y - g.tl.y) * t;
    ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(rx, y); ctx.stroke();
  }
  ctx.restore();

  // Back depth bars
  const dpw = Math.max(4, pw * 0.6);
  ctx.strokeStyle = 'rgba(200,200,210,0.6)'; ctx.lineWidth = dpw;
  ctx.beginPath(); ctx.moveTo(g.tl.x, g.tl.y); ctx.lineTo(g.backTL.x, g.backTL.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(g.tr.x, g.tr.y); ctx.lineTo(g.backTR.x, g.backTR.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,200,210,0.4)'; ctx.lineWidth = dpw * 0.8;
  ctx.beginPath(); ctx.moveTo(g.backTL.x, g.backTL.y); ctx.lineTo(g.backTR.x, g.backTR.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,200,210,0.35)'; ctx.lineWidth = dpw * 0.7;
  ctx.beginPath(); ctx.moveTo(g.bl.x, g.bl.y); ctx.lineTo(g.backBL.x, g.backBL.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(g.br.x, g.br.y); ctx.lineTo(g.backBR.x, g.backBR.y); ctx.stroke();

  // Front frame glow
  ctx.save();
  ctx.shadowColor = 'rgba(255,255,255,0.3)'; ctx.shadowBlur = 16;
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = pw + 10;
  ctx.beginPath();
  ctx.moveTo(g.bl.x, g.bl.y); ctx.lineTo(g.tl.x, g.tl.y);
  ctx.lineTo(g.tr.x, g.tr.y); ctx.lineTo(g.br.x, g.br.y);
  ctx.stroke();
  ctx.restore();

  // Solid front frame
  ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = pw;
  ctx.beginPath(); ctx.moveTo(g.bl.x, g.bl.y); ctx.lineTo(g.tl.x, g.tl.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(g.br.x, g.br.y); ctx.lineTo(g.tr.x, g.tr.y); ctx.stroke();
  ctx.lineWidth = pw + 2;
  ctx.beginPath(); ctx.moveTo(g.tl.x, g.tl.y); ctx.lineTo(g.tr.x, g.tr.y); ctx.stroke();

  // Impact dot
  if (impactDot) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,229,255,1)'; ctx.shadowBlur = 50;
    ctx.fillStyle = 'rgba(0,229,255,0.4)';
    ctx.beginPath(); ctx.arc(impactDot.x, impactDot.y, 32, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = 'rgba(0,229,255,0.9)'; ctx.shadowBlur = 30;
    ctx.fillStyle = 'rgba(0,229,255,0.85)';
    ctx.beginPath(); ctx.arc(impactDot.x, impactDot.y, 16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(impactDot.x, impactDot.y, 7, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(0,229,255,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(impactDot.x, impactDot.y, 26, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = 'rgba(0,229,255,0.3)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(impactDot.x, impactDot.y, 38, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(impactDot.x - 20, impactDot.y); ctx.lineTo(impactDot.x + 20, impactDot.y);
    ctx.moveTo(impactDot.x, impactDot.y - 20); ctx.lineTo(impactDot.x, impactDot.y + 20);
    ctx.stroke();
  }

  // Ball
  if (ballPos) {
    const sz = ballPos.size || 14;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(ballPos.x, ballPos.y + sz * 0.4, sz * 0.7, sz * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    const bg = ctx.createRadialGradient(ballPos.x - sz * 0.25, ballPos.y - sz * 0.25, sz * 0.1, ballPos.x, ballPos.y, sz);
    bg.addColorStop(0, '#fff'); bg.addColorStop(0.6, '#e8e8e8'); bg.addColorStop(1, '#aaa');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(ballPos.x, ballPos.y, sz, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,0.4)'; ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    ctx.beginPath(); ctx.arc(ballPos.x, ballPos.y, sz, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 0.8;
    const ps = sz * 0.32;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const px = ballPos.x + Math.cos(a) * ps;
      const py = ballPos.y + Math.sin(a) * ps;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
  }
}

export function getBallTargets(W, H) {
  const g = getGoalGeometry(W, H);
  const cx = g.cx;
  const goalH = g.postBaseY - g.crossbarY;

  const leftCorner = {
    x: g.bl.x + (g.br.x - g.bl.x) * 0.08,
    y: g.crossbarY + goalH * 0.55
  };
  const rightCorner = {
    x: g.br.x - (g.br.x - g.bl.x) * 0.08,
    y: g.crossbarY + goalH * 0.55
  };
  const center = {
    x: cx,
    y: g.crossbarY + goalH * 0.45
  };
  const overTop = {
    x: cx + (Math.random() - 0.5) * 70,
    y: g.crossbarY - 25 - Math.random() * 30
  };
  const outLeft = {
    x: g.bl.x - 35 - Math.random() * 50,
    y: g.crossbarY + goalH * (0.2 + Math.random() * 0.4)
  };
  const outRight = {
    x: g.br.x + 35 + Math.random() * 50,
    y: g.crossbarY + goalH * (0.2 + Math.random() * 0.4)
  };

  return { leftCorner, rightCorner, center, overTop, outLeft, outRight };
}

export function animateBallMode3(ctx, W, H, targetType, duration, onDone) {
  const targets = getBallTargets(W, H);
  const g = getGoalGeometry(W, H);
  let endPos;
  let thisNeedsSpace = true;

  switch (targetType) {
    case 'A': endPos = targets.leftCorner; break;
    case 'D': endPos = targets.rightCorner; break;
    case 'W': endPos = targets.center; break;
    case 'OUT_TOP': endPos = targets.overTop; thisNeedsSpace = false; break;
    case 'OUT_LEFT': endPos = targets.outLeft; thisNeedsSpace = false; break;
    case 'OUT_RIGHT': endPos = targets.outRight; thisNeedsSpace = false; break;
  }

  const startX = g.cx;
  const startY = g.horizonY + 20;
  const startSize = 4;
  const endSize = 22;
  const startT = performance.now();

  const showImpact = !thisNeedsSpace;
  const impactPos = showImpact ? { x: endPos.x, y: endPos.y } : null;

  let animFrame = null;

  function frame(now) {
    let t = (now - startT) / duration;
    if (t > 1) t = 1;
    const ease = 1 - Math.pow(1 - t, 3);
    const x = startX + (endPos.x - startX) * ease;
    const y = startY + (endPos.y - startY) * ease;
    const size = startSize + (endSize - startSize) * ease;

    drawMode3Scene(ctx, W, H, { x, y, size }, impactPos);

    if (t < 1) {
      animFrame = requestAnimationFrame(frame);
    } else {
      if (onDone) onDone();
    }
  }

  animFrame = requestAnimationFrame(frame);

  return {
    needsSpace: thisNeedsSpace,
    cancel: () => { if (animFrame) cancelAnimationFrame(animFrame); }
  };
}
