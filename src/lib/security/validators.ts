import { z } from 'zod';

export const bookingSchema = z.object({
  tenantSlug: z.string().min(1),
  unitId: z.string().min(1),
  customerName: z.string().min(2).max(100),
  customerPhone: z.string().min(8).max(20),
  slotTime: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const waitlistSchema = z.object({
  tenantSlug: z.string().min(1),
  customerName: z.string().min(2).max(100),
  customerPhone: z.string().min(8).max(20),
  partySize: z.number().int().min(1).max(50).default(2),
});

export const checkoutSchema = z.object({
  tenantSlug: z.string().min(1),
  unitId: z.string().min(1),
  customerName: z.string().min(2).max(100),
  customerPhone: z.string().min(8).max(20),
  slotTime: z.string().optional(),
});

export const unitUpdateSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(100),
  price: z.number().nonnegative(),
  status: z.enum(['available', 'reserved', 'occupied']),
  position: z.tuple([z.number(), z.number(), z.number()]).optional(),
});

export const tenantSettingsSchema = z.object({
  brandName: z.string().min(2).max(100),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  whatsappNumber: z.string().min(8).max(20),
  razorpayKeyId: z.string().optional(),
});
