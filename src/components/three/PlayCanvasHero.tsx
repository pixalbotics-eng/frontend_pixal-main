'use client';

import { useEffect, useRef } from 'react';
import * as pc from 'playcanvas';

type Props = {
  onReady?: () => void;
  onFail?: () => void;
};

/** Full-bleed PlayCanvas stage: orbital nodes + soft light around a brand core. */
export default function PlayCanvasHero({ onReady, onFail }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readyRef = useRef(onReady);
  const failRef = useRef(onFail);
  readyRef.current = onReady;
  failRef.current = onFail;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let app: pc.Application | null = null;
    let disposed = false;
    const trails: { e: pc.Entity; phase: number; radius: number; speed: number; y: number }[] = [];

    try {
      app = new pc.Application(canvas, {
        mouse: new pc.Mouse(canvas),
        touch: new pc.TouchDevice(canvas),
      });

      app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
      app.setCanvasResolution(pc.RESOLUTION_AUTO);
      app.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);

      const onResize = () => app?.resizeCanvas();
      window.addEventListener('resize', onResize);

      const camera = new pc.Entity('camera');
      camera.addComponent('camera', {
        clearColor: new pc.Color(0.024, 0.035, 0.12, 1),
        fov: 42,
        nearClip: 0.1,
        farClip: 100,
      });
      camera.setPosition(0, 0.35, 6.2);
      camera.lookAt(0, 0, 0);
      app.root.addChild(camera);

      const key = new pc.Entity('key');
      key.addComponent('light', {
        type: 'directional',
        color: new pc.Color(0.55, 0.7, 1),
        intensity: 1.15,
        castShadows: false,
      });
      key.setEulerAngles(35, -25, 0);
      app.root.addChild(key);

      const rim = new pc.Entity('rim');
      rim.addComponent('light', {
        type: 'omni',
        color: new pc.Color(0.12, 0.35, 1),
        intensity: 8,
        range: 14,
        castShadows: false,
      });
      rim.setPosition(-3.5, 2.2, 2);
      app.root.addChild(rim);

      const accent = new pc.Entity('accent');
      accent.addComponent('light', {
        type: 'omni',
        color: new pc.Color(1, 0.45, 0.2),
        intensity: 3.5,
        range: 10,
        castShadows: false,
      });
      accent.setPosition(3.2, -1.2, 1.5);
      app.root.addChild(accent);

      const coreMat = new pc.StandardMaterial();
      coreMat.diffuse = new pc.Color(0.11, 0.27, 0.96);
      coreMat.emissive = new pc.Color(0.18, 0.35, 1);
      coreMat.emissiveIntensity = 0.55;
      coreMat.metalness = 0.35;
      coreMat.gloss = 0.85;
      coreMat.update();

      const core = new pc.Entity('core');
      core.addComponent('model', { type: 'box', castShadows: false });
      if (core.model) core.model.material = coreMat;
      core.setLocalScale(1.15, 1.15, 1.15);
      core.setEulerAngles(0, 45, 0);
      app.root.addChild(core);

      const shellMat = new pc.StandardMaterial();
      shellMat.diffuse = new pc.Color(0.75, 0.82, 1);
      shellMat.emissive = new pc.Color(0.35, 0.5, 1);
      shellMat.emissiveIntensity = 0.15;
      shellMat.opacity = 0.18;
      shellMat.blendType = pc.BLEND_NORMAL;
      shellMat.update();

      const shell = new pc.Entity('shell');
      shell.addComponent('model', { type: 'sphere', castShadows: false });
      if (shell.model) shell.model.material = shellMat;
      shell.setLocalScale(2.05, 2.05, 2.05);
      app.root.addChild(shell);

      const palette = [
        new pc.Color(0.45, 0.62, 1),
        new pc.Color(1, 0.48, 0.22),
        new pc.Color(0.55, 0.9, 1),
        new pc.Color(0.95, 0.85, 0.35),
        new pc.Color(0.35, 0.55, 1),
        new pc.Color(0.7, 0.78, 1),
      ];

      for (let i = 0; i < 6; i++) {
        const mat = new pc.StandardMaterial();
        mat.diffuse = palette[i];
        mat.emissive = palette[i];
        mat.emissiveIntensity = 0.7;
        mat.metalness = 0.2;
        mat.gloss = 0.9;
        mat.update();

        const node = new pc.Entity(`sat-${i}`);
        node.addComponent('model', {
          type: i % 2 === 0 ? 'sphere' : 'box',
          castShadows: false,
        });
        if (node.model) node.model.material = mat;
        const s = 0.18 + (i % 3) * 0.05;
        node.setLocalScale(s, s, s);
        app.root.addChild(node);

        trails.push({
          e: node,
          phase: (i / 6) * Math.PI * 2,
          radius: 2.35 + (i % 3) * 0.35,
          speed: 0.35 + (i % 4) * 0.08,
          y: Math.sin(i * 1.1) * 0.55,
        });
      }

      for (let i = 0; i < 24; i++) {
        const mat = new pc.StandardMaterial();
        mat.diffuse = new pc.Color(0.7, 0.8, 1);
        mat.emissive = new pc.Color(0.5, 0.65, 1);
        mat.emissiveIntensity = 0.4;
        mat.opacity = 0.55;
        mat.blendType = pc.BLEND_NORMAL;
        mat.update();

        const dust = new pc.Entity(`dust-${i}`);
        dust.addComponent('model', { type: 'sphere', castShadows: false });
        if (dust.model) dust.model.material = mat;
        const s = 0.02 + Math.random() * 0.04;
        dust.setLocalScale(s, s, s);
        app.root.addChild(dust);
        trails.push({
          e: dust,
          phase: Math.random() * Math.PI * 2,
          radius: 2.8 + Math.random() * 2.5,
          speed: 0.08 + Math.random() * 0.12,
          y: (Math.random() - 0.5) * 2.2,
        });
      }

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let t = 0;

      app.on('update', (dt: number) => {
        if (disposed || reduce) return;
        t += dt;
        core.setEulerAngles(t * 12, 45 + t * 18, t * 8);
        const pulse = 2.05 + Math.sin(t * 1.4) * 0.04;
        shell.setLocalScale(pulse, pulse, pulse);

        for (const orb of trails) {
          const a = orb.phase + t * orb.speed;
          orb.e.setPosition(
            Math.cos(a) * orb.radius,
            orb.y + Math.sin(a * 0.7) * 0.15,
            Math.sin(a) * orb.radius * 0.55,
          );
          orb.e.rotate(0, 40 * dt, 20 * dt);
        }

        camera.setPosition(Math.sin(t * 0.15) * 0.25, 0.35 + Math.sin(t * 0.2) * 0.08, 6.2);
        camera.lookAt(0, 0, 0);
      });

      app.start();
      if (!disposed) readyRef.current?.();

      return () => {
        disposed = true;
        window.removeEventListener('resize', onResize);
        try {
          app?.destroy();
        } catch {
          /* ignore */
        }
        app = null;
      };
    } catch {
      failRef.current?.();
      return () => {
        disposed = true;
      };
    }
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />;
}
