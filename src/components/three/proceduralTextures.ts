'use client';

import * as THREE from 'three';

export type TextureKind = 'wood' | 'tile' | 'brick' | 'roof' | 'grass';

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
 * Generates and caches procedural CanvasTextures (wood planks, slate tile, brick, roof, grass)
 * so buildings render crisply without external texture downloads.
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

  if (kind === 'wood') {
    ctx.fillStyle = '#8B5E3C';
    ctx.fillRect(0, 0, size, size);
    const planks = 8;
    const plankH = size / planks;
    for (let i = 0; i < planks; i++) {
      const shade = (i % 3) * 8 - 8;
      ctx.fillStyle = `rgb(${139 + shade}, ${94 + shade}, ${60 + shade})`;
      ctx.fillRect(0, i * plankH, size, plankH - 2);
      ctx.fillStyle = 'rgba(40, 22, 10, 0.35)';
      ctx.fillRect(0, (i + 1) * plankH - 2, size, 2);
      const seamX = ((i * 97) % 180) + 32;
      ctx.fillRect(seamX, i * plankH, 2, plankH);
      ctx.strokeStyle = 'rgba(65, 38, 18, 0.18)';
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
        ctx.fillStyle = `rgb(${148 + tone}, ${92 + tone}, ${76 + tone})`;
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
    ctx.fillStyle = '#1E3A2F';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 160; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(52, 211, 153, 0.12)' : 'rgba(15, 23, 42, 0.15)';
      ctx.fillRect(x, y, 4, 4);
    }
  }

  const texture = finalizeTexture(canvas, repeatX, repeatY);
  textureCache.set(key, texture);
  return texture;
}
