'use client';

import { useEffect, useRef } from 'react';
import * as pc from 'playcanvas';

type Props = {
  className?: string;
  /** Soft brand orbit for section atmospheres */
  intensity?: 'soft' | 'bold';
};

/**
 * Lightweight PlayCanvas ambient stage for section backgrounds.
 * Pauses when off-screen / reduced-motion / tab hidden.
 */
export default function PlayCanvasAmbient({ className = '', intensity = 'soft' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let app: pc.Application | null = null;
    let disposed = false;
    let visible = true;
    const orbs: { e: pc.Entity; phase: number; r: number; speed: number; y: number }[] = [];

    try {
      app = new pc.Application(canvas, {
        graphicsDeviceOptions: { alpha: true, antialias: true },
      });
      app.setCanvasFillMode(pc.FILLMODE_NONE);
      app.setCanvasResolution(pc.RESOLUTION_AUTO);
      app.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, 1.4);

      const resize = () => {
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        if (w < 2 || h < 2) return;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        app?.resizeCanvas(w, h);
      };

      const camera = new pc.Entity('cam');
      camera.addComponent('camera', {
        clearColor: new pc.Color(0, 0, 0, 0),
        fov: 40,
        nearClip: 0.1,
        farClip: 40,
      });
      camera.setPosition(0, 0.4, 7.2);
      camera.lookAt(0, 0, 0);
      app.root.addChild(camera);

      const key = new pc.Entity('key');
      key.addComponent('light', {
        type: 'directional',
        color: new pc.Color(0.7, 0.8, 1),
        intensity: intensity === 'bold' ? 1.2 : 0.85,
      });
      key.setEulerAngles(40, -20, 0);
      app.root.addChild(key);

      const glow = new pc.Entity('glow');
      glow.addComponent('light', {
        type: 'omni',
        color: new pc.Color(0.15, 0.35, 1),
        intensity: intensity === 'bold' ? 7 : 4.5,
        range: 12,
      });
      glow.setPosition(-2.5, 1.5, 2);
      app.root.addChild(glow);

      const coreMat = new pc.StandardMaterial();
      coreMat.diffuse = new pc.Color(0.12, 0.28, 0.96);
      coreMat.emissive = new pc.Color(0.2, 0.4, 1);
      coreMat.emissiveIntensity = intensity === 'bold' ? 0.7 : 0.4;
      coreMat.metalness = 0.4;
      coreMat.gloss = 0.85;
      coreMat.update();

      const core = new pc.Entity('core');
      core.addComponent('model', { type: 'box', castShadows: false });
      if (core.model) core.model.material = coreMat;
      core.setLocalScale(0.9, 0.9, 0.9);
      core.setEulerAngles(0, 45, 0);
      app.root.addChild(core);

      const ringMat = new pc.StandardMaterial();
      ringMat.diffuse = new pc.Color(0.55, 0.7, 1);
      ringMat.emissive = new pc.Color(0.35, 0.55, 1);
      ringMat.emissiveIntensity = 0.35;
      ringMat.opacity = 0.22;
      ringMat.blendType = pc.BLEND_NORMAL;
      ringMat.update();

      const ring = new pc.Entity('ring');
      ring.addComponent('model', { type: 'sphere', castShadows: false });
      if (ring.model) ring.model.material = ringMat;
      ring.setLocalScale(2.4, 0.35, 2.4);
      app.root.addChild(ring);

      const colors = [
        new pc.Color(0.45, 0.62, 1),
        new pc.Color(1, 0.48, 0.22),
        new pc.Color(0.55, 0.9, 1),
        new pc.Color(0.95, 0.85, 0.35),
        new pc.Color(0.4, 0.55, 1),
      ];

      for (let i = 0; i < 5; i++) {
        const mat = new pc.StandardMaterial();
        mat.diffuse = colors[i];
        mat.emissive = colors[i];
        mat.emissiveIntensity = 0.65;
        mat.metalness = 0.25;
        mat.gloss = 0.9;
        mat.update();

        const e = new pc.Entity(`orb-${i}`);
        e.addComponent('model', { type: i % 2 ? 'box' : 'sphere', castShadows: false });
        if (e.model) e.model.material = mat;
        const s = 0.14 + (i % 3) * 0.04;
        e.setLocalScale(s, s, s);
        app.root.addChild(e);
        orbs.push({
          e,
          phase: (i / 5) * Math.PI * 2,
          r: 1.9 + (i % 3) * 0.35,
          speed: 0.28 + i * 0.05,
          y: Math.sin(i) * 0.45,
        });
      }

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let t = 0;

      app.on('update', (dt: number) => {
        if (disposed || !visible || reduce) return;
        t += dt;
        core.setEulerAngles(t * 10, 45 + t * 16, t * 6);
        ring.setEulerAngles(12, t * 18, 0);
        for (const o of orbs) {
          const a = o.phase + t * o.speed;
          o.e.setPosition(Math.cos(a) * o.r, o.y + Math.sin(a * 0.8) * 0.12, Math.sin(a) * o.r * 0.5);
          o.e.rotate(0, 35 * dt, 15 * dt);
        }
        camera.setPosition(Math.sin(t * 0.12) * 0.2, 0.4, 7.2);
        camera.lookAt(0, 0, 0);
      });

      const io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { threshold: 0.05 },
      );
      io.observe(wrap);

      const onVis = () => {
        visible = !document.hidden && visible;
      };
      document.addEventListener('visibilitychange', onVis);

      const ro = new ResizeObserver(resize);
      ro.observe(wrap);
      resize();
      app.start();

      return () => {
        disposed = true;
        io.disconnect();
        ro.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        try {
          app?.destroy();
        } catch {
          /* ignore */
        }
        app = null;
      };
    } catch {
      return () => {
        disposed = true;
      };
    }
  }, [intensity]);

  return (
    <div ref={wrapRef} className={`pointer-events-none absolute inset-0 overflow-hidden bg-transparent ${className}`} aria-hidden>
      <canvas ref={canvasRef} className="h-full w-full bg-transparent opacity-80" style={{ background: 'transparent' }} />
    </div>
  );
}
