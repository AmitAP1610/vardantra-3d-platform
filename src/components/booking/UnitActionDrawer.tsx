'use client';

import { useState } from 'react';
import { X, Box } from 'lucide-react';
import type { Unit3D } from '@/components/three/UnitPin';
import { ARPreviewModal } from '@/components/three/ARPreviewModal';

interface PreOrderItem {
  id: string;
  name: string;
  price_paise: number;
}

interface UnitActionDrawerProps {
  unit: Unit3D | null;
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  primaryColor: string;
  whatsappNumber?: string | null;
  onClose: () => void;
}

export function UnitActionDrawer({
  unit,
  tenantId,
  tenantSlug,
  tenantName,
  primaryColor,
  whatsappNumber,
  onClose,
}: UnitActionDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [bookingDate, setBookingDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [timeSlot, setTimeSlot] = useState('19:30');
  const [partySize, setPartySize] = useState(2);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [arOpen, setArOpen] = useState(false);

  if (!unit) return null;

  const preOrderItems = Array.isArray(unit.specs?.pre_order_items)
    ? (unit.specs.pre_order_items as PreOrderItem[])
    : [];

  const cartTotalPaise = preOrderItems.reduce(
    (sum, item) => sum + item.price_paise * (cart[item.id] ?? 0),
    0
  );
  const totalPayablePaise = unit.deposit_paise + cartTotalPaise;

  async function handleFreeBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!unit) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId,
          unitId: unit.id,
          customerName,
          customerPhone,
          customerEmail,
          bookingDate,
          timeSlot,
          partySize,
          preOrderItems: Object.entries(cart)
            .filter(([, qty]) => qty > 0)
            .map(([id, quantity]) => ({ id, quantity })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.bookingId) {
        setStatusMsg(`Confirmed! Receipt: /s/${tenantSlug}/booking/${data.bookingId}`);
      } else {
        setStatusMsg(data.error ?? 'Booking failed');
      }
    } catch {
      setStatusMsg('Network error while booking.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRazorpayCheckout() {
    if (!unit) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/checkout/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId,
          unitId: unit.id,
          customerName,
          customerPhone,
          customerEmail,
          bookingDate,
          timeSlot,
          partySize,
          preOrderItems: Object.entries(cart)
            .filter(([, qty]) => qty > 0)
            .map(([id, quantity]) => ({ id, quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error ?? 'Could not initiate payment');
      } else {
        setStatusMsg(`Order ${data.orderId} ready (₹${(data.amount / 100).toLocaleString('en-IN')})`);
      }
    } catch {
      setStatusMsg('Network error initiating checkout.');
    } finally {
      setSubmitting(false);
    }
  }

  const waText = encodeURIComponent(
    `Hi ${tenantName}, I'd like to book ${unit.label} (${unit.unit_code}) on ${bookingDate} at ${timeSlot} for ${partySize} guests.`
  );
  const waHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${waText}`
    : `https://wa.me/?text=${waText}`;

  return (
    <>
      <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col overflow-y-auto border-l border-slate-800 bg-[#111827] p-6 text-[#F8FAFC] shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase" style={{ color: primaryColor }}>
              {unit.unit_code}
            </span>
            <h3 className="text-lg font-semibold">{unit.label}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-xs capitalize text-slate-400">
          Status: {unit.status} · Capacity: {unit.capacity} · Price: ₹
          {(unit.price_paise / 100).toLocaleString('en-IN')}
        </p>

        <button
          type="button"
          onClick={() => setArOpen(true)}
          className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-xs font-medium hover:border-[#00E5FF]"
        >
          <Box className="h-4 w-4 text-[#00E5FF]" />
          <span>AR Preview (GLB / USDZ)</span>
        </button>

        {preOrderItems.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-slate-800 pt-4">
            <p className="text-xs font-semibold text-slate-300">Pre-Order Add-ons</p>
            {preOrderItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#090D16] px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-slate-400">₹{(item.price_paise / 100).toLocaleString('en-IN')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCart((prev) => ({
                        ...prev,
                        [item.id]: Math.max(0, (prev[item.id] ?? 0) - 1),
                      }))
                    }
                    className="h-6 w-6 rounded bg-slate-800 text-center"
                  >
                    -
                  </button>
                  <span>{cart[item.id] ?? 0}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCart((prev) => ({
                        ...prev,
                        [item.id]: (prev[item.id] ?? 0) + 1,
                      }))
                    }
                    className="h-6 w-6 rounded bg-slate-800 text-center"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleFreeBooking} className="mt-5 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-400">Name</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400">Phone / WhatsApp</label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-400">Date</label>
              <input
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090D16] px-2 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400">Time Slot</label>
              <input
                type="time"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090D16] px-2 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400">Party Size</label>
            <input
              type="number"
              min={1}
              max={50}
              value={partySize}
              onChange={(e) => setPartySize(Number(e.target.value) || 1)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-sm"
            />
          </div>

          {totalPayablePaise > 0 && (
            <button
              type="button"
              disabled={submitting || unit.status === 'booked' || unit.status === 'sold'}
              onClick={handleRazorpayCheckout}
              style={{ backgroundColor: primaryColor, color: '#090D16' }}
              className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              Pay ₹{(totalPayablePaise / 100).toLocaleString('en-IN')} Deposit
            </button>
          )}

          <button
            type="submit"
            disabled={submitting || unit.status === 'booked' || unit.status === 'sold'}
            className="w-full rounded-lg border border-slate-700 bg-[#090D16] px-4 py-2.5 text-sm font-semibold text-white hover:border-[#00E5FF] disabled:opacity-50"
          >
            {submitting ? 'Processing...' : 'Confirm Free Booking'}
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-500"
          >
            Book on WhatsApp
          </a>

          {statusMsg && <p className="text-xs text-slate-300">{statusMsg}</p>}
        </form>
      </div>

      <ARPreviewModal
        open={arOpen}
        onClose={() => setArOpen(false)}
        title={unit.label}
        glbUrl={typeof unit.specs?.glb_url === 'string' ? unit.specs.glb_url : null}
        usdzUrl={typeof unit.specs?.usdz_url === 'string' ? unit.specs.usdz_url : null}
      />
    </>
  );
}
