"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import type { Line2 } from "three-stdlib";
import { H, L, N, dirOf, floorApex, focusAngle, focusOf, logicalOf, normalOf, pageAngles, roomOpenness, smooth } from "@/lib/fold";
import { makePaperMaterial, INK } from "@/lib/paperMaterial";
import { ROOMS } from "@/lib/roomsCafe";
import { book } from "@/lib/store";
import type { BookTextures } from "@/lib/textures";

const PAGE_GAP = 0.014; // thickness between pages when the book is shut
const INK_HEX = `#${INK.getHexString()}`;

/** Hand-wobbled closed outline in a page's local XY plane. */
function wobbleRect(seed: number): THREE.Vector3[] {
  const corners = [
    [0, 0],
    [L, 0],
    [L, H],
    [0, H],
    [0, 0],
  ];
  const out: THREE.Vector3[] = [];
  for (let s = 0; s < 4; s++) {
    const [x1, y1] = corners[s];
    const [x2, y2] = corners[s + 1];
    const nx = -(y2 - y1);
    const ny = x2 - x1;
    for (let j = 0; j < 16; j++) {
      const t = j / 16;
      const o = 0.004 * (Math.sin(seed * 3.1 + (s * 16 + j) * 0.7) * 0.6 + Math.sin(seed * 1.7 + (s * 16 + j) * 1.9) * 0.4);
      out.push(new THREE.Vector3(x1 + (x2 - x1) * t + nx * o, y1 + (y2 - y1) * t + ny * o, 0));
    }
  }
  out.push(out[0].clone());
  return out;
}

const EDGE_STEPS = 12;
/** Writes a wobbly segment a→b into arr at offset (EDGE_STEPS+1 points). */
function writeEdge(arr: Float32Array, offset: number, a: number[], b: number[], seed: number) {
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dz) || 1;
  const px = -dz / len;
  const pz = dx / len;
  for (let j = 0; j <= EDGE_STEPS; j++) {
    const t = j / EDGE_STEPS;
    const o = 0.005 * (Math.sin(seed + j * 0.9) * 0.6 + Math.sin(seed * 2.3 + j * 2.1) * 0.4);
    const i = (offset + j) * 3;
    arr[i] = a[0] + (b[0] - a[0]) * t + px * o;
    arr[i + 1] = a[1] + (b[1] - a[1]) * t + 0.002;
    arr[i + 2] = a[2] + (b[2] - a[2]) * t + pz * o;
  }
}

type Rect = [number, number, number, number];
type Hot = { spot: string; pos: [number, number, number]; w: number; h: number; imageCutout?: boolean };

/**
 * An invisible, clickable patch over something drawn in a room (the mirror, the diary...).
 * It breathes faintly while its room is in front so it can be found, and tints on hover.
 */
function Hotspot({ hot, room, onPick }: { hot: Hot; room: number; onPick: (spot: string) => void }) {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: INK,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    [],
  );
  const hover = useRef(false);
  const live = () => book.open > 0.97 && focusOf(room, book.f) > 0.97 && !book.dragging;
  useFrame(({ clock }) => {
    const on = live();
    const want = !on || hot.imageCutout ? 0 : hover.current ? 0.16 : 0.035 + 0.035 * Math.sin(clock.elapsedTime * 2.2);
    mat.opacity += (want - mat.opacity) * 0.15;
  });
  const setHover = (v: boolean) => {
    hover.current = v && live();
    document.body.style.cursor = hover.current ? "pointer" : "";
  };
  return (
    <mesh
      position={hot.pos}
      material={mat}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={() => setHover(false)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (!live() || e.delta > 6) return;
        setHover(false);
        const w = new THREE.Vector3();
        e.object.getWorldPosition(w);
        book.zoomAt = [w.x, w.y, w.z];
        onPick(hot.spot);
      }}
    >
      <planeGeometry args={[hot.w, hot.h]} />
    </mesh>
  );
}

const marksOf = (t: THREE.Texture): Record<string, Rect> => (t.userData.marks as Record<string, Rect>) ?? {};

/** A soft offset silhouette gives a standing paper cutout a little thickness. */
function makeCutoutShadow(texture: THREE.Texture) {
  return new THREE.ShaderMaterial({
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D uTex;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        if (texture2D(uTex, vUv).a < 0.25) discard;
        gl_FragColor = vec4(0.59, 0.43, 0.32, 0.12 * uOpacity);
      }
    `,
    uniforms: { uTex: { value: texture }, uOpacity: { value: 0 } },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
}

type BookProps = {
  tex: BookTextures;
  frame: RefObject<HTMLDivElement | null>;
  onZoomChange: (zooming: boolean) => void;
  onCaptionChange: (room: number | null) => void;
  onSpot: (room: number, spot: string) => void;
};

export default function Book({ tex, frame, onZoomChange, onCaptionChange, onSpot }: BookProps) {
  const { camera, size } = useThree();
  const zooming = useRef(false);
  const caption = useRef<number | null>(null);
  const framing = useRef({ height: size.height, center: size.height / 2 });
  // Fit the book between the controls, but let the scene render past them.
  useLayoutEffect(() => {
    const area = frame.current;
    if (!area) return;
    const measure = () => {
      framing.current = { height: area.offsetHeight, center: area.offsetTop + area.offsetHeight / 2 };
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    return () => observer.disconnect();
  }, [frame]);

  // ---- static pieces ------------------------------------------------------
  const pageGeo = useMemo(() => {
    const front = new THREE.PlaneGeometry(L, H).translate(L / 2, H / 2, 0);
    // back face: rotated so the spine sits at u = 1 (no mirrored drawings)
    const back = new THREE.PlaneGeometry(L, H).rotateY(Math.PI).translate(L / 2, H / 2, 0);
    return { front, back };
  }, []);

  // Page k front = right wall of physical room k (or the front cover for k = N).
  // Page k back  = left wall of physical room k-1 (or the back cover for k = 0).
  const pageMats = useMemo(
    () =>
      Array.from({ length: N + 1 }, (_, k) => ({
        front: makePaperMaterial(k === N ? tex.front : tex.rooms[logicalOf(k)].right, { seed: k * 2, flat: k === N }),
        back: makePaperMaterial(k === 0 ? tex.back : tex.rooms[logicalOf(k - 1)].left, { seed: k * 2 + 1, flat: k === 0 }),
      })),
    [tex],
  );

  const floors = useMemo(
    () =>
      Array.from({ length: N }, (_, p) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(18), 3));
        geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), 2));
        const mat = makePaperMaterial(tex.rooms[logicalOf(p)].floor, { side: THREE.DoubleSide, seed: 40 + p });
        return { geo, mat };
      }),
    [tex],
  );

  const popups = useMemo(
    () =>
      Array.from({ length: N }, (_, p) => {
        const li = logicalOf(p);
        return ROOMS[li].popups.map((spec, j) => {
          const mat = makePaperMaterial(tex.rooms[li].popups[j], { side: THREE.DoubleSide, blankBack: true, seed: 60 + p * 4 + j, flat: 0.85, transparent: true });
          const shadow = spec.asset ? makeCutoutShadow(tex.rooms[li].popups[j]) : null;
          if (spec.aboveFloor) {
            mat.depthTest = false;
            mat.depthWrite = false;
            if (shadow) {
              shadow.depthTest = false;
              shadow.depthWrite = false;
            }
          }
          return { spec, geo: new THREE.PlaneGeometry(spec.size * (spec.aspect ?? 1), spec.size).translate(0, spec.size / 2, 0), mat, shadow };
        });
      }),
    [tex],
  );

  // Clickable spots: on the right wall (page p front), the left wall (page p+1 back) and pop-up cards.
  const hots = useMemo(() => {
    const front: { room: number; hot: Hot }[][] = Array.from({ length: N + 1 }, () => []);
    const back: { room: number; hot: Hot }[][] = Array.from({ length: N + 1 }, () => []);
    const cards: Hot[][][] = Array.from({ length: N }, () => []);
    for (let p = 0; p < N; p++) {
      const r = tex.rooms[logicalOf(p)];
      for (const [spot, [x0, y0, x1, y1]] of Object.entries(marksOf(r.right)))
        front[p].push({ room: p, hot: { spot, pos: [((x0 + x1) / 2) * L, H * (1 - (y0 + y1) / 2), 0.004], w: (x1 - x0) * L, h: (y1 - y0) * H } });
      for (const [spot, [x0, y0, x1, y1]] of Object.entries(marksOf(r.left)))
        back[p + 1].push({ room: p, hot: { spot, pos: [L * (1 - (x0 + x1) / 2), H * (1 - (y0 + y1) / 2), -0.004], w: (x1 - x0) * L, h: (y1 - y0) * H } });
      cards[p] = r.popups.map((pt, j) => {
        const size = ROOMS[logicalOf(p)].popups[j].size;
        const width = size * (ROOMS[logicalOf(p)].popups[j].aspect ?? 1);
        return Object.entries(marksOf(pt)).map(([spot, [x0, y0, x1, y1]]) => ({
          spot,
          pos: [((x0 + x1) / 2 - 0.5) * width, (1 - (y0 + y1) / 2) * size, 0.006] as [number, number, number],
          w: (x1 - x0) * width,
          h: (y1 - y0) * size,
          imageCutout: Boolean(ROOMS[logicalOf(p)].popups[j].asset),
        }));
      });
    }
    return { front, back, cards };
  }, [tex]);
  const pick = (p: number) => (spot: string) => onSpot(logicalOf(p), spot);

  const outlines = useMemo(() => Array.from({ length: N + 1 }, (_, k) => wobbleRect(k + 1)), []);
  const floorLinePts = useMemo(() => Array.from({ length: N }, () => Array.from({ length: (EDGE_STEPS + 1) * 3 }, () => new THREE.Vector3())), []);
  const edgeBuf = useMemo(() => new Float32Array((EDGE_STEPS + 1) * 3 * 3), []);
  const petalGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.019);
    shape.bezierCurveTo(-0.018, -0.006, -0.015, 0.012, 0, 0.019);
    shape.bezierCurveTo(0.015, 0.012, 0.018, -0.006, 0, -0.019);
    return new THREE.ShapeGeometry(shape, 8);
  }, []);
  const petalPaper = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff9ef", side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false }), []);
  const petalPaint = useMemo(() => ["#f4c9c5", "#f8d9d2", "#f5d1cc"].map((color) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.87, depthTest: false, depthWrite: false })), []);
  const aboutPetalPaper = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fffdfb", side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false }), []);
  const aboutPetalPaint = useMemo(() => ["#ffe8e5", "#ffe1e0", "#ffedef"].map((color) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false })), []);

  // ---- refs ---------------------------------------------------------------
  const pageRefs = useRef<(THREE.Group | null)[]>([]);
  const floorLineRefs = useRef<(Line2 | null)[]>([]);
  const outlineRefs = useRef<(Line2 | null)[]>([]);
  const popRefs = useRef<{ outer: THREE.Group | null; hinge: THREE.Group | null }[][]>(Array.from({ length: N }, () => []));
  const petalRefs = useRef<(THREE.Group | null)[]>([]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const frontDirection = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 20);
    if (!book.dragging) book.f += (book.target - book.f) * (1 - Math.exp(-dt * 7));
    book.open += (book.openTarget - book.open) * (1 - Math.exp(-dt * 7));
    if (Math.abs(book.openTarget - book.open) < 1e-4) book.open = book.openTarget;

    const f = book.f;
    const e = smooth(book.open);
    const phi = pageAngles(f, book.open);

    // pages
    for (let k = 0; k <= N; k++) {
      const g = pageRefs.current[k];
      if (!g) continue;
      const n = normalOf(phi[k]);
      const off = (k - N / 2) * PAGE_GAP * (1 - e);
      g.rotation.y = -phi[k];
      g.position.set(n[0] * off, 0, n[2] * off);
      const m = pageMats[k];
      const rf = k === N ? 1 : focusOf(k, f) * e;
      const rb = k === 0 ? 1 : focusOf(k - 1, f) * e;
      m.front.uniforms.uReveal.value = rf;
      m.back.uniforms.uReveal.value = rb;
      m.front.uniforms.uInkAmt.value = k === N ? 1 : 0.55 + 0.45 * rf;
      m.back.uniforms.uInkAmt.value = k === 0 ? 1 : 0.55 + 0.45 * rb;
    }

    // floors + pop-ups
    for (let p = 0; p < N; p++) {
      const a = phi[p];
      const b = phi[p + 1];
      const A = dirOf(a).map((v) => v * L);
      const B = dirOf(b).map((v) => v * L);
      const P = floorApex(a, b);
      const O = [0, 0, 0];
      const pos = floors[p].geo.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      [O, A, P, O, P, B].forEach((v, i) => {
        arr[i * 3] = v[0];
        arr[i * 3 + 1] = v[1] + 0.0005;
        arr[i * 3 + 2] = v[2];
      });
      pos.needsUpdate = true;
      floors[p].geo.computeVertexNormals();
      floors[p].geo.computeBoundingSphere();
      const fr = focusOf(p, f) * e;
      floors[p].mat.uniforms.uReveal.value = fr;
      floors[p].mat.uniforms.uInkAmt.value = 0.5 + 0.5 * fr;

      const line = floorLineRefs.current[p];
      if (line) {
        writeEdge(edgeBuf, 0, A, P, p * 3 + 1);
        writeEdge(edgeBuf, EDGE_STEPS + 1, P, B, p * 3 + 2);
        writeEdge(edgeBuf, (EDGE_STEPS + 1) * 2, O, P, p * 3 + 3);
        line.geometry.setPositions(edgeBuf);
        line.material.opacity = smooth((book.open - 0.05) / 0.25);
        line.visible = line.material.opacity > 0.01;
      }

      const open = roomOpenness(phi, p);
      // Pop-ups are drawn for the fully open room seen head-on, so they only appear once the
      // room has settled at a right angle and fade out as soon as it starts to fold.
      const rise = smooth((open - 0.965) / 0.035) * smooth((book.open - 0.96) / 0.04);
      if (p === Math.round(f)) {
        const next = rise > 0.1 && book.openTarget ? logicalOf(p) : null;
        if (caption.current !== next) {
          caption.current = next;
          onCaptionChange(next);
        }
      }
      const mid = (a + b) / 2;
      const dA = dirOf(a);
      const dB = dirOf(b);
      popups[p].forEach((pu, j) => {
        const r = popRefs.current[p][j];
        if (!r?.outer || !r.hinge) return;
        const delay = j * 0.13;
        const vis = smooth((rise - delay) / (1 - delay + 1e-3));
        r.outer.visible = vis > 0.01;
        const [s, t] = pu.spec.at;
        r.outer.position.set((dA[0] * s + dB[0] * t) * L, (pu.spec.lift ?? 0) + 0.001, (dA[2] * s + dB[2] * t) * L);
        const faceAngle = Math.PI / 2 - mid;
        const leftWallAngle = Math.PI - b;
        r.outer.rotation.y = pu.spec.align === "left-wall"
          ? leftWallAngle + (faceAngle - leftWallAngle) * (pu.spec.turnTowardViewer ?? 0)
          : pu.spec.align === "right-wall" ? -a : faceAngle;
        // fade in one layer after another with a small lift
        r.hinge.scale.y = 0.9 + 0.1 * vis;
        r.hinge.rotation.z = (pu.spec.sway ?? 0) * Math.sin(state.clock.elapsedTime * 1.1);
        pu.mat.uniforms.uOpacity.value = vis;
        pu.mat.uniforms.uReveal.value = fr;
        if (pu.shadow) pu.shadow.uniforms.uOpacity.value = vis;
      });
    }

    // Each outdoor room has its own gentle, non-interactive petals. Their
    // materials render above the paper cutouts so the drift remains visible.
    petalRefs.current.forEach((petal, i) => {
      if (!petal) return;
      const roomIndex = i < 12 ? 2 : 4;
      const localIndex = i % 12;
      const physical = N - 1 - roomIndex;
      const a = phi[physical];
      const b = phi[physical + 1];
      petal.visible = book.open > 0.97 && focusOf(physical, f) > 0.94 && roomOpenness(phi, physical) > 0.96;
      if (!petal.visible) return;
      const dirA = dirOf(a);
      const dirB = dirOf(b);
      const fall = (state.clock.elapsedTime * 0.09 + localIndex / 12) % 1;
      const sway = Math.sin(state.clock.elapsedTime * 1.3 + localIndex * 2.4);
      const across = ((localIndex * 7) % 12) / 11;
      const depth = ((localIndex * 5 + 3) % 12) / 11;
      const s = 0.12 + 0.68 * across + 0.06 * fall + 0.025 * sway;
      const t = 0.14 + 0.66 * depth + 0.04 * fall + 0.025 * Math.sin(state.clock.elapsedTime * 0.8 + localIndex);
      petal.position.set(dirA[0] * s + dirB[0] * t, 0.78 - 0.64 * fall + (localIndex % 3 - 1) * 0.035, dirA[2] * s + dirB[2] * t);
      petal.rotation.set(0.18 * sway, Math.PI / 2 - (a + b) / 2, 0.45 * Math.sin(state.clock.elapsedTime * 1.7 + localIndex * 1.8));
      petal.scale.setScalar((0.9 + (localIndex % 3) * 0.13) * Math.min(1, (1 - fall) * 6));
    });

    // camera: front view of the cover when shut, looking into the focused room when open
    const gF = focusAngle(phi, f);
    const yaw = Math.PI / 2 + (gF - Math.PI / 2) * e;
    const pitch = THREE.MathUtils.degToRad(8 + 24 * e);
    const dF = dirOf(gF);
    target.set(L / 2 + (dF[0] * 0.45 - L / 2) * e, H / 2 + (0.5 - H / 2) * e, dF[2] * 0.45 * e);
    book.zoom += (book.zoomTarget - book.zoom) * (1 - Math.exp(-dt * 6));
    const zm = smooth(book.zoom);
    const movingIn = book.zoomTarget > 0 || zm > 0.015;
    if (zooming.current !== movingIn) {
      zooming.current = movingIn;
      onZoomChange(movingIn);
    }
    target.x += (book.zoomAt[0] - target.x) * zm;
    target.y += (book.zoomAt[1] - target.y) * zm;
    target.z += (book.zoomAt[2] - target.z) * zm;
    camera.position.set(target.x + Math.cos(yaw) * Math.cos(pitch) * 10, target.y + Math.sin(pitch) * 10, target.z + Math.sin(yaw) * Math.cos(pitch) * 10);
    camera.lookAt(target);
    frontDirection.subVectors(camera.position, target).normalize();
    for (const page of pageMats) {
      page.front.uniforms.uFront.value.copy(frontDirection);
      page.back.uniforms.uFront.value.copy(frontDirection);
    }
    for (const floor of floors) floor.mat.uniforms.uFront.value.copy(frontDirection);
    for (const room of popups) for (const piece of room) piece.mat.uniforms.uFront.value.copy(frontDirection);
    // tall enough for the folded page stacks, which rise well above the open room
    const viewH = 1.7 + 0.42 * e;
    const narrow = size.width <= 640;
    // Reserve the left panel and both arrow hit areas until the cover opens.
    const coverWidth = narrow ? 1.35 : size.width / (size.width * 0.55 - 228);
    const viewW = THREE.MathUtils.lerp(coverWidth, narrow ? 2 : 2.7, e);
    const ortho = camera as THREE.OrthographicCamera;
    const { height, center } = framing.current;
    ortho.zoom = Math.min(Math.max(1, height) / viewH, size.width / viewW) * (1 + 2.6 * zm);
    ortho.translateY((center - size.height / 2) * (1 - zm) / ortho.zoom);
    ortho.updateProjectionMatrix();
  });

  return (
    <group>
      {pageMats.map((m, k) => (
        <group key={k} ref={(el) => void (pageRefs.current[k] = el)}>
          <mesh geometry={pageGeo.front} material={m.front} />
          <mesh geometry={pageGeo.back} material={m.back} />
          {hots.front[k].map(({ room, hot }) => (
            <Hotspot key={`f${hot.spot}`} hot={hot} room={room} onPick={pick(room)} />
          ))}
          {hots.back[k].map(({ room, hot }) => (
            <Hotspot key={`b${hot.spot}`} hot={hot} room={room} onPick={pick(room)} />
          ))}
          <Line
            ref={(el) => void (outlineRefs.current[k] = el as unknown as Line2 | null)}
            points={outlines[k]}
            color={INK_HEX}
            lineWidth={1.7}
            transparent
          />
        </group>
      ))}
      {floors.map((fl, p) => (
        <group key={p}>
          <mesh geometry={fl.geo} material={fl.mat} />
          <Line
            ref={(el) => void (floorLineRefs.current[p] = el as unknown as Line2 | null)}
            points={floorLinePts[p]}
            transparent
            color={INK_HEX}
            lineWidth={1.5}
          />
        </group>
      ))}
      {popups.map((list, p) =>
        list.map((pu, j) => (
          <group
            key={`${p}-${j}`}
            ref={(el) => {
              popRefs.current[p][j] = { ...(popRefs.current[p][j] ?? { hinge: null }), outer: el };
            }}
          >
            <group
              ref={(el) => {
                popRefs.current[p][j] = { ...(popRefs.current[p][j] ?? { outer: null }), hinge: el };
              }}
            >
              {pu.shadow && <mesh geometry={pu.geo} material={pu.shadow} position={[0.014, -0.012, -0.008]} renderOrder={pu.spec.layer ?? 0} />}
              <mesh geometry={pu.geo} material={pu.mat} renderOrder={pu.spec.layer ?? 0} />
              {hots.cards[p][j]?.map((hot) => <Hotspot key={hot.spot} hot={hot} room={p} onPick={pick(p)} />)}
            </group>
          </group>
        )),
      )}
      {Array.from({ length: 24 }, (_, i) => (
        <group key={`outdoor-petal-${i}`} ref={(el) => { petalRefs.current[i] = el; }} visible={false}>
          <mesh geometry={petalGeo} material={i < 12 ? petalPaper : aboutPetalPaper} scale={[1.22, 1.22, 1]} position={[0, 0, -0.001]} renderOrder={40} />
          <mesh geometry={petalGeo} material={i < 12 ? petalPaint[i % petalPaint.length] : aboutPetalPaint[i % aboutPetalPaint.length]} renderOrder={41} />
        </group>
      ))}
    </group>
  );
}
