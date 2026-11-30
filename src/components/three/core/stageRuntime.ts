export type CapabilityTier = 'full' | 'lite' | 'static';
export type ThemeMode = 'light' | 'dark' | 'stage';

export interface SceneController {
  /** Called on theme toggle (`light` | `dark`) when scene tone adapts */
  setTheme?: (mode: ThemeMode) => void;
  /** Optional scroll progress (0..1) from viewport scroll */
  setScroll?: (progress: number) => void;
  /** Cleanup all GPU resources (geometries, materials, textures, listeners) */
  dispose: () => void;
}

export type SceneFactory = (ctx: {
  container: HTMLElement;
  three: typeof import('three');
  tier: CapabilityTier;
  initialTheme: ThemeMode;
}) => SceneController;

export type ThreeModule = typeof import('three');

export interface ResourceTracker {
  track: <T extends { dispose: () => void }>(resource: T) => T;
  on: (
    target: EventTarget,
    type: string,
    fn: EventListenerOrEventListenerObject,
    opts?: AddEventListenerOptions | boolean
  ) => void;
  disposeAll: () => void;
}

export interface StageLoop {
  start: () => void;
  stop: () => void;
  renderOnce: () => void;
  dispose: () => void;
}

export function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function get3DCapability(): CapabilityTier {
  if (typeof window === 'undefined' || !supportsWebGL()) {
    return 'static';
  }
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) {
    return 'static';
  }
  if (
    (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) ||
    (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) ||
    window.innerWidth < 768
  ) {
    return 'lite';
  }
  return 'full';
}

export function getDomTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function createTracker(): ResourceTracker {
  const disposables: { dispose: () => void }[] = [];
  const listeners: {
    target: EventTarget;
    type: string;
    fn: EventListenerOrEventListenerObject;
    opts?: AddEventListenerOptions | boolean;
  }[] = [];

  return {
    track<T extends { dispose: () => void }>(resource: T): T {
      disposables.push(resource);
      return resource;
    },
    on(target, type, fn, opts) {
      target.addEventListener(type, fn, opts);
      listeners.push({ target, type, fn, opts });
    },
    disposeAll() {
      for (let i = listeners.length - 1; i >= 0; i--) {
        const { target, type, fn, opts } = listeners[i];
        target.removeEventListener(type, fn, opts);
      }
      listeners.length = 0;

      for (let i = disposables.length - 1; i >= 0; i--) {
        disposables[i].dispose();
      }
      disposables.length = 0;
    },
  };
}

export function createStageRenderer(
  container: HTMLElement,
  three: ThreeModule,
  tier: CapabilityTier
): import('three').WebGLRenderer {
  const renderer = new three.WebGLRenderer({
    antialias: tier === 'full',
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 'lite' ? 1.25 : 2));
  renderer.outputColorSpace = three.SRGBColorSpace;
  renderer.toneMapping = three.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = tier === 'full';
  renderer.shadowMap.type = three.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);
  return renderer;
}

export function createLoop({
  container,
  reduceMotion = prefersReducedMotion(),
  stillTime = 2.2,
  onFrame,
  onRender,
}: {
  container: HTMLElement;
  reduceMotion?: boolean;
  stillTime?: number;
  onFrame: (elapsedSeconds: number) => void;
  onRender: () => void;
}): StageLoop {
  let raf = 0;
  let running = false;
  let inView = true;
  let disposed = false;
  let elapsed = 0;
  let last = typeof performance !== 'undefined' ? performance.now() : 0;

  const renderOnce = () => {
    if (disposed) return;
    onFrame(reduceMotion ? stillTime : elapsed);
    onRender();
  };

  const tick = (now: number) => {
    if (!running || disposed) return;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    elapsed += dt;
    onFrame(elapsed);
    onRender();
    raf = requestAnimationFrame(tick);
  };

  const start = () => {
    if (running || reduceMotion || disposed) return;
    running = true;
    last = typeof performance !== 'undefined' ? performance.now() : 0;
    raf = requestAnimationFrame(tick);
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const io = new IntersectionObserver(([entry]) => {
    inView = entry?.isIntersecting ?? true;
    if (inView && !document.hidden) {
      if (reduceMotion) renderOnce();
      else start();
    } else {
      stop();
    }
  });
  io.observe(container);

  const onVis = () => {
    if (document.hidden || !inView) stop();
    else if (reduceMotion) renderOnce();
    else start();
  };
  document.addEventListener('visibilitychange', onVis);

  const onScrollStill = () => {
    if (reduceMotion && inView) renderOnce();
  };
  window.addEventListener('scroll', onScrollStill, { passive: true });

  return {
    start,
    stop,
    renderOnce,
    dispose() {
      disposed = true;
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scroll', onScrollStill);
    },
  };
}
