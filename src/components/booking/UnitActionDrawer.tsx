'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import type { UnitItem } from '@/components/three/UnitPin';

interface UnitActionDrawerProps {
  unit: UnitItem | null;
  tenantSlug: string;
  accentColor: string;
  onClose: () => void;
}

export function UnitActionDrawer({
  unit,
  tenantSlug,
  accentColor,
  onClose,
}: UnitActionDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [slotTime, setSlotTime] = useState('19:30');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!unit) return null;

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!unit) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantSlug,
          unitId: unit.id,
          customerName,
          customerPhone,
          slotTime,
        }),
      });
      const data = await res.json();
      setStatusMsg(res.ok ? `Confirmed: ${data.bookingId ?? 'Booked'}` : data.error ?? 'Failed');
    } catch {
      setStatusMsg('Network error while booking.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full max-w-sm border-l border-slate-800 bg-slate-900 p-6 text-white shadow-2xl">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{unit.label}</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close drawer"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <p className="mt-1 text-sm capitalize text-slate-400">
        Status: {unit.status} · ₹{unit.price.toLocaleString('en-IN')}
      </p>

      <form onSubmit={handleBooking} className="mt-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400">Your Name</label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400">WhatsApp / Phone</label>
          <input
            type="tel"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400">Preferred Slot</label>
          <input
            type="time"
            value={slotTime}
            onChange={(e) => setSlotTime(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || unit.status === 'occupied'}
          style={{ backgroundColor: accentColor }}
          className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {submitting ? 'Processing...' : 'Confirm & Notify on WhatsApp'}
        </button>

        {statusMsg && <p className="text-xs text-slate-300">{statusMsg}</p>}
      </form>
    </div>
  );
}
