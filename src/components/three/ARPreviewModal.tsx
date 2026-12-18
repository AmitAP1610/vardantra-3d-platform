'use client';

import { X } from 'lucide-react';

interface ARPreviewModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  glbUrl?: string;
  usdzUrl?: string;
}

export function ARPreviewModal({
  open,
  onClose,
  title,
  glbUrl,
  usdzUrl,
}: ARPreviewModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 p-6 text-white shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close AR preview"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
        <h3 className="text-lg font-semibold">{title} — AR Preview</h3>
        <p className="mt-2 text-sm text-slate-400">
          Supports GLB (Android/Web) and USDZ (iOS Quick Look).
        </p>
        <div className="mt-4 flex h-56 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-xs text-slate-500">
          {glbUrl || usdzUrl
            ? `Model ready: ${glbUrl ?? usdzUrl}`
            : 'No 3D asset uploaded for this unit yet.'}
        </div>
      </div>
    </div>
  );
}
