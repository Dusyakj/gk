import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { drawMode3Scene, animateBallMode3 } from '../mode3-canvas';
import Mode3Settings from './Mode3Settings';

const Mode3Area = forwardRef(function Mode3Area({ chCorner, chCenter, chMiss, ballSpeed, onSettingsChange }, ref) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  function getSize() {
    return { W: window.innerWidth, H: window.innerHeight };
  }

  function redraw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { W, H } = getSize();
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    drawMode3Scene(ctx, W, H);
  }

  useEffect(() => {
    redraw();
    const onResize = () => redraw();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useImperativeHandle(ref, () => ({
    clearBall() {
      if (animRef.current) { animRef.current.cancel(); animRef.current = null; }
      redraw();
    },
    animateBall(targetType, duration, onDone) {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const ctx = canvas.getContext('2d');
      const { W, H } = getSize();
      const anim = animateBallMode3(ctx, W, H, targetType, duration, onDone);
      animRef.current = anim;
      return anim.needsSpace;
    },
    redraw
  }));

  return (
    <div id="mode3Area">
      <canvas id="mode3Canvas" ref={canvasRef} />
      <Mode3Settings
        chCorner={chCorner} chCenter={chCenter} chMiss={chMiss}
        ballSpeed={ballSpeed}
        onChange={onSettingsChange}
      />
    </div>
  );
});

export default Mode3Area;
