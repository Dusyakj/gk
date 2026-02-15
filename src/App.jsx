import { useState, useRef, useEffect, useCallback } from 'react';
import { useI18n } from './i18n-context';
import { evaluateRound, evaluateMode3Round, getRandomMode3Target } from './game-logic';
import Menu from './components/Menu';
import Hud from './components/Hud';
import InfoBar from './components/InfoBar';
import GameArea from './components/GameArea';
import Mode3Area from './components/Mode3Area';
import Results from './components/Results';
import './App.css';

export default function App() {
  const { t } = useI18n();

  // Screen state
  const [screen, setScreen] = useState('menu');
  const [mode, setMode] = useState(1);
  const [roundData, setRoundData] = useState([]);
  const [reactions, setReactions] = useState([]);
  const [infoText, setInfoText] = useState('');
  const [attempts, setAttempts] = useState(0);

  // Mode 1/2 visual state
  const [leftActive, setLeftActive] = useState(false);
  const [rightActive, setRightActive] = useState(false);
  const [ballStyle, setBallStyle] = useState({ display: 'none' });

  // Mode 3 settings
  const [chCorner, setChCorner] = useState(40);
  const [chCenter, setChCenter] = useState(20);
  const [chMiss, setChMiss] = useState(40);

  // Input method
  const [inputMethod, setInputMethod] = useState('keyboard');

  // Ball speed (1=slow, 10=fast), shared across modes
  const [m2BallSpeed, setM2BallSpeed] = useState(5);
  const [m3BallSpeed, setM3BallSpeed] = useState(5);

  // Convert speed (1-10) to duration in ms
  // Mode 2: speed 1 = 700ms, speed 10 = 150ms
  // Mode 3: speed 1 = 1000ms, speed 10 = 200ms
  const speedToDurationM2 = (s) => Math.round(700 - ((s - 1) / 9) * 550);
  const speedToDurationM3 = (s) => Math.round(1000 - ((s - 1) / 9) * 800);

  // Refs for timing-critical mutable state
  const modeRef = useRef(1);
  const attemptsRef = useRef(0);
  const maxAttemptsRef = useRef(5);
  const targetRef = useRef(null);
  const signalTimeRef = useRef(0);
  const waitingRef = useRef(false);
  const recordingRef = useRef(false);
  const roundStartTimeRef = useRef(0);
  const firstDirRef = useRef(null);
  const firstDirTimeRef = useRef(null);
  const spaceTimeRef = useRef(null);
  const allKeyDownsRef = useRef({});
  const allKeySegmentsRef = useRef([]);
  const allSpacePressesRef = useRef([]);
  const roundNeedsSpaceRef = useRef(false);
  const m3SpacePressedRef = useRef(false);
  const m3TimeoutIdRef = useRef(null);
  const roundDataRef = useRef([]);
  const reactionsRef = useRef([]);
  const tRef = useRef(t);
  const chCornerRef = useRef(chCorner);
  const chCenterRef = useRef(chCenter);
  const chMissRef = useRef(chMiss);
  const m2BallSpeedRef = useRef(m2BallSpeed);
  const m3BallSpeedRef = useRef(m3BallSpeed);
  const inputMethodRef = useRef(inputMethod);

  // Mode 3 canvas ref
  const mode3Ref = useRef(null);

  // Keep refs in sync
  useEffect(() => { tRef.current = t; }, [t]);
  useEffect(() => { chCornerRef.current = chCorner; }, [chCorner]);
  useEffect(() => { chCenterRef.current = chCenter; }, [chCenter]);
  useEffect(() => { chMissRef.current = chMiss; }, [chMiss]);
  useEffect(() => { m2BallSpeedRef.current = m2BallSpeed; }, [m2BallSpeed]);
  useEffect(() => { m3BallSpeedRef.current = m3BallSpeed; }, [m3BallSpeed]);
  useEffect(() => { inputMethodRef.current = inputMethod; }, [inputMethod]);

  // Stable function refs to avoid circular dependencies
  const startRoundRef = useRef(null);
  const doEvaluateRef = useRef(null);
  const doEvaluateMode3Ref = useRef(null);

  const finalizeKeys = useCallback((endTime) => {
    const downs = allKeyDownsRef.current;
    for (const code of Object.keys(downs)) {
      allKeySegmentsRef.current.push({ code, down: downs[code], up: endTime });
    }
    allKeyDownsRef.current = {};
  }, []);

  const showResults = useCallback(() => {
    setInfoText('');
    setScreen('results');
  }, []);

  // Define startRound, doEvaluate, doEvaluateMode3 using refs for stable cross-references
  useEffect(() => {
    doEvaluateMode3Ref.current = () => {
      const tr = tRef.current;
      const { result, ok, reaction } = evaluateMode3Round({
        firstDir: firstDirRef.current,
        firstDirTime: firstDirTimeRef.current,
        spaceTime: spaceTimeRef.current,
        signalTime: signalTimeRef.current,
        target: targetRef.current,
        roundNeedsSpace: roundNeedsSpaceRef.current,
        m3SpacePressed: m3SpacePressedRef.current,
        t: tr
      });

      if (ok && reaction) {
        reactionsRef.current = [...reactionsRef.current, reaction];
        setReactions([...reactionsRef.current]);
      }

      const rd = {
        attempt: attemptsRef.current + 1,
        target: targetRef.current,
        firstDir: firstDirRef.current,
        ok, result,
        reactionMs: ok && reaction ? reaction : null,
        signalRel: signalTimeRef.current - roundStartTimeRef.current,
        spaceRel: spaceTimeRef.current ? spaceTimeRef.current - roundStartTimeRef.current : null,
        allSpaceRel: allSpacePressesRef.current.map(t => t - roundStartTimeRef.current),
        segments: allKeySegmentsRef.current.map(s => ({
          code: s.code,
          down: s.down - roundStartTimeRef.current,
          up: s.up - roundStartTimeRef.current
        }))
      };

      roundDataRef.current = [...roundDataRef.current, rd];
      setRoundData([...roundDataRef.current]);

      attemptsRef.current++;
      setAttempts(attemptsRef.current);
      setInfoText((ok ? '✅ ' : '❌ ') + result);

      setTimeout(() => startRoundRef.current(), 900);
    };

    doEvaluateRef.current = () => {
      const tr = tRef.current;
      const { result, ok, reaction } = evaluateRound({
        firstDir: firstDirRef.current,
        firstDirTime: firstDirTimeRef.current,
        spaceTime: spaceTimeRef.current,
        signalTime: signalTimeRef.current,
        target: targetRef.current,
        t: tr
      });

      if (ok && reaction) {
        reactionsRef.current = [...reactionsRef.current, reaction];
        setReactions([...reactionsRef.current]);
      }

      const rd = {
        attempt: attemptsRef.current + 1,
        target: targetRef.current,
        firstDir: firstDirRef.current,
        ok, result,
        reactionMs: ok ? reaction : null,
        signalRel: signalTimeRef.current - roundStartTimeRef.current,
        spaceRel: spaceTimeRef.current ? spaceTimeRef.current - roundStartTimeRef.current : null,
        allSpaceRel: allSpacePressesRef.current.map(t => t - roundStartTimeRef.current),
        segments: allKeySegmentsRef.current.map(s => ({
          code: s.code,
          down: s.down - roundStartTimeRef.current,
          up: s.up - roundStartTimeRef.current
        }))
      };

      roundDataRef.current = [...roundDataRef.current, rd];
      setRoundData([...roundDataRef.current]);

      attemptsRef.current++;
      setAttempts(attemptsRef.current);
      setInfoText((ok ? '✅ ' : '❌ ') + result);

      setTimeout(() => startRoundRef.current(), 700);
    };

    startRoundRef.current = () => {
      if (attemptsRef.current >= maxAttemptsRef.current) {
        showResults();
        return;
      }

      setLeftActive(false);
      setRightActive(false);
      setBallStyle({ display: 'none' });
      if (modeRef.current === 3 && mode3Ref.current) {
        mode3Ref.current.clearBall();
      }

      allKeyDownsRef.current = {};
      allKeySegmentsRef.current = [];
      allSpacePressesRef.current = [];
      firstDirRef.current = null;
      firstDirTimeRef.current = null;
      spaceTimeRef.current = null;
      targetRef.current = null;
      signalTimeRef.current = 0;
      waitingRef.current = false;
      m3SpacePressedRef.current = false;
      if (m3TimeoutIdRef.current) { clearTimeout(m3TimeoutIdRef.current); }
      m3TimeoutIdRef.current = null;
      roundNeedsSpaceRef.current = false;

      roundStartTimeRef.current = performance.now();
      recordingRef.current = true;

      const tr = tRef.current;
      setInfoText(`${tr('attempt')} ${attemptsRef.current + 1}${tr('of')}${maxAttemptsRef.current} — ${tr('wait')}`);

      const delay = Math.random() * 1500 + 500;

      setTimeout(() => {
        const currentMode = modeRef.current;

        if (currentMode === 3) {
          const target = getRandomMode3Target(chCornerRef.current, chCenterRef.current, chMissRef.current);
          targetRef.current = target;
          signalTimeRef.current = performance.now();
          waitingRef.current = true;

          if (mode3Ref.current) {
            const m3Duration = speedToDurationM3(m3BallSpeedRef.current);
            const needsSpace = mode3Ref.current.animateBall(target, m3Duration, () => {
              if (!roundNeedsSpaceRef.current) {
                m3TimeoutIdRef.current = setTimeout(() => {
                  if (waitingRef.current) {
                    waitingRef.current = false;
                    recordingRef.current = false;
                    finalizeKeys(performance.now());
                    doEvaluateMode3Ref.current();
                  }
                }, 1200);
              }
            });
            roundNeedsSpaceRef.current = needsSpace;
          }
        } else {
          const target = Math.random() < 0.5 ? 'A' : 'D';
          targetRef.current = target;
          signalTimeRef.current = performance.now();
          waitingRef.current = true;

          if (currentMode === 1) {
            if (target === 'A') setLeftActive(true);
            else setRightActive(true);
          }

          if (currentMode === 2) {
            const m2Duration = speedToDurationM2(m2BallSpeedRef.current);
            setBallStyle({
              display: 'block',
              left: '50%',
              top: '0%',
              transition: 'none',
              transform: 'translate(-50%, 0%)'
            });
            requestAnimationFrame(() => requestAnimationFrame(() => {
              setBallStyle({
                display: 'block',
                left: target === 'A' ? '20%' : '80%',
                top: '80%',
                transition: `all ${m2Duration}ms linear`,
                transform: 'translate(-50%, 0%)'
              });
            }));
          }
        }
      }, delay);
    };
  }, [finalizeKeys, showResults]);

  // Shared input logic — called by both keyboard and gamepad handlers
  // code: 'KeyA' | 'KeyD' | 'KeyW' | 'Space', type: 'down' | 'up'
  const handleInputRef = useRef(null);
  useEffect(() => {
    handleInputRef.current = (code, type) => {
      const now = performance.now();
      const currentMode = modeRef.current;

      if (type === 'down') {
        if (!recordingRef.current) return;

        if ((code === 'KeyA' || code === 'KeyD' || (code === 'KeyW' && currentMode === 3)) && !allKeyDownsRef.current[code]) {
          allKeyDownsRef.current[code] = now;
          if (!firstDirRef.current && waitingRef.current) {
            if (code === 'KeyA') firstDirRef.current = 'A';
            else if (code === 'KeyD') firstDirRef.current = 'D';
            else if (code === 'KeyW') firstDirRef.current = 'W';
            firstDirTimeRef.current = now;
          }
        }

        if (code === 'Space') {
          allSpacePressesRef.current.push(now);

          if (currentMode === 3 && waitingRef.current) {
            spaceTimeRef.current = now;
            m3SpacePressedRef.current = true;
            if (!firstDirRef.current) {
              if (allKeyDownsRef.current['KeyA']) { firstDirRef.current = 'A'; firstDirTimeRef.current = allKeyDownsRef.current['KeyA']; }
              else if (allKeyDownsRef.current['KeyD']) { firstDirRef.current = 'D'; firstDirTimeRef.current = allKeyDownsRef.current['KeyD']; }
              else if (allKeyDownsRef.current['KeyW']) { firstDirRef.current = 'W'; firstDirTimeRef.current = allKeyDownsRef.current['KeyW']; }
            }
            waitingRef.current = false;
            recordingRef.current = false;
            if (m3TimeoutIdRef.current) { clearTimeout(m3TimeoutIdRef.current); m3TimeoutIdRef.current = null; }
            finalizeKeys(now);
            doEvaluateMode3Ref.current();
            return;
          }

          if (waitingRef.current && !spaceTimeRef.current && currentMode !== 3) {
            spaceTimeRef.current = now;
            if (!firstDirRef.current) {
              if (allKeyDownsRef.current['KeyA']) { firstDirRef.current = 'A'; firstDirTimeRef.current = allKeyDownsRef.current['KeyA']; }
              else if (allKeyDownsRef.current['KeyD']) { firstDirRef.current = 'D'; firstDirTimeRef.current = allKeyDownsRef.current['KeyD']; }
            }
            waitingRef.current = false;
            recordingRef.current = false;
            finalizeKeys(now);
            doEvaluateRef.current();
          }
        }
      }

      if (type === 'up') {
        if (allKeyDownsRef.current[code]) {
          allKeySegmentsRef.current.push({ code, down: allKeyDownsRef.current[code], up: now });
          delete allKeyDownsRef.current[code];
        }
      }
    };
  }, [finalizeKeys]);

  // Keyboard handler
  useEffect(() => {
    const onKeyDown = (e) => {
      if (inputMethodRef.current !== 'keyboard') return;
      if (e.repeat) return;
      if (e.code === 'Space') e.preventDefault();
      handleInputRef.current?.(e.code, 'down');
    };

    const onKeyUp = (e) => {
      if (inputMethodRef.current !== 'keyboard') return;
      handleInputRef.current?.(e.code, 'up');
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Gamepad polling loop
  useEffect(() => {
    // Track previous frame state for edge detection
    const prev = { left: false, right: false, up: false, jump: false };
    let rafId = null;
    const AXIS_THRESHOLD = 0.5;

    function poll() {
      rafId = requestAnimationFrame(poll);
      if (inputMethodRef.current !== 'gamepad') return;

      const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
      let gp = null;
      for (const g of gamepads) { if (g && g.connected) { gp = g; break; } }
      if (!gp) return;

      // Read current state
      const cur = {
        left: (gp.axes[0] < -AXIS_THRESHOLD) || (gp.buttons[14]?.pressed),
        right: (gp.axes[0] > AXIS_THRESHOLD) || (gp.buttons[15]?.pressed),
        up: (gp.axes[1] < -AXIS_THRESHOLD) || (gp.buttons[12]?.pressed),
        jump: gp.buttons[0]?.pressed || gp.buttons[1]?.pressed || gp.buttons[2]?.pressed || gp.buttons[3]?.pressed,
      };

      // Edge detection — fire on rising edge (just pressed)
      if (cur.left && !prev.left) handleInputRef.current?.('KeyA', 'down');
      if (!cur.left && prev.left) handleInputRef.current?.('KeyA', 'up');

      if (cur.right && !prev.right) handleInputRef.current?.('KeyD', 'down');
      if (!cur.right && prev.right) handleInputRef.current?.('KeyD', 'up');

      if (cur.up && !prev.up) handleInputRef.current?.('KeyW', 'down');
      if (!cur.up && prev.up) handleInputRef.current?.('KeyW', 'up');

      if (cur.jump && !prev.jump) handleInputRef.current?.('Space', 'down');
      if (!cur.jump && prev.jump) handleInputRef.current?.('Space', 'up');

      prev.left = cur.left;
      prev.right = cur.right;
      prev.up = cur.up;
      prev.jump = cur.jump;
    }

    rafId = requestAnimationFrame(poll);
    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }, []);

  const startGame = useCallback((m) => {
    modeRef.current = m;
    setMode(m);
    maxAttemptsRef.current = m === 3 ? 15 : 5;
    attemptsRef.current = 0;
    setAttempts(0);
    roundDataRef.current = [];
    setRoundData([]);
    reactionsRef.current = [];
    setReactions([]);
    setInfoText('');
    recordingRef.current = false;
    waitingRef.current = false;
    setLeftActive(false);
    setRightActive(false);
    setBallStyle({ display: 'none' });
    setScreen('game');

    setTimeout(() => {
      if (m === 3 && mode3Ref.current) {
        mode3Ref.current.redraw();
      }
      startRoundRef.current();
    }, 50);
  }, []);

  const handleRestart = useCallback(() => {
    const m = modeRef.current;
    maxAttemptsRef.current = m === 3 ? 15 : 5;
    attemptsRef.current = 0;
    setAttempts(0);
    roundDataRef.current = [];
    setRoundData([]);
    reactionsRef.current = [];
    setReactions([]);
    setInfoText('');
    recordingRef.current = false;
    waitingRef.current = false;
    setLeftActive(false);
    setRightActive(false);
    setBallStyle({ display: 'none' });
    setScreen('game');

    setTimeout(() => {
      if (m === 3 && mode3Ref.current) {
        mode3Ref.current.redraw();
      }
      startRoundRef.current();
    }, 50);
  }, []);

  const handleMenu = useCallback(() => {
    recordingRef.current = false;
    waitingRef.current = false;
    if (m3TimeoutIdRef.current) { clearTimeout(m3TimeoutIdRef.current); m3TimeoutIdRef.current = null; }
    if (modeRef.current === 3 && mode3Ref.current) {
      mode3Ref.current.clearBall();
    }
    setScreen('menu');
  }, []);

  const handleSettingsChange = useCallback((key, value) => {
    if (key === 'chCorner') setChCorner(value);
    if (key === 'chCenter') setChCenter(value);
    if (key === 'chMiss') setChMiss(value);
    if (key === 'ballSpeed') setM3BallSpeed(value);
  }, []);

  if (screen === 'menu') {
    return <Menu inputMethod={inputMethod} onInputMethodChange={setInputMethod} onStartGame={startGame} />;
  }

  if (screen === 'results') {
    return (
      <Results
        roundData={roundData}
        reactions={reactions}
        gameMode={mode}
        onRestart={handleRestart}
        onMenu={handleMenu}
      />
    );
  }

  return (
    <>
      <button className="exit-btn" onClick={handleMenu}>
        <svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
        {t('exit')}
      </button>
      <Hud maxAttempts={maxAttemptsRef.current} roundData={roundData} currentAttempt={attempts} />
      {mode === 3 ? (
        <Mode3Area
          ref={mode3Ref}
          chCorner={chCorner}
          chCenter={chCenter}
          chMiss={chMiss}
          ballSpeed={m3BallSpeed}
          onSettingsChange={handleSettingsChange}
        />
      ) : (
        <GameArea
          leftActive={leftActive}
          rightActive={rightActive}
          ballStyle={ballStyle}
          showMode2Settings={mode === 2}
          ballSpeed={m2BallSpeed}
          onBallSpeedChange={setM2BallSpeed}
          inputMethod={inputMethod}
        />
      )}
      <InfoBar text={infoText} />
    </>
  );
}
