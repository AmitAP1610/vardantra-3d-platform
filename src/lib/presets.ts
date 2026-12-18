export type IndustryPresetKey = 'restaurant' | 'real_estate' | 'hotel' | 'mall';

export interface DemoUnitItem {
  id: string;
  unit_code: string;
  label: string;
  status: 'available' | 'hold' | 'booked' | 'sold';
  price_paise: number;
  deposit_paise: number;
  pos_x: number;
  pos_y: number;
  pos_z: number;
  scale_x: number;
  scale_z: number;
  capacity: number;
  specs: Record<string, unknown>;
  image_url?: string | null;
}

export interface IndustryPreset {
  key: IndustryPresetKey;
  label: string;
  zoneWord: string;
  unitWord: string;
  ctaPrimary: string;
  secondaryFeature: string;
  whatsappVerb: string;
  defaultColor: string;
  sampleUnits: DemoUnitItem[];
}

export const INDUSTRY_PRESETS: Record<IndustryPresetKey, IndustryPreset> = {
  restaurant: {
    key: 'restaurant',
    label: 'Restaurant & Lounge',
    zoneWord: 'Floor',
    unitWord: 'Table',
    ctaPrimary: 'Reserve Table & Pre-Order',
    secondaryFeature: 'Door QR Waitlist',
    whatsappVerb: 'Reserve on WhatsApp',
    defaultColor: '#00E5FF',
    sampleUnits: [
      {
        id: 'demo-t01',
        unit_code: 'T-01',
        label: 'Window Booth 01',
        status: 'available',
        price_paise: 150000,
        deposit_paise: 50000,
        pos_x: -3.5,
        pos_y: 0.4,
        pos_z: -2.0,
        scale_x: 1.6,
        scale_z: 1.6,
        capacity: 4,
        specs: {
          view: 'Street Window',
          pre_order_items: [
            { id: 'po-1', name: 'Chef Tasting Platter', price_paise: 120000 },
            { id: 'po-2', name: 'Artisan Mocktail Pitcher', price_paise: 65000 },
          ],
        },
      },
      {
        id: 'demo-t02',
        unit_code: 'T-02',
        label: 'Center Lounge 02',
        status: 'hold',
        price_paise: 100000,
        deposit_paise: 50000,
        pos_x: 0.0,
        pos_y: 0.4,
        pos_z: -2.0,
        scale_x: 1.4,
        scale_z: 1.4,
        capacity: 2,
        specs: { view: 'Main Bar' },
      },
      {
        id: 'demo-t04',
        unit_code: 'T-04',
        label: 'VIP Private Deck',
        status: 'booked',
        price_paise: 500000,
        deposit_paise: 150000,
        pos_x: 3.5,
        pos_y: 0.5,
        pos_z: 1.5,
        scale_x: 2.2,
        scale_z: 1.8,
        capacity: 8,
        specs: { view: 'Private Patio' },
      },
    ],
  },
  real_estate: {
    key: 'real_estate',
    label: 'Real Estate & Villas',
    zoneWord: 'Tower / Wing',
    unitWord: 'Unit',
    ctaPrimary: 'Hold Unit / Book Site Visit',
    secondaryFeature: 'Floor-Plan Specs & AR',
    whatsappVerb: 'Inquire on WhatsApp',
    defaultColor: '#38BDF8',
    sampleUnits: [
      {
        id: 'demo-u101',
        unit_code: 'U-101',
        label: 'Sky Villa 101',
        status: 'available',
        price_paise: 250000000,
        deposit_paise: 2500000,
        pos_x: -3.0,
        pos_y: 0.9,
        pos_z: 0.0,
        scale_x: 2.4,
        scale_z: 2.4,
        capacity: 4,
        specs: { area_sqft: 2450, facing: 'East' },
      },
      {
        id: 'demo-u201',
        unit_code: 'U-201',
        label: 'Penthouse 201',
        status: 'sold',
        price_paise: 500000000,
        deposit_paise: 5000000,
        pos_x: 2.5,
        pos_y: 1.2,
        pos_z: 0.0,
        scale_x: 2.6,
        scale_z: 2.6,
        capacity: 6,
        specs: { area_sqft: 4100, facing: 'North-East' },
      },
    ],
  },
  hotel: {
    key: 'hotel',
    label: 'Boutique Hotel & Resort',
    zoneWord: 'Wing',
    unitWord: 'Suite',
    ctaPrimary: 'Reserve Suite',
    secondaryFeature: 'Concierge & AR View',
    whatsappVerb: 'Book via WhatsApp',
    defaultColor: '#A855F7',
    sampleUnits: [
      {
        id: 'demo-s01',
        unit_code: 'S-01',
        label: 'Ocean Suite 01',
        status: 'available',
        price_paise: 1250000,
        deposit_paise: 300000,
        pos_x: -2.5,
        pos_y: 0.7,
        pos_z: -1.0,
        scale_x: 2.0,
        scale_z: 2.0,
        capacity: 2,
        specs: { bed: 'King', balcony: true },
      },
      {
        id: 'demo-s02',
        unit_code: 'S-02',
        label: 'Garden Cabana 02',
        status: 'hold',
        price_paise: 850000,
        deposit_paise: 200000,
        pos_x: 2.5,
        pos_y: 0.6,
        pos_z: 1.0,
        scale_x: 1.8,
        scale_z: 1.8,
        capacity: 3,
        specs: { bed: 'Queen', plunge_pool: true },
      },
    ],
  },
  mall: {
    key: 'mall',
    label: 'Mall & Retail Kiosks',
    zoneWord: 'Atrium Level',
    unitWord: 'Kiosk',
    ctaPrimary: 'Book Pop-Up Space',
    secondaryFeature: 'Footfall & Specs',
    whatsappVerb: 'Lease via WhatsApp',
    defaultColor: '#10B981',
    sampleUnits: [
      {
        id: 'demo-k01',
        unit_code: 'K-A1',
        label: 'Atrium Kiosk A1',
        status: 'available',
        price_paise: 1800000,
        deposit_paise: 500000,
        pos_x: -2.0,
        pos_y: 0.6,
        pos_z: 0.0,
        scale_x: 1.8,
        scale_z: 1.8,
        capacity: 2,
        specs: { power_kw: 5, footfall: 'High' },
      },
      {
        id: 'demo-k02',
        unit_code: 'K-B4',
        label: 'Corner Store B4',
        status: 'booked',
        price_paise: 4500000,
        deposit_paise: 1000000,
        pos_x: 2.5,
        pos_y: 0.9,
        pos_z: -1.0,
        scale_x: 2.4,
        scale_z: 2.0,
        capacity: 4,
        specs: { power_kw: 12, footfall: 'Prime' },
      },
    ],
  },
};
