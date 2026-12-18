import { z } from 'zod';

export const preOrderItemSchema = z.object({
  id: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

export const bookingSchema = z.object({
  tenantId: z.string().uuid(),
  unitId: z.string().uuid(),
  customerName: z.string().min(2).max(100),
  customerPhone: z.string().min(8).max(20),
  customerEmail: z.string().email().optional().or(z.literal('')),
  bookingDate: z.string().min(4).max(20).optional(),
  timeSlot: z.string().max(40).optional(),
  partySize: z.number().int().min(1).max(50).default(2),
  preOrderItems: z.array(preOrderItemSchema).optional().default([]),
});

export const waitlistSchema = z.object({
  tenantId: z.string().uuid(),
  customerName: z.string().min(2).max(100),
  customerPhone: z.string().min(8).max(20),
  partySize: z.number().int().min(1).max(50).default(2),
});

export const checkoutSchema = z.object({
  tenantId: z.string().uuid(),
  unitId: z.string().uuid(),
  customerName: z.string().min(2).max(100),
  customerPhone: z.string().min(8).max(20),
  customerEmail: z.string().email().optional().or(z.literal('')),
  bookingDate: z.string().min(4).max(20).optional(),
  timeSlot: z.string().max(40).optional(),
  partySize: z.number().int().min(1).max(50).default(2),
  preOrderItems: z.array(preOrderItemSchema).optional().default([]),
});

export const unitUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  tenant_id: z.string().uuid(),
  floor_id: z.string().uuid(),
  unit_code: z.string().min(1).max(32),
  label: z.string().min(1).max(120),
  status: z.enum(['available', 'hold', 'booked', 'sold']),
  price_paise: z.number().int().nonnegative(),
  deposit_paise: z.number().int().nonnegative(),
  pos_x: z.number(),
  pos_y: z.number(),
  pos_z: z.number(),
  scale_x: z.number().positive().default(1.4),
  scale_z: z.number().positive().default(1.4),
  capacity: z.number().int().min(1).max(100).default(2),
  specs: z.record(z.string(), z.unknown()).optional().default({}),
  image_url: z.string().url().optional().nullable(),
});

export const floorUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  tenant_id: z.string().uuid(),
  level_order: z.number().int().default(0),
  name: z.string().min(1).max(100),
  glb_url: z.string().url().optional().nullable(),
  fallback_2d_svg_url: z.string().url().optional().nullable(),
});

export const tenantCreateSchema = z.object({
  slug: z.string().min(2).max(60).regex(/^[a-z0-9-]+$/),
  custom_domain: z.string().max(120).optional().nullable(),
  name: z.string().min(2).max(120),
  preset: z.enum(['restaurant', 'real_estate', 'hotel', 'mall']),
  plan_tier: z.string().min(1).max(40).default('starter'),
  primary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#00E5FF'),
  whatsapp_number: z.string().max(20).optional().nullable(),
});

export const tenantUpdateSchema = z.object({
  name: z.string().min(2).max(120),
  primary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  bg_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  text_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  logo_url: z.string().url().optional().nullable().or(z.literal('')),
  whatsapp_number: z.string().max(20).optional().nullable(),
  google_review_url: z.string().url().optional().nullable().or(z.literal('')),
  razorpay_key_id: z.string().max(80).optional().nullable(),
});
