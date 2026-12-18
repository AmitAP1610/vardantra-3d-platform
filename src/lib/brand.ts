export const BRAND = {
  name: 'VARDANTRA',
  tagline: 'Interactive 3D Spatial Commerce & Floor-Plan Experiences',
  domain: 'vardantra.com',
  demoDomain: 'demo.vardantra.com',
  supportEmail: 'support@vardantra.com',
  colors: {
    primary: '#0F172A',
    accent: '#6366F1',
    accentHover: '#4F46E5',
    surface: '#F8FAFC',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },
} as const;

export type BrandConfig = typeof BRAND;
