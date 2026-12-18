'use client';

import * as THREE from 'three';

export type TextureKind = 'wood' | 'walnut' | 'tile' | 'marble' | 'brick' | 'roof' | 'grass';

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates and caches procedural CanvasTextures (oak, walnut, slate tile, marble,
 * brick, roof, ground) so buildings render crisply without external texture downloads.
 */
export function getProceduralTexture(
  kind: TextureKind,
  repeatX = 4,
  repeatY = 4
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const key = `${kind}:${repeatX}:${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = makeCanvas(size);

  if (kind === 'wood' || kind === 'walnut') {
    const isWalnut = kind === 'walnut';
    const baseR = isWalnut ? 84 : 156;
    const baseG = isWalnut ? 56 : 112;
    const baseB = isWalnut ? 40 : 76;
    ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
    ctx.fillRect(0, 0, size, size);

    const planks = 8;
    const plankH = size / planks;
    for (let i = 0; i < planks; i++) {
      const shade = ((i * 5) % 16) - 8;
      ctx.fillStyle = `rgb(${baseR + shade}, ${baseG + shade}, ${baseB + shade})`;
      ctx.fillRect(0, i * plankH, size, plankH - 2);
      ctx.fillStyle = 'rgba(20, 12, 6, 0.35)';
      ctx.fillRect(0, (i + 1) * plankH - 2, size, 2);
      const seamX = ((i * 97) % 180) + 32;
      ctx.fillRect(seamX, i * plankH, 2, plankH);
      ctx.strokeStyle = 'rgba(30, 18, 8, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, i * plankH + plankH * 0.45);
      ctx.lineTo(size, i * plankH + plankH * 0.45);
      ctx.stroke();
    }
  } else if (kind === 'tile') {
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, 0, size, size);
    const cells = 4;
    const step = size / cells;
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        const checker = (x + y) % 2 === 0;
        ctx.fillStyle = checker ? '#E2E8F0' : '#CBD5E1';
        ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
      }
    }
  } else if (kind === 'marble') {
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 41) % size, 0);
      ctx.bezierCurveTo(
        ((i * 73) % size),
        size * 0.33,
        ((i * 109) % size),
        size * 0.66,
        ((i * 59 + 80) % size),
        size
      );
      ctx.stroke();
    }
    // Large format slab joints
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size / 2 - 2, size / 2 - 2);
    ctx.strokeRect(size / 2 + 1, 1, size / 2 - 2, size / 2 - 2);
    ctx.strokeRect(1, size / 2 + 1, size / 2 - 2, size / 2 - 2);
    ctx.strokeRect(size / 2 + 1, size / 2 + 1, size / 2 - 2, size / 2 - 2);
  } else if (kind === 'brick') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, size, size);
    const rows = 8;
    const cols = 4;
    const rowH = size / rows;
    const colW = size / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW / 2);
      for (let c = -1; c <= cols; c++) {
        const tone = ((r * 7 + c * 13) % 14) - 7;
        ctx.fillStyle = `rgb(${156 + tone}, ${102 + tone}, ${86 + tone})`;
        ctx.fillRect(c * colW + offset + 2, r * rowH + 2, colW - 4, rowH - 4);
      }
    }
  } else if (kind === 'roof') {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, size, size);
    const strips = 8;
    const stripW = size / strips;
    for (let i = 0; i < strips; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#273549' : '#1E293B';
      ctx.fillRect(i * stripW, 0, stripW - 3, size);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect((i + 1) * stripW - 3, 0, 3, size);
    }
  } else {
    ctx.fillStyle = '#16212E';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 160; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.06)' : 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(x, y, 4, 4);
    }
  }

  const texture = finalizeTexture(canvas, repeatX, repeatY);
  textureCache.set(key, texture);
  return texture;
}
