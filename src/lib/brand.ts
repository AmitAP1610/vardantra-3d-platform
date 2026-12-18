export const VARDANTRA_BRAND = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? 'VARDANTRA',
  tagline: 'Interactive 3D Spatial Commerce & Floor-Plan Experiences',
  rootDomain: process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'vardantra.com',
  storageBucket: 'vardantra-assets',
  receiptPrefix: 'VDT_',
  supportEmail: 'support@vardantra.com',
  colors: {
    background: '#090D16', // Deep Obsidian
    text: '#F8FAFC', // Pure White
    accent: '#00E5FF', // Electric Cyan
    surface: '#111827',
    border: '#1E293B',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },
} as const;

export const BRAND = VARDANTRA_BRAND;
export type BrandConfig = typeof VARDANTRA_BRAND;
