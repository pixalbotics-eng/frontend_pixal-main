'use client';

import { useEffect, useRef } from 'react';
import * as pc from 'playcanvas';

export type PlayCanvasStageVariant = 'orbit' | 'ring' | 'core';

type Props = {
  variant?: PlayCanvasStageVariant;
  onReady?: () => void;
  onFail?: () => void;
  className?: string;
};

type SpinNode = {
  e: pc.Entity;
  kind: 'crystal' | 'ring' | 'shard' | 'beam' | 'spark';
  phase: number;
  speed: number;
  radius: number;
  y: number;
  tilt: number;
  baseScale?: pc.Vec3;
};

/**
 * Crystalline tower + counter-spinning rings + rising sparks.
 * Replaces the old orbiting-orb PlayCanvas look.
 */
export default function PlayCanvasStage({ variant = 'orbit', onReady, onFail, className = '' }: Props) {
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
    const nodes: SpinNode[] = [];

    try {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const coarse = window.matchMedia('(pointer: coarse)').matches;

      const pcApp = new pc.Application(canvas, {
        mouse: new pc.Mouse(canvas),
        touch: new pc.TouchDevice(canvas),
      });
      app = pcApp;

      pcApp.setCanvasFillMode(pc.FILLMODE_NONE);
      pcApp.setCanvasResolution(pc.RESOLUTION_AUTO);
      pcApp.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.55);

      const resize = () => {
        if (!canvas.parentElement) return;
        const w = canvas.parentElement.clientWidth || 1;
        const h = canvas.parentElement.clientHeight || 1;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        pcApp.resizeCanvas(w, h);
      };
      window.addEventListener('resize', resize);

      const camera = new pc.Entity('camera');
      camera.addComponent('camera', {
        clearColor: new pc.Color(0, 0, 0, 0),
        fov: 40,
        nearClip: 0.1,
        farClip: 60,
      });
      const camZ = variant === 'core' ? 6.4 : 7.1;
      camera.setPosition(0, 1.1, camZ);
      camera.lookAt(0, 0.35, 0);
      pcApp.root.addChild(camera);

      const key = new pc.Entity('key');
      key.addComponent('light', {
        type: 'directional',
        color: new pc.Color(0.72, 0.82, 1),
        intensity: 1.2,
        castShadows: false,
      });
      key.setEulerAngles(48, -35, 0);
      pcApp.root.addChild(key);

      const brandFill = new pc.Entity('brandFill');
      brandFill.addComponent('light', {
        type: 'omni',
        color: new pc.Color(0.11, 0.27, 0.96),
        intensity: 9,
        range: 14,
        castShadows: false,
      });
      brandFill.setPosition(-2.2, 2.4, 2.5);
      pcApp.root.addChild(brandFill);

      const warm = new pc.Entity('warm');
      warm.addComponent('light', {
        type: 'omni',
        color: new pc.Color(1, 0.42, 0.16),
        intensity: 4,
        range: 10,
        castShadows: false,
      });
      warm.setPosition(2.8, -0.4, 1.8);
      pcApp.root.addChild(warm);

      const mkMat = (opts: {
        diffuse: pc.Color;
        emissive?: pc.Color;
        emissiveIntensity?: number;
        metalness?: number;
        gloss?: number;
        opacity?: number;
      }) => {
        const m = new pc.StandardMaterial();
        m.diffuse = opts.diffuse;
        if (opts.emissive) m.emissive = opts.emissive;
        m.emissiveIntensity = opts.emissiveIntensity ?? 0;
        m.metalness = opts.metalness ?? 0.35;
        m.gloss = opts.gloss ?? 0.88;
        if (opts.opacity != null && opts.opacity < 1) {
          m.opacity = opts.opacity;
          m.blendType = pc.BLEND_NORMAL;
        }
        m.update();
        return m;
      };

      // Pedestal
      const pedestal = new pc.Entity('pedestal');
      pedestal.addComponent('model', { type: 'cylinder', castShadows: false });
      if (pedestal.model) {
        pedestal.model.material = mkMat({
          diffuse: new pc.Color(0.08, 0.12, 0.28),
          emissive: new pc.Color(0.15, 0.3, 0.9),
          emissiveIntensity: 0.25,
          metalness: 0.7,
          gloss: 0.95,
          opacity: 0.92,
        });
      }
      pedestal.setLocalScale(2.4, 0.08, 2.4);
      pedestal.setPosition(0, -1.15, 0);
      pcApp.root.addChild(pedestal);

      // Crystal tower — stacked diamonds
      const crystalCount = variant === 'core' ? 6 : 5;
      const crystalMats = [
        mkMat({
          diffuse: new pc.Color(0.12, 0.28, 0.98),
          emissive: new pc.Color(0.2, 0.4, 1),
          emissiveIntensity: 0.7,
          metalness: 0.45,
          gloss: 0.92,
        }),
        mkMat({
          diffuse: new pc.Color(0.85, 0.9, 1),
          emissive: new pc.Color(0.45, 0.6, 1),
          emissiveIntensity: 0.2,
          metalness: 0.15,
          gloss: 0.95,
          opacity: 0.55,
        }),
        mkMat({
          diffuse: new pc.Color(1, 0.48, 0.2),
          emissive: new pc.Color(1, 0.4, 0.15),
          emissiveIntensity: 0.55,
          metalness: 0.3,
          gloss: 0.9,
        }),
      ];

      for (let i = 0; i < crystalCount; i++) {
        const e = new pc.Entity(`crystal-${i}`);
        e.addComponent('model', { type: 'box', castShadows: false });
        if (e.model) e.model.material = crystalMats[i % crystalMats.length];
        const s = 0.95 - i * 0.1;
        e.setLocalScale(s, s * 0.72, s);
        const y = -0.55 + i * 0.42;
        e.setPosition(0, y, 0);
        pcApp.root.addChild(e);
        nodes.push({
          e,
          kind: 'crystal',
          phase: i * 0.4,
          speed: 12 + i * 2,
          radius: 0,
          y,
          tilt: i % 2 === 0 ? 8 : -6,
        });
      }

      // Apex cone
      const apex = new pc.Entity('apex');
      apex.addComponent('model', { type: 'cone', castShadows: false });
      if (apex.model) {
        apex.model.material = mkMat({
          diffuse: new pc.Color(0.95, 0.85, 0.35),
          emissive: new pc.Color(1, 0.75, 0.2),
          emissiveIntensity: 0.85,
          metalness: 0.4,
          gloss: 0.95,
        });
      }
      apex.setLocalScale(0.35, 0.55, 0.35);
      const apexY = variant === 'core' ? 1.85 : 1.55;
      apex.setPosition(0, apexY, 0);
      pcApp.root.addChild(apex);
      nodes.push({ e: apex, kind: 'crystal', phase: 0, speed: 28, radius: 0, y: apexY, tilt: 0 });

      // Counter-spinning rings
      const ringMat = mkMat({
        diffuse: new pc.Color(0.35, 0.55, 1),
        emissive: new pc.Color(0.3, 0.5, 1),
        emissiveIntensity: 0.55,
        metalness: 0.6,
        gloss: 0.9,
        opacity: 0.75,
      });
      const ringAccentMat = mkMat({
        diffuse: new pc.Color(1, 0.5, 0.25),
        emissive: new pc.Color(1, 0.42, 0.16),
        emissiveIntensity: 0.6,
        metalness: 0.5,
        gloss: 0.9,
        opacity: 0.7,
      });

      const ringDefs =
        variant === 'ring'
          ? [
              { y: -0.2, scale: 3.2, speed: -22 },
              { y: 0.55, scale: 2.6, speed: 28 },
              { y: 1.15, scale: 2.0, speed: -34 },
            ]
          : [
              { y: -0.15, scale: 2.9, speed: -18 },
              { y: 0.7, scale: 2.2, speed: 24 },
            ];

      ringDefs.forEach((r, i) => {
        const e = new pc.Entity(`ring-${i}`);
        e.addComponent('model', { type: 'cylinder', castShadows: false });
        if (e.model) e.model.material = i % 2 === 0 ? ringMat : ringAccentMat;
        e.setLocalScale(r.scale, 0.035, r.scale);
        e.setPosition(0, r.y, 0);
        pcApp.root.addChild(e);
        nodes.push({
          e,
          kind: 'ring',
          phase: i * 1.2,
          speed: r.speed,
          radius: 0,
          y: r.y,
          tilt: variant === 'ring' ? 12 + i * 4 : 6,
          baseScale: e.getLocalScale().clone(),
        });
      });

      // Floating shards
      const shardCount = coarse ? 5 : variant === 'orbit' ? 8 : 6;
      const shardPalette = [
        new pc.Color(0.45, 0.65, 1),
        new pc.Color(1, 0.5, 0.25),
        new pc.Color(0.6, 0.9, 1),
        new pc.Color(0.95, 0.85, 0.4),
      ];
      for (let i = 0; i < shardCount; i++) {
        const mat = mkMat({
          diffuse: shardPalette[i % shardPalette.length],
          emissive: shardPalette[i % shardPalette.length],
          emissiveIntensity: 0.65,
          metalness: 0.25,
          gloss: 0.9,
        });
        const e = new pc.Entity(`shard-${i}`);
        const shape = i % 3 === 0 ? 'cone' : i % 3 === 1 ? 'box' : 'capsule';
        e.addComponent('model', { type: shape, castShadows: false });
        if (e.model) e.model.material = mat;
        const s = 0.12 + (i % 3) * 0.04;
        e.setLocalScale(s, s * (shape === 'cone' ? 1.6 : 1.1), s);
        pcApp.root.addChild(e);
        nodes.push({
          e,
          kind: 'shard',
          phase: (i / shardCount) * Math.PI * 2,
          speed: 0.28 + (i % 4) * 0.06,
          radius: 1.85 + (i % 3) * 0.35,
          y: -0.4 + (i % 5) * 0.35,
          tilt: 15,
        });
      }

      // Soft beams
      if (variant !== 'core') {
        const beamMat = mkMat({
          diffuse: new pc.Color(0.4, 0.55, 1),
          emissive: new pc.Color(0.25, 0.45, 1),
          emissiveIntensity: 0.4,
          opacity: 0.22,
        });
        for (let i = 0; i < 3; i++) {
          const e = new pc.Entity(`beam-${i}`);
          e.addComponent('model', { type: 'cylinder', castShadows: false });
          if (e.model) e.model.material = beamMat;
          e.setLocalScale(0.04, 2.4, 0.04);
          pcApp.root.addChild(e);
          nodes.push({
            e,
            kind: 'beam',
            phase: (i / 3) * Math.PI * 2,
            speed: 0.15,
            radius: 1.35,
            y: 0.2,
            tilt: 0,
          });
        }
      }

      // Rising sparks
      const sparkCount = coarse ? 12 : 22;
      const sparkMat = mkMat({
        diffuse: new pc.Color(0.75, 0.85, 1),
        emissive: new pc.Color(0.55, 0.7, 1),
        emissiveIntensity: 0.7,
        opacity: 0.65,
      });
      for (let i = 0; i < sparkCount; i++) {
        const e = new pc.Entity(`spark-${i}`);
        e.addComponent('model', { type: 'sphere', castShadows: false });
        if (e.model) e.model.material = sparkMat;
        const s = 0.018 + Math.random() * 0.028;
        e.setLocalScale(s, s, s);
        pcApp.root.addChild(e);
        nodes.push({
          e,
          kind: 'spark',
          phase: Math.random() * Math.PI * 2,
          speed: 0.35 + Math.random() * 0.45,
          radius: 0.6 + Math.random() * 1.8,
          y: Math.random() * 2.5 - 0.8,
          tilt: 0,
        });
      }

      let t = 0;
      let mx = 0;
      let my = 0;

      const onPointer = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const r = canvas.getBoundingClientRect();
        mx = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
        my = ((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1;
      };
      window.addEventListener('pointermove', onPointer, { passive: true });

      const onVis = () => {
        if (!app) return;
        pcApp.timeScale = document.hidden ? 0 : 1;
      };
      document.addEventListener('visibilitychange', onVis);

      pcApp.on('update', (dt: number) => {
        if (disposed || reduce) return;
        t += dt;

        for (const n of nodes) {
          if (n.kind === 'crystal') {
            n.e.setEulerAngles(n.tilt, t * n.speed + n.phase * 40, n.tilt * 0.35);
            n.e.setPosition(0, n.y + Math.sin(t * 1.2 + n.phase) * 0.03, 0);
          } else if (n.kind === 'ring' && n.baseScale) {
            n.e.setEulerAngles(n.tilt, t * n.speed, 0);
            const pulse = 1 + Math.sin(t * 1.8 + n.phase) * 0.02;
            n.e.setLocalScale(n.baseScale.x * pulse, n.baseScale.y, n.baseScale.z * pulse);
          } else if (n.kind === 'shard') {
            const a = n.phase + t * n.speed;
            n.e.setPosition(
              Math.cos(a) * n.radius,
              n.y + Math.sin(t * 1.1 + n.phase) * 0.18,
              Math.sin(a) * n.radius * 0.62,
            );
            n.e.setEulerAngles(t * 40 + n.phase * 30, t * 55, 20);
          } else if (n.kind === 'beam') {
            const a = n.phase + t * n.speed;
            n.e.setPosition(Math.cos(a) * n.radius, n.y, Math.sin(a) * n.radius * 0.7);
          } else if (n.kind === 'spark') {
            const rise = ((t * n.speed * 0.25 + n.phase) % 1) * 3.2 - 0.9;
            const a = n.phase + t * 0.2;
            n.e.setPosition(Math.cos(a) * n.radius * 0.55, rise, Math.sin(a) * n.radius * 0.4);
          }
        }

        camera.setPosition(
          Math.sin(t * 0.1) * 0.15 + mx * 0.45,
          1.1 + Math.sin(t * 0.14) * 0.05 + my * -0.25,
          camZ,
        );
        camera.lookAt(mx * 0.12, 0.35, 0);
      });

      resize();
      pcApp.start();
      if (!disposed) readyRef.current?.();

      return () => {
        disposed = true;
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointer);
        document.removeEventListener('visibilitychange', onVis);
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
  }, [variant]);

  return <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}
