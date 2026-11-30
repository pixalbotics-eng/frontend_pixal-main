import type * as THREE from 'three';
import type { CapabilityTier, ResourceTracker, ThemeMode, ThreeModule } from './stageRuntime';

export const STUDIO_COLORS = {
  brandHex: '#1d45f5',
  brandDarkHex: '#4a6bff',
  brandLightHex: '#8fa5ff',
  signalHex: '#ff6a2b',
  signalStageHex: '#7fd8ff',
} as const;

export interface StagePalette {
  fog: number;
  clay: number;
  shade: number;
  trace: number;
  gridMajor: number;
  gridMinor: number;
  hemiGround: number;
  shadow: number;
  hemi: number;
  env: number;
  key: number;
  glow: number;
}

export const STAGE_PALETTES: Record<ThemeMode, StagePalette> = {
  light: {
    fog: 0xf3f1ec,
    clay: 0xfbfbfa,
    shade: 0xe5e2da,
    trace: 0xcfd3dc,
    gridMajor: 0xd9d5cc,
    gridMinor: 0xe4e0d8,
    hemiGround: 0xe7e3da,
    shadow: 0.13,
    hemi: 1.4,
    env: 0.55,
    key: 2.2,
    glow: 5,
  },
  dark: {
    fog: 0x0c0d10,
    clay: 0x1d2028,
    shade: 0x2a2f3a,
    trace: 0x313847,
    gridMajor: 0x262a33,
    gridMinor: 0x181b21,
    hemiGround: 0x0c0d10,
    shadow: 0.55,
    hemi: 0.45,
    env: 0.32,
    key: 1.6,
    glow: 16,
  },
  stage: {
    fog: 0x060b2e,
    clay: 0xf4f6fb,
    shade: 0xc9d2f5,
    trace: 0x2a45c8,
    gridMajor: 0x1d2f8f,
    gridMinor: 0x121f66,
    hemiGround: 0x1a2a80,
    shadow: 0.6,
    hemi: 0.9,
    env: 0.55,
    key: 2.2,
    glow: 14,
  },
};

export async function attachRoomEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  three: ThreeModule,
  track: ResourceTracker['track'],
  isDisposed?: () => boolean
): Promise<THREE.Texture | null> {
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
  if (isDisposed?.()) return null;

  const pmrem = track(new three.PMREMGenerator(renderer));
  const room = new RoomEnvironment();
  const envTex = track(pmrem.fromScene(room, 0.04).texture);
  room.dispose();
  scene.environment = envTex;
  return envTex;
}

export interface StudioRig {
  fog: THREE.Fog;
  lights: {
    hemi: THREE.HemisphereLight;
    key: THREE.DirectionalLight;
    coreGlow: THREE.PointLight;
  };
  materials: {
    clay: THREE.MeshPhysicalMaterial;
    clayShade: THREE.MeshPhysicalMaterial;
    brandGloss: THREE.MeshPhysicalMaterial;
    opticalGlass: THREE.MeshPhysicalMaterial;
    ledBlue: THREE.MeshBasicMaterial;
    ledAccent: THREE.MeshBasicMaterial;
    traceMat: THREE.MeshStandardMaterial;
    edgeWire: THREE.LineBasicMaterial;
    shadowMat: THREE.ShadowMaterial;
  };
  grids: {
    light: THREE.GridHelper | null;
    dark: THREE.GridHelper | null;
    stage: THREE.GridHelper | null;
  };
  floor: THREE.Mesh;
  applyTheme: (mode: ThemeMode) => number;
}

export function createStudioRig({
  three,
  scene,
  world,
  tier,
  initialTheme,
  track,
  withGrids = true,
}: {
  three: ThreeModule;
  scene: THREE.Scene;
  world: THREE.Group;
  tier: CapabilityTier;
  initialTheme: ThemeMode;
  track: ResourceTracker['track'];
  withGrids?: boolean;
}): StudioRig {
  const initPalette = STAGE_PALETTES[initialTheme];
  const fog = new three.Fog(initPalette.fog, 22, 38);
  scene.fog = fog;

  const brandColor = new three.Color(STUDIO_COLORS.brandHex);
  const accentColor = new three.Color(STUDIO_COLORS.signalStageHex);

  const hemi = new three.HemisphereLight(0xffffff, initPalette.hemiGround, initPalette.hemi);
  scene.add(hemi);

  const key = new three.DirectionalLight(0xffffff, initPalette.key);
  key.position.set(-5, 14, 7);
  if (tier === 'full') {
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, {
      left: -10,
      right: 10,
      top: 10,
      bottom: -10,
      near: 1,
      far: 40,
    });
    key.shadow.radius = 8;
    key.shadow.bias = -0.0005;
  }
  scene.add(key);

  const coreGlow = new three.PointLight(brandColor, initPalette.glow, 6, 2);
  coreGlow.position.set(0, 1.4, 0);
  scene.add(coreGlow);

  const shadowMat = track(
    new three.ShadowMaterial({
      opacity: tier === 'full' ? initPalette.shadow : initPalette.shadow * 0.5,
    })
  );
  const floor = new three.Mesh(track(new three.PlaneGeometry(60, 60)), shadowMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = tier === 'full';
  world.add(floor);

  let gridLight: THREE.GridHelper | null = null;
  let gridDark: THREE.GridHelper | null = null;
  let gridStage: THREE.GridHelper | null = null;

  if (withGrids) {
    gridLight = new three.GridHelper(36, 36, STAGE_PALETTES.light.gridMajor, STAGE_PALETTES.light.gridMinor);
    gridDark = new three.GridHelper(36, 36, STAGE_PALETTES.dark.gridMajor, STAGE_PALETTES.dark.gridMinor);
    gridStage = new three.GridHelper(36, 36, STAGE_PALETTES.stage.gridMajor, STAGE_PALETTES.stage.gridMinor);
    [gridLight, gridDark, gridStage].forEach((g) => {
      g.position.y = 0.002;
      world.add(g);
      track(g.geometry);
      const mat = g.material;
      if (Array.isArray(mat)) mat.forEach((m) => track(m));
      else track(mat);
    });
  }

  const clay = track(
    new three.MeshPhysicalMaterial({
      roughness: 0.42,
      clearcoat: 0.8,
      clearcoatRoughness: 0.3,
    })
  );
  const clayShade = track(
    new three.MeshPhysicalMaterial({
      roughness: 0.5,
      clearcoat: 0.4,
    })
  );
  const brandGloss = track(
    new three.MeshPhysicalMaterial({
      color: brandColor,
      roughness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.15,
    })
  );
  const opticalGlass = track(
    tier === 'full'
      ? new three.MeshPhysicalMaterial({
          color: 0xeaf0ff,
          roughness: 0.08,
          metalness: 0.05,
          transmission: 0.82,
          thickness: 0.5,
          ior: 1.45,
          clearcoat: 1,
        })
      : new three.MeshPhysicalMaterial({
          color: 0xdbe6ff,
          roughness: 0.12,
          metalness: 0.05,
          transparent: true,
          opacity: 0.35,
          clearcoat: 0.8,
        })
  );
  const ledBlue = track(new three.MeshBasicMaterial({ color: brandColor, fog: false }));
  const ledAccent = track(new three.MeshBasicMaterial({ color: accentColor, fog: false }));
  const traceMat = track(
    new three.MeshStandardMaterial({
      roughness: 0.6,
      emissive: brandColor,
      emissiveIntensity: 0,
    })
  );
  const edgeWire = track(
    new three.LineBasicMaterial({
      color: 0xdfe6ff,
      transparent: true,
      opacity: 0.55,
    })
  );

  const applyTheme = (mode: ThemeMode): number => {
    const p = STAGE_PALETTES[mode];
    fog.color.setHex(p.fog);
    clay.color.setHex(p.clay);
    clayShade.color.setHex(p.shade);
    traceMat.color.setHex(p.trace);
    traceMat.emissiveIntensity = mode === 'stage' ? 0.55 : mode === 'dark' ? 0.18 : 0;
    shadowMat.opacity = tier === 'full' ? p.shadow : p.shadow * 0.5;
    hemi.intensity = p.hemi;
    hemi.groundColor.setHex(p.hemiGround);
    key.intensity = p.key;
    scene.environmentIntensity = p.env;

    const activeBrand = mode === 'dark' ? STUDIO_COLORS.brandDarkHex : STUDIO_COLORS.brandHex;
    ledBlue.color.set(activeBrand);
    coreGlow.color.set(activeBrand);

    if (gridLight && gridDark && gridStage) {
      gridLight.visible = mode === 'light';
      gridDark.visible = mode === 'dark';
      gridStage.visible = mode === 'stage';
    }
    return p.glow;
  };

  applyTheme(initialTheme);

  return {
    fog,
    lights: { hemi, key, coreGlow },
    materials: {
      clay,
      clayShade,
      brandGloss,
      opticalGlass,
      ledBlue,
      ledAccent,
      traceMat,
      edgeWire,
      shadowMat,
    },
    grids: {
      light: gridLight,
      dark: gridDark,
      stage: gridStage,
    },
    floor,
    applyTheme,
  };
}
