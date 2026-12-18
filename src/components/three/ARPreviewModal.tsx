'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ARPreviewModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  glbUrl?: string | null;
  usdzUrl?: string | null;
}

export function ARPreviewModal({
  open,
  onClose,
  title,
  glbUrl,
  usdzUrl,
}: ARPreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    // Dynamically load @google/model-viewer web component on client only
    if (!customElements.get('model-viewer')) {
      const script = document.createElement('script');
      script.type = 'module';
      script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';
      document.head.appendChild(script);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-[#111827] p-6 text-[#F8FAFC] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close AR preview"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
        <h3 className="text-lg font-semibold">{title} — AR Preview</h3>
        <p className="mt-1 text-xs text-slate-400">
          Supports Android Scene Viewer (GLB) and iOS AR Quick Look (USDZ).
        </p>

        <div className="mt-4 flex h-64 items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-[#090D16]">
          {glbUrl || usdzUrl ? (
            // @ts-expect-error model-viewer is a custom web component
            <model-viewer
              src={glbUrl ?? undefined}
              ios-src={usdzUrl ?? undefined}
              alt={title}
              ar
              ar-modes="webxr scene-viewer quick-look"
              camera-controls
              auto-rotate
              style={{ width: '100%', height: '100%' }}
            />
          ) : (
            <span className="text-xs text-slate-500">
              No GLB/USDZ model uploaded for this unit yet.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
