import type * as THREE from 'three';
import { STUDIO_COLORS } from './materials';
import type { ResourceTracker, ThreeModule } from './stageRuntime';

export interface PixalMarkOptions {
  scale?: number;
  withEdges?: boolean;
  centerXZ?: boolean;
  castShadow?: boolean;
}

/**
 * Builds the signature extruded Pixalbotics geometric mark (interlocked sheared rings
 * and floating diagonal bars with baked vertex-gradient shading and crisp CAD edge wires).
 */
export function createPixalMarkGroup(
  three: ThreeModule,
  track: ResourceTracker['track'],
  opts: PixalMarkOptions = {}
): THREE.Group {
  const S = opts.scale ?? 0.18;
  const withEdges = opts.withEdges ?? true;
  const centerXZ = opts.centerXZ ?? true;
  const castShadow = opts.castShadow ?? true;

  const group = new three.Group();
  const SHEAR = 0.58;

  const boxShape = (x0: number, y0: number, x1: number, y1: number): THREE.Shape => {
    const p = new three.Shape();
    p.moveTo(x0, y0);
    p.lineTo(x1, y0);
    p.lineTo(x1, y1);
    p.lineTo(x0, y1);
    p.closePath();
    return p;
  };

  const holePath = (x0: number, y0: number, x1: number, y1: number): THREE.Path => {
    const p = new three.Path();
    p.moveTo(x0, y0);
    p.lineTo(x0, y1);
    p.lineTo(x1, y1);
    p.lineTo(x1, y0);
    p.closePath();
    return p;
  };

  const ring = new three.Shape();
  ring.moveTo(0, 3);
  ring.lineTo(4, 3);
  ring.lineTo(4, -2);
  ring.lineTo(8, -2);
  ring.lineTo(8, 4);
  ring.lineTo(4, 4);
  ring.lineTo(4, 9);
  ring.lineTo(0, 9);
  ring.closePath();
  ring.holes.push(holePath(1.1, 4.1, 2.9, 7.9), holePath(5.1, -0.9, 6.9, 2.9));

  const ext = {
    depth: 1.15,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.1,
    bevelSegments: 4,
    curveSegments: 2,
  };
  const shear = new three.Matrix4().set(1, 0, 0, 0, SHEAR, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
  const minY = -3.6 + SHEAR * 2.85;
  const cols = ['#7fa0ff', '#2f5bff', STUDIO_COLORS.brandHex, '#3b3fe0'].map((c) => new three.Color(c));

  const buildPieceGeometry = (shape: THREE.Shape, depth: number, z: number) => {
    const g = track(new three.ExtrudeGeometry(shape, { ...ext, depth }));
    g.applyMatrix4(shear);
    g.translate(-4, -minY, -depth / 2 + z);
    g.scale(S, S, S);

    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const c = new three.Color();
    for (let i = 0; i < pos.count; i++) {
      let t = ((pos.getX(i) / S + 4) / 8) * 0.6 + (1 - pos.getY(i) / (S * 15)) * 0.4;
      t = Math.min(1, Math.max(0, t));
      const f = t * (cols.length - 1);
      const k = Math.min(cols.length - 2, Math.floor(f));
      c.copy(cols[k]).lerp(cols[k + 1], f - k);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new three.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  };

  const brandEmissive = new three.Color(STUDIO_COLORS.brandHex);
  const face = track(
    new three.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.22,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      emissive: brandEmissive,
      emissiveIntensity: 0.12,
    })
  );
  const side = track(
    new three.MeshPhysicalMaterial({
      vertexColors: true,
      color: 0x8a96c8,
      roughness: 0.3,
      clearcoat: 0.6,
    })
  );
  const edgeMat = withEdges
    ? track(new three.LineBasicMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0.55 }))
    : null;

  const pieces: [THREE.Shape, number, number][] = [
    [ring, 1.15, 0],
    [boxShape(4.25, 4.8, 5.15, 10.6), 0.8, -0.22],
    [boxShape(2.85, -3.6, 3.75, 2.2), 0.8, -0.22],
  ];

  pieces.forEach(([shape, depth, z]) => {
    const g = buildPieceGeometry(shape, depth, z);
    const mesh = new three.Mesh(g, [face, side]);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = castShadow;
    group.add(mesh);

    if (edgeMat) {
      const edges = new three.LineSegments(track(new three.EdgesGeometry(g, 30)), edgeMat);
      group.add(edges);
    }
  });

  if (centerXZ) {
    const bb = new three.Box3().setFromObject(group);
    const cx = (bb.min.x + bb.max.x) / 2;
    const cz = (bb.min.z + bb.max.z) / 2;
    group.children.forEach((child) => {
      child.position.x -= cx;
      child.position.z -= cz;
    });
  }

  return group;
}
