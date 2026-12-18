export type IndustryPresetKey = 'restaurant' | 'real_estate' | 'hotel' | 'mall';

export interface IndustryPreset {
  key: IndustryPresetKey;
  label: string;
  unitNoun: string;
  actionLabel: string;
  defaultAccent: string;
  sampleUnits: Array<{
    id: string;
    label: string;
    status: 'available' | 'reserved' | 'occupied';
    price: number;
    position: [number, number, number];
    size: [number, number, number];
  }>;
}

export const INDUSTRY_PRESETS: Record<IndustryPresetKey, IndustryPreset> = {
  restaurant: {
    key: 'restaurant',
    label: 'Restaurant & Lounge',
    unitNoun: 'Table',
    actionLabel: 'Reserve Table & Pre-Order',
    defaultAccent: '#EA580C',
    sampleUnits: [
      { id: 't1', label: 'Table 01 (Window)', status: 'available', price: 500, position: [-3, 0.4, -2], size: [1.4, 0.8, 1.4] },
      { id: 't2', label: 'Table 02 (Center)', status: 'reserved', price: 500, position: [0, 0.4, -2], size: [1.4, 0.8, 1.4] },
      { id: 't3', label: 'VIP Booth 01', status: 'available', price: 1500, position: [3, 0.5, 1.5], size: [2.2, 1.0, 1.8] },
    ],
  },
  real_estate: {
    key: 'real_estate',
    label: 'Real Estate & Villas',
    unitNoun: 'Unit',
    actionLabel: 'Book Site Visit / Hold Unit',
    defaultAccent: '#0EA5E9',
    sampleUnits: [
      { id: 'u101', label: 'Sky Villa 101', status: 'available', price: 25000, position: [-3, 1.0, 0], size: [2.2, 2.0, 2.2] },
      { id: 'u102', label: 'Penthouse 201', status: 'occupied', price: 50000, position: [2.5, 1.4, 0], size: [2.4, 2.8, 2.4] },
    ],
  },
  hotel: {
    key: 'hotel',
    label: 'Boutique Hotel & Resort',
    unitNoun: 'Suite',
    actionLabel: 'Reserve Suite',
    defaultAccent: '#8B5CF6',
    sampleUnits: [
      { id: 's1', label: 'Ocean Suite 01', status: 'available', price: 8500, position: [-2.5, 0.8, -1], size: [2.0, 1.6, 2.0] },
      { id: 's2', label: 'Garden Cabana 02', status: 'reserved', price: 6200, position: [2.5, 0.6, 1], size: [1.8, 1.2, 1.8] },
    ],
  },
  mall: {
    key: 'mall',
    label: 'Mall & Retail Kiosks',
    unitNoun: 'Kiosk',
    actionLabel: 'Inquire / Book Pop-up',
    defaultAccent: '#10B981',
    sampleUnits: [
      { id: 'k1', label: 'Atrium Kiosk A1', status: 'available', price: 12000, position: [-2, 0.7, 0], size: [1.8, 1.4, 1.8] },
      { id: 'k2', label: 'Corner Store B4', status: 'occupied', price: 35000, position: [2.5, 1.0, -1], size: [2.5, 2.0, 2.0] },
    ],
  },
};
