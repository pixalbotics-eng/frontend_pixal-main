'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Fixed site-wide 3D atmosphere: perspective grid floor + drifting brand orbs.
 * Lightweight, pauses off-tab / reduced-motion, theme-aware fog.
 */
export default function SiteBackdrop() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !supportsWebGL()) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    camera.position.set(0, 4.2, 9.5);
    camera.lookAt(0, 0.6, 0);

    const fogColor = new THREE.Color(isDark() ? 0x070a12 : 0xe8ecf4);
    scene.fog = new THREE.Fog(fogColor, 8, 28);

    const hemi = new THREE.HemisphereLight(0xb8c7ff, 0xe8ecf4, isDark() ? 0.55 : 0.85);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, isDark() ? 0.7 : 0.9);
    key.position.set(4, 8, 3);
    scene.add(key);
    const rim = new THREE.PointLight(0x1d45f5, isDark() ? 2.2 : 1.4, 30);
    rim.position.set(-4, 3, 2);
    scene.add(rim);

    // Perspective floor grid
    const grid = new THREE.GridHelper(40, 40, 0x1d45f5, isDark() ? 0x1a2448 : 0xb8c4e0);
    grid.position.y = -0.02;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = isDark() ? 0.35 : 0.28;
      m.depthWrite = false;
    });
    scene.add(grid);

    // Soft plane under grid
    const floorMat = new THREE.MeshBasicMaterial({
      color: isDark() ? 0x0a1028 : 0xdfe6f4,
      transparent: true,
      opacity: isDark() ? 0.45 : 0.55,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.05;
    scene.add(floor);

    // Floating brand orbs
    const orbs: { mesh: THREE.Mesh; phase: number; radius: number; speed: number; y: number }[] = [];
    const palette = [0x1d45f5, 0x8fa5ff, 0xff6a2b, 0x4a6bff, 0x7fd8ff];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: palette[i % palette.length],
        emissive: palette[i % palette.length],
        emissiveIntensity: 0.45,
        metalness: 0.35,
        roughness: 0.35,
        transparent: true,
        opacity: 0.85,
      });
      const geo = i % 2 === 0 ? new THREE.SphereGeometry(0.18 + (i % 3) * 0.05, 24, 24) : new THREE.BoxGeometry(0.28, 0.28, 0.28);
      const mesh = new THREE.Mesh(geo, mat);
      scene.add(mesh);
      orbs.push({
        mesh,
        phase: (i / 8) * Math.PI * 2,
        radius: 2.2 + (i % 4) * 0.55,
        speed: 0.12 + (i % 3) * 0.05,
        y: 0.8 + (i % 4) * 0.35,
      });
    }

    // Dust particles
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = Math.random() * 6 + 0.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        color: isDark() ? 0x8fa5ff : 0x1d45f5,
        size: 0.045,
        transparent: true,
        opacity: isDark() ? 0.55 : 0.35,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    );
    scene.add(dust);

    let raf = 0;
    let running = false;
    let t = 0;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;

    const applyTheme = () => {
      const dark = isDark();
      fogColor.set(dark ? 0x070a12 : 0xe8ecf4);
      (scene.fog as THREE.Fog).color.copy(fogColor);
      hemi.intensity = dark ? 0.55 : 0.85;
      floorMat.color.set(dark ? 0x0a1028 : 0xdfe6f4);
      floorMat.opacity = dark ? 0.45 : 0.55;
      (dust.material as THREE.PointsMaterial).color.set(dark ? 0x8fa5ff : 0x1d45f5);
      (dust.material as THREE.PointsMaterial).opacity = dark ? 0.55 : 0.35;
      gridMats.forEach((m) => {
        m.opacity = dark ? 0.35 : 0.28;
      });
    };

    const resize = () => {
      const w = wrap.clientWidth || window.innerWidth;
      const h = wrap.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const renderFrame = () => {
      tx += (mx - tx) * 0.04;
      ty += (my - ty) * 0.04;
      camera.position.x = tx * 0.55;
      camera.position.y = 4.2 + ty * 0.25;
      camera.lookAt(tx * 0.15, 0.6, 0);

      for (const o of orbs) {
        const a = o.phase + t * o.speed;
        o.mesh.position.set(Math.cos(a) * o.radius, o.y + Math.sin(a * 1.3) * 0.2, Math.sin(a) * o.radius * 0.7 - 1.5);
        o.mesh.rotation.x += 0.008;
        o.mesh.rotation.y += 0.012;
      }
      dust.rotation.y = t * 0.02;
      grid.position.z = ((t * 0.35) % 1) * 1;
      renderer.render(scene, camera);
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!running) return;
      t += 0.016;
      if (!reduce) renderFrame();
    };

    const start = () => {
      if (running) return;
      running = true;
    };
    const stop = () => {
      running = false;
    };

    const onPointer = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };

    const themeObs = new MutationObserver(() => {
      applyTheme();
      renderFrame();
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVis);

    applyTheme();
    resize();
    renderFrame();
    if (!reduce) {
      start();
      loop();
    }

    return () => {
      stop();
      cancelAnimationFrame(raf);
      themeObs.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVis);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose?.();
          const mat = obj.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat?.dispose?.();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* CSS fallback atmosphere if WebGL fails / before mount */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(29,69,245,0.18),transparent_55%),radial-gradient(ellipse_60%_40%_at_90%_80%,rgba(255,106,43,0.08),transparent_50%),linear-gradient(180deg,var(--paper),color-mix(in_srgb,var(--paper)_70%,#c5d0ea))]" />
      <div
        className="absolute inset-0 opacity-[0.3]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(29,69,245,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(29,69,245,0.08) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          transform: 'perspective(600px) rotateX(58deg) scale(1.6) translateY(-12%)',
          transformOrigin: 'center top',
          maskImage: 'linear-gradient(to bottom, transparent, black 20%, black 70%, transparent)',
        }}
      />
    </div>
  );
}
