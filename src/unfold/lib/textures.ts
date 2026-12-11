import * as THREE from "three";
import { bake } from "./sketch";
import { ROOMS, drawBackCover, drawFrontCover } from "./roomsCafe";

type RoomTextures = { left: THREE.Texture; right: THREE.Texture; floor: THREE.Texture; popups: THREE.Texture[] };
export type BookTextures = { rooms: RoomTextures[]; front: THREE.Texture; back: THREE.Texture };

const WALL = 1024;
const POP = 512;
const POP_CUTOUT = 1024;

/** Place the supplied brand mark on the blank watercolor cover without redrawing its lettering. */
function coverTexture(image: HTMLImageElement, logo?: HTMLImageElement | null): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = WALL;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, WALL, WALL);
  if (logo) {
    context.save();
    // White in the supplied JPG disappears against the paper; the black and
    // gray artwork keeps its original shape, including the Chinese lettering.
    context.globalCompositeOperation = "multiply";
    context.drawImage(logo, WALL * 0.11, WALL * 0.08, WALL * 0.78, WALL * 0.78);
    context.restore();
  }
  const pixels = context.getImageData(0, 0, WALL, WALL).data;
  const out = new Uint8Array(WALL * WALL * 4);
  for (let y = 0; y < WALL; y++) {
    const source = y * WALL * 4;
    const target = (WALL - 1 - y) * WALL * 4;
    for (let x = 0; x < WALL; x++) {
      const from = source + x * 4;
      const to = target + x * 4;
      out[to] = pixels[from];
      out[to + 1] = pixels[from + 1];
      out[to + 2] = pixels[from + 2];
      out[to + 3] = 128; // full paper mask with no additional pen line
    }
  }
  const texture = new THREE.DataTexture(out, WALL, WALL, THREE.RGBAFormat);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function cutoutTexture(image: HTMLImageElement, spot?: string): THREE.DataTexture {
  const scale = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight));
  const imageWidth = Math.round(image.naturalWidth * scale);
  const imageHeight = Math.round(image.naturalHeight * scale);
  const padding = 24;
  const width = imageWidth + padding * 2;
  const height = imageHeight + padding * 2;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  // A white paper backing extends beyond each watercolour silhouette, including
  // the cat tree and non-interactive toys. Ignore faint generated alpha haze.
  const silhouette = document.createElement("canvas");
  silhouette.width = imageWidth;
  silhouette.height = imageHeight;
  const silhouetteContext = silhouette.getContext("2d", { willReadFrequently: true })!;
  silhouetteContext.drawImage(image, 0, 0, imageWidth, imageHeight);
  const mask = silhouetteContext.getImageData(0, 0, imageWidth, imageHeight);
  for (let i = 0; i < mask.data.length; i += 4) {
    mask.data[i] = 255;
    mask.data[i + 1] = 254;
    mask.data[i + 2] = 251;
    mask.data[i + 3] = mask.data[i + 3] > 90 ? 255 : 0;
  }
  silhouetteContext.putImageData(mask, 0, 0);
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8;
    context.drawImage(silhouette, padding + Math.cos(angle) * 13, padding + Math.sin(angle) * 13);
  }
  context.drawImage(silhouette, padding, padding);
  context.drawImage(image, padding, padding, imageWidth, imageHeight);
  const pixels = context.getImageData(0, 0, width, height).data;
  const out = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const source = y * width * 4;
    const target = (height - 1 - y) * width * 4;
    for (let x = 0; x < width; x++) {
      const from = source + x * 4;
      const to = target + x * 4;
      out[to] = pixels[from];
      out[to + 1] = pixels[from + 1];
      out[to + 2] = pixels[from + 2];
      out[to + 3] = pixels[from + 3] > 28 ? 128 : 0;
    }
  }
  const texture = new THREE.DataTexture(out, width, height, THREE.RGBAFormat);
  texture.userData.marks = spot ? { [spot]: [0.1, 0.1, 0.9, 0.9] } : {};
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Draws every surface of the book. Indexed by logical room (0 = 猫咪档案). */
export function buildTextures(font: string, coverImage?: HTMLImageElement | null, coverLogo?: HTMLImageElement | null, assets: Record<string, HTMLImageElement> = {}): BookTextures {
  const rooms = ROOMS.map((room, i) => ({
    left: bake(WALL, 100 + i * 10, font, true, (s) => {
      room.left(s);
      const decal = room.leftDecal;
      if (decal && assets[decal.asset]) {
        s.image(assets[decal.asset], decal.x, decal.y, decal.w, decal.h);
        if (decal.spot) s.mark(decal.spot, s.rectPts(decal.x, decal.y, decal.w, decal.h), 0);
      }
    }),
    right: bake(WALL, 101 + i * 10, font, true, (s) => {
      room.right(s);
      const decal = room.rightDecal;
      if (decal && assets[decal.asset]) {
        s.image(assets[decal.asset], decal.x, decal.y, decal.w, decal.h);
        if (decal.spot) s.mark(decal.spot, s.rectPts(decal.x, decal.y, decal.w, decal.h), 0);
      }
    }),
    floor: bake(WALL, 102 + i * 10, font, true, room.floor),
    popups: room.popups.map((p, j) => p.asset && assets[p.asset]
      ? cutoutTexture(assets[p.asset], p.spot)
      : bake(p.halo ? POP_CUTOUT : POP, 200 + i * 10 + j, font, false, p.draw, p.halo ?? 0)),
  }));
  return {
    rooms,
    front: coverImage ? coverTexture(coverImage, coverLogo) : bake(WALL, 7, font, true, drawFrontCover),
    back: bake(WALL, 8, font, true, drawBackCover),
  };
}
