'use client';

import { useEffect, useRef, useState } from 'react';
import * as pc from 'playcanvas';

export type BustMode = 'assembled' | 'breakdown';

type Props = {
  mode?: BustMode;
  onReady?: () => void;
  onFail?: () => void;
  className?: string;
  /** Called when part list is available for UI labels */
  onParts?: (parts: { id: string; label: string; color: string }[]) => void;
};

type PartDef = {
  id: string;
  label: string;
  color: string;
  entity: pc.Entity;
  home: pc.Vec3;
  explode: pc.Vec3;
};

/**
 * Hard-surface sci-fi armor bust (helmet, face, cuirass, pauldrons, pack, pedestal).
 * Supports assembled + exploded breakdown positions.
 */
export default function PlayCanvasArmorBust({
  mode = 'assembled',
  onReady,
  onFail,
  className = '',
  onParts,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(mode);
  const blendRef = useRef(mode === 'breakdown' ? 1 : 0);
  const readyRef = useRef(onReady);
  const failRef = useRef(onFail);
  const partsCbRef = useRef(onParts);
  readyRef.current = onReady;
  failRef.current = onFail;
  partsCbRef.current = onParts;
  modeRef.current = mode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let app: pc.Application | null = null;
    let disposed = false;
    const parts: PartDef[] = [];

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
      pcApp.graphicsDevice.maxPixelRatio = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.6);

      const resize = () => {
        if (!canvas.parentElement) return;
        const w = canvas.parentElement.clientWidth || 1;
        const h = canvas.parentElement.clientHeight || 1;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        pcApp.resizeCanvas(w, h);
      };
      window.addEventListener('resize', resize);

      // —— Camera & lights (blue / purple rim like reference) ——
      const camera = new pc.Entity('camera');
      camera.addComponent('camera', {
        clearColor: new pc.Color(0, 0, 0, 0),
        fov: 36,
        nearClip: 0.05,
        farClip: 80,
      });
      camera.setPosition(0.35, 1.35, 5.6);
      camera.lookAt(0, 0.55, 0);
      pcApp.root.addChild(camera);

      const key = new pc.Entity('key');
      key.addComponent('light', {
        type: 'directional',
        color: new pc.Color(0.85, 0.9, 1),
        intensity: 1.15,
        castShadows: false,
      });
      key.setEulerAngles(35, -25, 0);
      pcApp.root.addChild(key);

      const blueRim = new pc.Entity('blueRim');
      blueRim.addComponent('light', {
        type: 'omni',
        color: new pc.Color(0.25, 0.55, 1),
        intensity: 10,
        range: 14,
        castShadows: false,
      });
      blueRim.setPosition(2.2, -0.4, 2.2);
      pcApp.root.addChild(blueRim);

      const purpleRim = new pc.Entity('purpleRim');
      purpleRim.addComponent('light', {
        type: 'omni',
        color: new pc.Color(0.55, 0.25, 1),
        intensity: 7,
        range: 12,
        castShadows: false,
      });
      purpleRim.setPosition(-2.4, 1.2, 1.5);
      pcApp.root.addChild(purpleRim);

      const fill = new pc.Entity('fill');
      fill.addComponent('light', {
        type: 'omni',
        color: new pc.Color(1, 1, 1),
        intensity: 2.5,
        range: 10,
        castShadows: false,
      });
      fill.setPosition(0, 2.5, 3);
      pcApp.root.addChild(fill);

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
        m.metalness = opts.metalness ?? 0.55;
        m.gloss = opts.gloss ?? 0.72;
        if (opts.opacity != null && opts.opacity < 1) {
          m.opacity = opts.opacity;
          m.blendType = pc.BLEND_NORMAL;
        }
        m.update();
        return m;
      };

      const armorDark = mkMat({
        diffuse: new pc.Color(0.12, 0.13, 0.15),
        metalness: 0.65,
        gloss: 0.55,
      });
      const armorMid = mkMat({
        diffuse: new pc.Color(0.22, 0.23, 0.26),
        metalness: 0.5,
        gloss: 0.6,
      });
      const chrome = mkMat({
        diffuse: new pc.Color(0.78, 0.8, 0.85),
        emissive: new pc.Color(0.35, 0.4, 0.5),
        emissiveIntensity: 0.15,
        metalness: 0.95,
        gloss: 0.95,
      });
      const skinMat = mkMat({
        diffuse: new pc.Color(0.42, 0.42, 0.44),
        metalness: 0.05,
        gloss: 0.35,
      });
      const hexGlow = mkMat({
        diffuse: new pc.Color(0.9, 0.92, 1),
        emissive: new pc.Color(0.85, 0.9, 1),
        emissiveIntensity: 1.2,
        metalness: 0.4,
        gloss: 0.9,
      });

      const group = new pc.Entity('bust-root');
      group.setLocalScale(0.92, 0.92, 0.92);
      group.setPosition(0, -0.15, 0);
      pcApp.root.addChild(group);

      const addPart = (
        id: string,
        label: string,
        color: string,
        build: (root: pc.Entity) => void,
        home: [number, number, number],
        explode: [number, number, number],
      ) => {
        const e = new pc.Entity(id);
        build(e);
        e.setLocalPosition(home[0], home[1], home[2]);
        group.addChild(e);
        parts.push({
          id,
          label,
          color,
          entity: e,
          home: new pc.Vec3(home[0], home[1], home[2]),
          explode: new pc.Vec3(explode[0], explode[1], explode[2]),
        });
        return e;
      };

      type Prim = 'box' | 'sphere' | 'cylinder' | 'cone' | 'capsule' | 'plane';
      const mesh = (parent: pc.Entity, type: Prim, mat: pc.StandardMaterial, pos: [number, number, number], scale: [number, number, number], rot?: [number, number, number]) => {
        const e = new pc.Entity();
        e.addComponent('model', { type, castShadows: false });
        if (e.model) e.model.material = mat;
        e.setLocalPosition(pos[0], pos[1], pos[2]);
        e.setLocalScale(scale[0], scale[1], scale[2]);
        if (rot) e.setLocalEulerAngles(rot[0], rot[1], rot[2]);
        parent.addChild(e);
        return e;
      };

      // —— 1. Pedestal ——
      addPart(
        'pedestal',
        'Pedestal base',
        '#6b7280',
        (root) => {
          mesh(root, 'cylinder', armorMid, [0, 0, 0], [1.55, 0.08, 1.55]);
          mesh(root, 'cylinder', armorDark, [0, 0.12, 0], [1.25, 0.1, 1.25]);
          mesh(root, 'cylinder', chrome, [0, 0.22, 0], [0.95, 0.04, 0.95]);
        },
        [0, -1.35, 0],
        [0, -2.35, 0],
      );

      // —— 2. Chest / cuirass ——
      addPart(
        'chest',
        'Chest plates',
        '#1d45f5',
        (root) => {
          // dual hexagonal-ish chest plates
          mesh(root, 'box', armorDark, [-0.28, 0.15, 0.22], [0.55, 0.7, 0.28], [8, 12, 0]);
          mesh(root, 'box', armorDark, [0.28, 0.15, 0.22], [0.55, 0.7, 0.28], [8, -12, 0]);
          mesh(root, 'box', armorMid, [0, -0.15, 0.18], [0.95, 0.35, 0.35], [12, 0, 0]);
          // greeble bolts
          for (const [x, y] of [
            [-0.4, 0.35],
            [0.4, 0.35],
            [-0.15, -0.05],
            [0.15, -0.05],
            [-0.35, 0.05],
            [0.35, 0.05],
          ] as const) {
            mesh(root, 'cylinder', chrome, [x, y, 0.38], [0.05, 0.03, 0.05], [90, 0, 0]);
          }
          // center ridge
          mesh(root, 'box', chrome, [0, 0.2, 0.36], [0.06, 0.55, 0.04]);
        },
        [0, -0.15, 0],
        [0, -0.55, 1.6],
      );

      // —— 3. Neck collar ——
      addPart(
        'collar',
        'Neck seal',
        '#8fa5ff',
        (root) => {
          mesh(root, 'cylinder', armorMid, [0, 0, 0], [0.55, 0.18, 0.55]);
          mesh(root, 'cylinder', armorDark, [0, 0.14, 0], [0.48, 0.1, 0.48]);
          mesh(root, 'cylinder', chrome, [0, 0.05, 0], [0.58, 0.03, 0.58]);
          // ribbed look
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            mesh(root, 'box', armorDark, [Math.cos(a) * 0.28, 0.02, Math.sin(a) * 0.28], [0.06, 0.2, 0.08]);
          }
        },
        [0, 0.55, 0.05],
        [0, 0.85, 1.35],
      );

      // —— 4 & 5. Pauldrons ——
      const buildPauldron = (root: pc.Entity, side: 1 | -1) => {
        mesh(root, 'sphere', armorDark, [0, 0.1, 0], [0.55, 0.42, 0.5]);
        mesh(root, 'box', armorMid, [side * 0.08, 0.05, 0.05], [0.35, 0.35, 0.45], [10, side * -20, side * 8]);
        mesh(root, 'box', chrome, [side * 0.22, 0.12, 0], [0.06, 0.28, 0.4], [0, 0, side * 12]);
        mesh(root, 'cylinder', chrome, [side * 0.05, 0.28, 0.15], [0.06, 0.04, 0.06], [90, 0, 0]);
        mesh(root, 'cylinder', chrome, [side * 0.05, 0.28, -0.1], [0.06, 0.04, 0.06], [90, 0, 0]);
      };

      addPart('pauldron-l', 'Left pauldron', '#ff6a2b', (root) => buildPauldron(root, -1), [-0.85, 0.45, 0], [-1.85, 0.75, 0.4]);
      addPart('pauldron-r', 'Right pauldron', '#ff6a2b', (root) => buildPauldron(root, 1), [0.85, 0.45, 0], [1.85, 0.75, 0.4]);

      // —— 6. Backpack / power unit ——
      addPart(
        'pack',
        'Power pack',
        '#3d6bff',
        (root) => {
          mesh(root, 'box', armorDark, [0, 0.15, 0], [0.7, 0.85, 0.35]);
          mesh(root, 'box', armorMid, [0, 0.15, -0.12], [0.55, 0.65, 0.2]);
          mesh(root, 'box', chrome, [0, 0.45, 0.05], [0.5, 0.08, 0.28]);
          mesh(root, 'cylinder', chrome, [-0.2, -0.15, 0.05], [0.08, 0.12, 0.08]);
          mesh(root, 'cylinder', chrome, [0.2, -0.15, 0.05], [0.08, 0.12, 0.08]);
          mesh(root, 'box', hexGlow, [0, 0.2, 0.2], [0.2, 0.15, 0.04]);
        },
        [0, 0.35, -0.55],
        [0, 0.2, -1.9],
      );

      // —— 7. Helmet ——
      addPart(
        'helmet',
        'Helmet shell',
        '#c9d2f5',
        (root) => {
          // crown dome layers
          mesh(root, 'sphere', armorDark, [0, 0.25, -0.05], [0.72, 0.55, 0.7]);
          mesh(root, 'box', armorMid, [0, 0.45, -0.05], [0.55, 0.18, 0.6], [-8, 0, 0]);
          // center ridge
          mesh(root, 'box', chrome, [0, 0.52, 0], [0.08, 0.12, 0.55], [-5, 0, 0]);
          // cheek / frame
          mesh(root, 'box', armorDark, [-0.32, 0.05, 0.2], [0.22, 0.35, 0.28], [5, 15, -8]);
          mesh(root, 'box', armorDark, [0.32, 0.05, 0.2], [0.22, 0.35, 0.28], [5, -15, 8]);
          // side ear panels
          mesh(root, 'box', armorMid, [-0.48, 0.15, 0], [0.18, 0.28, 0.32], [0, 0, -12]);
          mesh(root, 'box', armorMid, [0.48, 0.15, 0], [0.18, 0.28, 0.32], [0, 0, 12]);
          mesh(root, 'cylinder', chrome, [-0.52, 0.15, 0.05], [0.06, 0.08, 0.06], [0, 0, 90]);
          mesh(root, 'cylinder', chrome, [0.52, 0.15, 0.05], [0.06, 0.08, 0.06], [0, 0, 90]);
          // forehead hex badge
          mesh(root, 'cylinder', hexGlow, [0, 0.32, 0.38], [0.12, 0.04, 0.12], [90, 0, 0]);
          mesh(root, 'box', chrome, [0, 0.32, 0.36], [0.1, 0.1, 0.03], [0, 0, 45]);
        },
        [0, 1.05, 0.05],
        [0, 2.35, 0.2],
      );

      // —— 8. Chin guard ——
      addPart(
        'chin',
        'Chin guard',
        '#94a3b8',
        (root) => {
          mesh(root, 'box', armorDark, [0, 0, 0.12], [0.42, 0.22, 0.28], [18, 0, 0]);
          mesh(root, 'box', chrome, [0, -0.02, 0.22], [0.35, 0.06, 0.08], [10, 0, 0]);
        },
        [0, 0.78, 0.28],
        [0, 0.55, 1.55],
      );

      // —— 9. Face ——
      addPart(
        'face',
        'Face / head',
        '#a1a1aa',
        (root) => {
          mesh(root, 'sphere', skinMat, [0, 0.08, 0.08], [0.42, 0.5, 0.4]);
          // brow
          mesh(root, 'box', skinMat, [0, 0.22, 0.22], [0.32, 0.06, 0.1], [10, 0, 0]);
          // nose
          mesh(root, 'box', skinMat, [0, 0.08, 0.28], [0.08, 0.14, 0.1], [8, 0, 0]);
          // jaw
          mesh(root, 'box', skinMat, [0, -0.08, 0.18], [0.28, 0.14, 0.18], [5, 0, 0]);
        },
        [0, 0.95, 0.18],
        [1.5, 1.55, 1.1],
      );

      partsCbRef.current?.(
        parts.map((p) => ({
          id: p.id,
          label: p.label,
          color: p.color,
        })),
      );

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
        pcApp.timeScale = document.hidden ? 0 : 1;
      };
      document.addEventListener('visibilitychange', onVis);

      const tmp = new pc.Vec3();

      pcApp.on('update', (dt: number) => {
        if (disposed) return;
        t += dt;

        const target = modeRef.current === 'breakdown' ? 1 : 0;
        const speed = reduce ? 1 : 3.2;
        blendRef.current += (target - blendRef.current) * Math.min(1, dt * speed);
        const b = blendRef.current;

        for (const p of parts) {
          tmp.lerp(p.home, p.explode, b);
          // slight stagger in breakdown
          if (b > 0.01) {
            const stagger = Math.sin(t * 1.2 + p.home.x) * 0.02 * b;
            p.entity.setLocalPosition(tmp.x, tmp.y + stagger, tmp.z);
          } else {
            p.entity.setLocalPosition(tmp.x, tmp.y, tmp.z);
          }
        }

        // slow idle turn when assembled
        const yaw = reduce ? -18 : -18 + Math.sin(t * 0.35) * 8 + mx * 18;
        const pitch = reduce ? 0 : my * -6;
        group.setLocalEulerAngles(pitch, yaw + (1 - b) * t * 8, 0);

        camera.setPosition(0.35 + mx * 0.35, 1.35 + my * -0.2, 5.6 + b * 0.8);
        camera.lookAt(0, 0.55 + b * 0.15, 0);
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
          pcApp.destroy();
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

  // Keep mode ref in sync for the animation loop
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  return <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}

/** Static list used by UI before the scene reports parts */
export const ARMOR_BUST_PARTS = [
  { id: 'helmet', label: 'Helmet shell', color: '#c9d2f5' },
  { id: 'face', label: 'Face / head', color: '#a1a1aa' },
  { id: 'chin', label: 'Chin guard', color: '#94a3b8' },
  { id: 'collar', label: 'Neck seal', color: '#8fa5ff' },
  { id: 'chest', label: 'Chest plates', color: '#1d45f5' },
  { id: 'pauldron-l', label: 'Left pauldron', color: '#ff6a2b' },
  { id: 'pauldron-r', label: 'Right pauldron', color: '#ff6a2b' },
  { id: 'pack', label: 'Power pack', color: '#3d6bff' },
  { id: 'pedestal', label: 'Pedestal base', color: '#6b7280' },
] as const;
