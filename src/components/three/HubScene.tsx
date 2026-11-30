'use client';

/**
 * Hero 3D scene: the Pixalbotics mark, extruded in brand blue, sits on an
 * isometric "core" block wired to one module per service by thin traces with
 * travelling light pulses. Follows the site theme (light clay / dark graphite).
 *
 * Plain three.js (no R3F) so the bundle stays small and lifecycle is explicit.
 * - Renders only while on screen and the tab is visible.
 * - Scroll-linked: the rig orbits and the camera rises as the hero scrolls away.
 * - prefers-reduced-motion: still frames only, no loop.
 * - No WebGL: calls onFail so the parent shows the static fallback.
 */

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type HubNode = { id: string; label: string; href: string };

type Props = {
  nodes: HubNode[];
  onReady?: () => void;
  onFail?: () => void;
  /** 'stage': white clay on the brand-blue hero stage, yellow accents */
  variant?: 'default' | 'stage';
};

const BRAND = new THREE.Color('#1d45f5');
const BRAND_LIGHT = new THREE.Color('#8fa5ff');
const ACCENT = new THREE.Color('#7fd8ff');

const PALETTE = {
  light: { fog: 0xf3f1ec, clay: 0xfbfbfa, shade: 0xe9ebf0, trace: 0xcfd3dc, shadow: 0.13, hemi: 1.4, env: 0.55, key: 2.2, glow: 5 },
  stageLight: { fog: 0x060b2e, clay: 0xf4f6fb, shade: 0xc9d2f5, trace: 0x2a45c8, shadow: 0.6, hemi: 0.9, env: 0.55, key: 2.2, glow: 14 },
  stageDark: { fog: 0x060b2e, clay: 0xf4f6fb, shade: 0xc9d2f5, trace: 0x2a45c8, shadow: 0.6, hemi: 0.9, env: 0.55, key: 2.2, glow: 14 },
  dark: { fog: 0x0c0d10, clay: 0x1d2028, shade: 0x2a2f3a, trace: 0x313847, shadow: 0.55, hemi: 0.45, env: 0.3, key: 1.6, glow: 16 },
} as const;
type ThemeName = keyof typeof PALETTE;

const currentTheme = (): 'light' | 'dark' =>
  document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Orthogonal PCB-style path from the core edge to a module. */
function tracePath(target: THREE.Vector3, y: number): THREE.Vector3[] {
  const { x, z } = target;
  if (Math.abs(x) >= Math.abs(z)) {
    const sx = Math.sign(x) || 1;
    return [
      new THREE.Vector3(sx * 2.0, y, z * 0.3),
      new THREE.Vector3(x * 0.55, y, z * 0.3),
      new THREE.Vector3(x * 0.55, y, z),
      new THREE.Vector3(x - sx * 0.75, y, z),
    ];
  }
  const sz = Math.sign(z) || 1;
  return [
    new THREE.Vector3(x * 0.3, y, sz * 2.0),
    new THREE.Vector3(x * 0.3, y, z * 0.55),
    new THREE.Vector3(x, y, z * 0.55),
    new THREE.Vector3(x, y, z - sz * 0.75),
  ];
}

function pointOnPolyline(pts: THREE.Vector3[], t: number, out: THREE.Vector3) {
  let total = 0;
  const lens = pts.slice(1).map((p, i) => {
    const l = pts[i].distanceTo(p);
    total += l;
    return l;
  });
  let d = t * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i]) return out.lerpVectors(pts[i], pts[i + 1], d / lens[i]);
    d -= lens[i];
  }
  return out.copy(pts[pts.length - 1]);
}

export default function HubScene({ nodes, onReady, onFail, variant = 'default' }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (!supportsWebGL()) {
      onFail?.();
      return;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      onFail?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.display = 'block';
    wrap.appendChild(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(o: T) => {
      disposables.push(o);
      return o;
    };

    const scene = new THREE.Scene();
    const fog = new THREE.Fog(0xffffff, 22, 38);
    scene.fog = fog;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    track(envTex);
    track(pmrem);

    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
    const camBase = new THREE.Vector3(15, 13.2, 17.4);
    camera.position.copy(camBase);
    camera.lookAt(0, 0.5, 0);

    /* lights */
    const hemi = new THREE.HemisphereLight(0xffffff, 0xe7e3da, 1.4);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-5, 14, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
    key.shadow.radius = 8;
    key.shadow.bias = -0.0005;
    scene.add(key);
    const coreGlow = new THREE.PointLight(BRAND, 6, 6, 2);
    coreGlow.position.set(0, 1.4, 0);
    scene.add(coreGlow);

    const world = new THREE.Group();
    scene.add(world);

    /* shadow catcher + grid (one per theme, toggled) */
    const shadowMat = track(new THREE.ShadowMaterial({ opacity: 0.13 }));
    const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(60, 60)), shadowMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    world.add(floor);
    const gridLight = new THREE.GridHelper(36, 36, 0xd9d5cc, 0xe4e0d8);
    const gridDark = new THREE.GridHelper(36, 36, 0x262a33, 0x181b21);
    const gridStage = new THREE.GridHelper(36, 36, 0x1d2f8f, 0x121f66);
    const stage = variant === 'stage';
    [gridLight, gridDark, gridStage].forEach((g) => {
      g.position.y = 0.002;
      world.add(g);
      track(g.geometry);
      track(g.material as THREE.Material);
    });

    /* materials */
    const clay = track(new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.3 }));
    const clayShade = track(new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.4 }));
    const brandGloss = track(new THREE.MeshPhysicalMaterial({ color: BRAND, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 }));
    const ledBlue = track(new THREE.MeshBasicMaterial({ color: BRAND, fog: false }));
    const ledAccent = track(new THREE.MeshBasicMaterial({ color: ACCENT, fog: false }));
    const traceMat = track(new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: BRAND, emissiveIntensity: 0 }));


    const applyTheme = (name: 'light' | 'dark') => {
      const p = PALETTE[(stage ? (name === 'dark' ? 'stageDark' : 'stageLight') : name) as ThemeName];
      fog.color.setHex(p.fog);
      clay.color.setHex(p.clay);
      clayShade.color.setHex(p.shade);
      traceMat.color.setHex(p.trace);
      traceMat.emissiveIntensity = stage ? 0.55 : name === 'dark' ? 0.18 : 0;
      shadowMat.opacity = p.shadow;
      hemi.intensity = p.hemi;
      hemi.groundColor.setHex(stage ? 0x1a2a80 : name === 'dark' ? 0x0c0d10 : 0xe7e3da);
      key.intensity = p.key;
      scene.environmentIntensity = p.env;
      gridLight.visible = !stage && name === 'light';
      gridDark.visible = !stage && name === 'dark';
      gridStage.visible = stage;
      glowBase = p.glow;
    };
    let glowBase: number = PALETTE.light.glow;

    /* core block */
    const core = new THREE.Group();
    world.add(core);
    const base = new THREE.Mesh(track(new RoundedBoxGeometry(3.6, 0.55, 3.6, 5, 0.16)), clay);
    base.position.y = 0.275;
    base.castShadow = base.receiveShadow = true;
    core.add(base);
    const band = new THREE.Mesh(track(new RoundedBoxGeometry(3.3, 0.1, 3.3, 3, 0.05)), brandGloss);
    band.position.y = 0.6;
    core.add(band);
    const top = new THREE.Mesh(track(new RoundedBoxGeometry(3.15, 0.32, 3.15, 5, 0.12)), clay);
    top.position.y = 0.8;
    top.castShadow = top.receiveShadow = true;
    core.add(top);
    const pinGeo = track(new RoundedBoxGeometry(0.14, 0.1, 0.36, 2, 0.03));
    for (let side = 0; side < 4; side++) {
      for (let i = -3; i <= 3; i++) {
        const pin = new THREE.Mesh(pinGeo, clayShade);
        const along = i * 0.42;
        const out = 1.96;
        if (side === 0) pin.position.set(along, 0.08, out);
        if (side === 1) pin.position.set(along, 0.08, -out);
        if (side === 2) { pin.position.set(out, 0.08, along); pin.rotation.y = Math.PI / 2; }
        if (side === 3) { pin.position.set(-out, 0.08, along); pin.rotation.y = Math.PI / 2; }
        pin.castShadow = true;
        core.add(pin);
      }
    }

    /* logo: the Pixalbotics mark as real extruded geometry, standing on the core */
    const logo = new THREE.Group();
    logo.position.y = 0.97;
    core.add(logo);
    const markTilt = new THREE.Group(); // faces the camera, sways a little
    logo.add(markTilt);
    {
      const SHEAR = 0.58;
      const S = 0.18;
      const box = (x0: number, y0: number, x1: number, y1: number, hole = false) => {
        const p = hole ? new THREE.Path() : new THREE.Shape();
        if (hole) { p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); }
        else { p.moveTo(x0, y0); p.lineTo(x1, y0); p.lineTo(x1, y1); p.lineTo(x0, y1); }
        p.closePath();
        return p;
      };
      // two interlocked rings joined by the diagonal band (union outline + 2 holes)
      const ring = new THREE.Shape();
      ring.moveTo(0, 3); ring.lineTo(4, 3); ring.lineTo(4, -2); ring.lineTo(8, -2);
      ring.lineTo(8, 4); ring.lineTo(4, 4); ring.lineTo(4, 9); ring.lineTo(0, 9); ring.closePath();
      ring.holes.push(box(1.1, 4.1, 2.9, 7.9, true), box(5.1, -0.9, 6.9, 2.9, true));
      const ext = { depth: 1.15, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.1, bevelSegments: 4, curveSegments: 2 };
      const shear = new THREE.Matrix4().set(1, 0, 0, 0, SHEAR, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
      // bottom of the sheared mark (bottom bar's low corner) sits on the core
      const minY = -3.6 + SHEAR * 2.85;
      const cols = ['#7fa0ff', '#2f5bff', '#1d45f5', '#3b3fe0'].map((c) => new THREE.Color(c));
      const build = (shape: THREE.Shape, depth: number, z: number) => {
        const g = track(new THREE.ExtrudeGeometry(shape, { ...ext, depth }));
        g.applyMatrix4(shear);
        g.translate(-4, -minY, -depth / 2 + z);
        g.scale(S, S, S);
        const pos = g.attributes.position;
        const col = new Float32Array(pos.count * 3);
        const c = new THREE.Color();
        for (let i = 0; i < pos.count; i++) {
          // diagonal light: top-left bright → bottom-right deep
          let t = (pos.getX(i) / S + 4) / 8 * 0.6 + (1 - pos.getY(i) / (S * 15)) * 0.4;
          t = Math.min(1, Math.max(0, t));
          const f = t * (cols.length - 1);
          const k = Math.min(cols.length - 2, Math.floor(f));
          c.copy(cols[k]).lerp(cols[k + 1], f - k);
          col.set([c.r, c.g, c.b], i * 3);
        }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        g.computeVertexNormals();
        return g;
      };
      const face = track(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1, emissive: BRAND, emissiveIntensity: 0.12 }));
      const side = track(new THREE.MeshPhysicalMaterial({ vertexColors: true, color: 0x8a96c8, roughness: 0.3, clearcoat: 0.6 }));
      const edgeMat = track(new THREE.LineBasicMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0.55 }));
      const pieces: [THREE.Shape, number, number][] = [
        [ring, 1.15, 0],
        [box(4.25, 4.8, 5.15, 10.6) as THREE.Shape, 0.8, -0.22], // floating top bar (behind)
        [box(2.85, -3.6, 3.75, 2.2) as THREE.Shape, 0.8, -0.22], // floating bottom bar (behind)
      ];
      pieces.forEach(([shape, depth, z]) => {
        const g = build(shape, depth, z);
        const m = new THREE.Mesh(g, [face, side]);
        m.castShadow = true;
        m.receiveShadow = true;
        markTilt.add(m);
        const edges = new THREE.LineSegments(track(new THREE.EdgesGeometry(g, 30)), edgeMat);
        markTilt.add(edges);
      });
      // centre the whole mark over the core
      const bb = new THREE.Box3().setFromObject(markTilt);
      const cx = (bb.min.x + bb.max.x) / 2;
      const cz = (bb.min.z + bb.max.z) / 2;
      markTilt.children.forEach((ch) => { ch.position.x -= cx; ch.position.z -= cz; });
      markTilt.position.y = 0.08;
      markTilt.rotation.y = Math.atan2(camBase.x, camBase.z);
    }
    // soft glow plate under the mark
    const plate = new THREE.Mesh(track(new THREE.CircleGeometry(1.25, 48)), track(new THREE.MeshBasicMaterial({ color: 0x8fa5ff, transparent: true, opacity: 0.35, depthWrite: false })));
    plate.rotation.x = -Math.PI / 2;
    plate.position.y = 0.975;
    core.add(plate);

    /* service modules + traces + pulses */
    const RADIUS_X = 5.0;
    const RADIUS_Z = 4.3;
    const nodeGeo = track(new RoundedBoxGeometry(1.3, 0.5, 1.3, 4, 0.14));
    const capGeo = track(new RoundedBoxGeometry(0.86, 0.1, 0.86, 3, 0.05));
    const ledGeo = track(new THREE.SphereGeometry(0.075, 16, 16));
    const pulseGeo = track(new THREE.SphereGeometry(0.08, 16, 16));
    const traceGeo = track(new THREE.BoxGeometry(1, 0.035, 0.08));

    type NodeRec = { group: THREE.Group; anchor: THREE.Vector3; lift: number; liftTarget: number; path: THREE.Vector3[]; pulses: THREE.Mesh[]; speed: number; offset: number };
    const recs: NodeRec[] = [];

    nodes.forEach((_, i) => {
      const angle = (i / nodes.length) * Math.PI * 2 + Math.PI / 6;
      const pos = new THREE.Vector3(Math.cos(angle) * RADIUS_X, 0, Math.sin(angle) * RADIUS_Z);
      const g = new THREE.Group();
      g.position.copy(pos);
      const body = new THREE.Mesh(nodeGeo, clay);
      body.position.y = 0.25;
      body.castShadow = body.receiveShadow = true;
      g.add(body);
      const cap = new THREE.Mesh(capGeo, i % 3 === 0 ? brandGloss : clayShade);
      cap.position.y = 0.55;
      cap.castShadow = true;
      g.add(cap);
      const led = new THREE.Mesh(ledGeo, i % 3 === 1 ? ledAccent : ledBlue);
      led.position.set(0.42, 0.55, 0.42);
      g.add(led);
      g.userData.index = i;
      world.add(g);

      const path = tracePath(pos, 0.02);
      for (let s = 0; s < path.length - 1; s++) {
        const a = path[s];
        const b = path[s + 1];
        const len = a.distanceTo(b);
        if (len < 0.01) continue;
        const seg = new THREE.Mesh(traceGeo, traceMat);
        seg.scale.x = len + 0.08;
        seg.position.lerpVectors(a, b, 0.5);
        seg.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
        seg.receiveShadow = true;
        world.add(seg);
      }
      const pulses = [0, 1].map((p) => {
        const m = new THREE.Mesh(pulseGeo, p === 0 ? ledBlue : ledAccent);
        world.add(m);
        return m;
      });
      recs.push({ group: g, anchor: new THREE.Vector3(pos.x, 1.0, pos.z), lift: 0, liftTarget: 0, path, pulses, speed: 0.14 + (i % 3) * 0.035, offset: i * 0.17 });
    });

    applyTheme(currentTheme());

    /* sizing */
    const size = { w: 1, h: 1 };
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      size.w = Math.max(1, Math.floor(r.width));
      size.h = Math.max(1, Math.floor(r.height));
      renderer.setSize(size.w, size.h, false);
      renderer.domElement.style.width = `${size.w}px`;
      renderer.domElement.style.height = `${size.h}px`;
      camera.aspect = size.w / size.h;
      camera.zoom = stage
        ? camera.aspect < 1 ? 0.5 + camera.aspect * 0.3 : Math.min(0.95, 0.68 + camera.aspect * 0.12)
        : camera.aspect < 1 ? 0.6 + camera.aspect * 0.34 : Math.min(1.08, 0.86 + camera.aspect * 0.12);
      camera.updateProjectionMatrix();
      renderOnce();
    };

    /* pointer: parallax + hover lift */
    const pointer = new THREE.Vector2(0, 0);
    const pointerSmooth = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let hovered = -1;
    const setHovered = (idx: number) => {
      if (hovered === idx) return;
      hovered = idx;
      recs.forEach((r, i) => (r.liftTarget = i === idx ? 0.5 : 0));
      labelRefs.current.forEach((el, i) => el?.setAttribute('data-active', i === idx ? 'true' : 'false'));
      wrap.style.cursor = idx >= 0 ? 'pointer' : '';
    };
    const onPointerMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(recs.map((r) => r.group), true)[0];
      let idx = -1;
      if (hit) {
        let o: THREE.Object3D | null = hit.object;
        while (o && o.userData.index === undefined) o = o.parent;
        idx = o?.userData.index ?? -1;
      }
      setHovered(idx);
      if (reduceMotion) renderOnce();
    };
    const onPointerLeave = () => {
      pointer.set(0, 0);
      setHovered(-1);
    };
    const onClick = () => {
      if (hovered >= 0) labelRefs.current[hovered]?.click();
    };
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerleave', onPointerLeave);
    wrap.addEventListener('click', onClick);

    /* HTML labels follow their module */
    const tmp = new THREE.Vector3();
    const placeLabels = () => {
      recs.forEach((r, i) => {
        const el = labelRefs.current[i];
        if (!el) return;
        // group.position.y already carries hover lift and scroll rise
        world.localToWorld(tmp.set(r.group.position.x, r.anchor.y + r.group.position.y, r.group.position.z));
        tmp.project(camera);
        const x = (tmp.x * 0.5 + 0.5) * size.w;
        const y = (-tmp.y * 0.5 + 0.5) * size.h;
        const visible = tmp.z < 1 && x > 40 && x < size.w - 40 && y > 16 && y < size.h - 8;
        el.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        el.style.opacity = visible ? '1' : '0';
        el.tabIndex = visible ? 0 : -1;
      });
    };

    /* loop */
    const clock = new THREE.Clock();
    let raf = 0;
    let running = false;
    let scrollP = 0;
    const pulsePos = new THREE.Vector3();

    function frame(t: number) {
      pointerSmooth.lerp(pointer, 0.06);
      const r = wrap!.getBoundingClientRect();
      const target = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      scrollP += reduceMotion ? target - scrollP : (target - scrollP) * 0.12;

      world.rotation.y = -0.1 + pointerSmooth.x * 0.2 + Math.sin(t * 0.15) * 0.04 + scrollP * 1.2;
      camera.position.set(camBase.x, camBase.y + pointerSmooth.y * 1.2 + scrollP * 7, camBase.z - scrollP * 4);
      camera.lookAt(0, 0.5, 0);

      logo.position.y = 0.97 + Math.sin(t * 1.3) * 0.07 + scrollP * 1.6;
      logo.rotation.y = Math.sin(t * 0.45) * 0.12 + pointerSmooth.x * 0.25 + scrollP * 0.8;
      coreGlow.intensity = glowBase + Math.sin(t * 2) * glowBase * 0.25;

      recs.forEach((rec) => {
        rec.lift += (rec.liftTarget - rec.lift) * 0.12;
        rec.group.position.y = rec.lift + Math.sin(t * 1.1 + rec.offset * 10) * 0.035 + scrollP * (0.4 + rec.offset);
        rec.pulses.forEach((p, k) => {
          const u = (t * rec.speed + rec.offset + k * 0.5) % 1;
          pointOnPolyline(rec.path, u, pulsePos);
          p.position.set(pulsePos.x, 0.08, pulsePos.z);
          p.scale.setScalar(0.5 + Math.sin(u * Math.PI) * 0.7);
        });
      });
      placeLabels();
    }

    function renderOnce() {
      frame(reduceMotion ? 2.2 : clock.getElapsedTime());
      renderer.render(scene, camera);
    }
    function tick() {
      if (!running) return;
      frame(clock.getElapsedTime());
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }
    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    let inView = true;
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView && !document.hidden) start();
      else stop();
    });
    io.observe(wrap);
    const onVis = () => (document.hidden || !inView ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    const onScrollStill = () => {
      if (reduceMotion) renderOnce();
    };
    window.addEventListener('scroll', onScrollStill, { passive: true });
    const themeObs = new MutationObserver(() => {
      applyTheme(currentTheme());
      renderOnce();
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();
    if (reduceMotion) renderOnce();
    else start();
    requestAnimationFrame(() => onReady?.());

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      themeObs.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scroll', onScrollStill);
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerleave', onPointerLeave);
      wrap.removeEventListener('click', onClick);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
    // nodes are static per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      {nodes.map((n, i) => (
        <a
          key={n.id}
          href={n.href}
          ref={(el) => {
            labelRefs.current[i] = el;
          }}
          data-active="false"
          className={
            variant === 'stage'
              ? 'absolute left-0 top-0 whitespace-nowrap rounded-full border border-white/70 bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0e0f12] opacity-0 shadow-[0_10px_24px_-10px_rgba(5,15,90,0.6)] transition-[background-color,color,border-color] duration-200 hover:bg-[#1d45f5] hover:text-white data-[active=true]:border-[#1d45f5] data-[active=true]:bg-[#1d45f5] data-[active=true]:text-white'
              : 'absolute left-0 top-0 whitespace-nowrap rounded-full border border-line bg-surface/90 px-3 py-1 text-[12px] font-medium text-ink opacity-0 shadow-[0_6px_16px_-8px_rgba(0,0,0,0.35)] backdrop-blur transition-[background-color,color,border-color] duration-200 hover:border-brand hover:text-brand data-[active=true]:border-brand data-[active=true]:bg-brand data-[active=true]:text-white'
          }
          style={{ willChange: 'transform' }}
        >
          {n.label}
        </a>
      ))}
    </div>
  );
}
