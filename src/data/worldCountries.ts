export interface WorldCountry {
  id: string; // ISO alpha-3 (used as Firestore document ID)
  numericId: string; // Matches world-atlas/countries-110m.json geometry.id
  name: string; // Turkish display name
  continent: 'Avrupa' | 'Asya' | 'Kuzey Amerika' | 'Güney Amerika' | 'Afrika' | 'Okyanusya';
  neighbors: string[]; // Land borders + strategic sea routes
  seaRoutes?: string[]; // Subset of neighbors that cross water (rendered as dashed sea lanes)
}

export const EMPIRE_COLORS = [
  { name: 'İmparatorluk Altını', hex: '#D97706' },
  { name: 'Kızıl Sancak', hex: '#DC2626' },
  { name: 'Boğaz Mavisi', hex: '#2563EB' },
  { name: 'Zümrüt Ordu', hex: '#059669' },
  { name: 'Kraliyet Moru', hex: '#7C3AED' },
  { name: 'Turkuaz Filo', hex: '#0891B2' },
  { name: 'Gül Hanedanı', hex: '#DB2777' },
  { name: 'Çelik İndigo', hex: '#4F46E5' },
] as const;

export const WORLD_COUNTRIES: WorldCountry[] = [
  // AVRUPA & AVRASYA
  {
    id: 'TUR',
    numericId: '792',
    name: 'Türkiye',
    continent: 'Avrupa',
    neighbors: ['GRC', 'ROU', 'UKR', 'RUS', 'IRN', 'IRQ', 'EGY'],
    seaRoutes: ['ROU', 'UKR', 'RUS', 'EGY'],
  },
  {
    id: 'GRC',
    numericId: '300',
    name: 'Yunanistan',
    continent: 'Avrupa',
    neighbors: ['TUR', 'ROU', 'ITA', 'EGY'],
    seaRoutes: ['ITA', 'EGY'],
  },
  {
    id: 'ITA',
    numericId: '380',
    name: 'İtalya',
    continent: 'Avrupa',
    neighbors: ['FRA', 'DEU', 'GRC', 'LBY', 'ESP'],
    seaRoutes: ['GRC', 'LBY', 'ESP'],
  },
  {
    id: 'FRA',
    numericId: '250',
    name: 'Fransa',
    continent: 'Avrupa',
    neighbors: ['ESP', 'GBR', 'DEU', 'ITA'],
    seaRoutes: ['GBR'],
  },
  {
    id: 'ESP',
    numericId: '724',
    name: 'İspanya',
    continent: 'Avrupa',
    neighbors: ['FRA', 'ITA', 'MAR', 'DZA'],
    seaRoutes: ['ITA', 'MAR', 'DZA'],
  },
  {
    id: 'GBR',
    numericId: '826',
    name: 'Birleşik Krallık',
    continent: 'Avrupa',
    neighbors: ['FRA', 'NOR', 'DEU', 'CAN'],
    seaRoutes: ['FRA', 'NOR', 'DEU', 'CAN'],
  },
  {
    id: 'DEU',
    numericId: '276',
    name: 'Almanya',
    continent: 'Avrupa',
    neighbors: ['FRA', 'GBR', 'POL', 'ITA', 'SWE'],
    seaRoutes: ['GBR', 'SWE'],
  },
  {
    id: 'POL',
    numericId: '616',
    name: 'Polonya',
    continent: 'Avrupa',
    neighbors: ['DEU', 'SWE', 'UKR', 'ROU', 'RUS'],
    seaRoutes: ['SWE'],
  },
  {
    id: 'ROU',
    numericId: '642',
    name: 'Romanya',
    continent: 'Avrupa',
    neighbors: ['POL', 'UKR', 'GRC', 'TUR'],
    seaRoutes: ['TUR'],
  },
  {
    id: 'UKR',
    numericId: '804',
    name: 'Ukrayna',
    continent: 'Avrupa',
    neighbors: ['POL', 'ROU', 'RUS', 'TUR'],
    seaRoutes: ['TUR'],
  },
  {
    id: 'NOR',
    numericId: '578',
    name: 'Norveç',
    continent: 'Avrupa',
    neighbors: ['GBR', 'SWE', 'FIN', 'RUS'],
    seaRoutes: ['GBR'],
  },
  {
    id: 'SWE',
    numericId: '752',
    name: 'İsveç',
    continent: 'Avrupa',
    neighbors: ['NOR', 'FIN', 'DEU', 'POL'],
    seaRoutes: ['DEU', 'POL'],
  },
  {
    id: 'FIN',
    numericId: '246',
    name: 'Finlandiya',
    continent: 'Avrupa',
    neighbors: ['NOR', 'SWE', 'RUS'],
  },
  {
    id: 'RUS',
    numericId: '643',
    name: 'Rusya',
    continent: 'Asya',
    neighbors: ['NOR', 'FIN', 'POL', 'UKR', 'TUR', 'KAZ', 'MNG', 'CHN', 'JPN', 'USA'],
    seaRoutes: ['TUR', 'JPN', 'USA'],
  },

  // ASYA
  {
    id: 'KAZ',
    numericId: '398',
    name: 'Kazakistan',
    continent: 'Asya',
    neighbors: ['RUS', 'CHN', 'IRN', 'PAK'],
  },
  {
    id: 'IRN',
    numericId: '364',
    name: 'İran',
    continent: 'Asya',
    neighbors: ['TUR', 'IRQ', 'KAZ', 'PAK', 'SAU'],
    seaRoutes: ['SAU'],
  },
  {
    id: 'IRQ',
    numericId: '368',
    name: 'Irak',
    continent: 'Asya',
    neighbors: ['TUR', 'IRN', 'SAU', 'EGY'],
  },
  {
    id: 'SAU',
    numericId: '682',
    name: 'Suudi Arabistan',
    continent: 'Asya',
    neighbors: ['IRQ', 'IRN', 'EGY', 'ETH'],
    seaRoutes: ['IRN', 'EGY', 'ETH'],
  },
  {
    id: 'PAK',
    numericId: '586',
    name: 'Pakistan',
    continent: 'Asya',
    neighbors: ['IRN', 'KAZ', 'CHN', 'IND'],
  },
  {
    id: 'IND',
    numericId: '356',
    name: 'Hindistan',
    continent: 'Asya',
    neighbors: ['PAK', 'CHN', 'THA', 'IDN'],
    seaRoutes: ['IDN'],
  },
  {
    id: 'MNG',
    numericId: '496',
    name: 'Moğolistan',
    continent: 'Asya',
    neighbors: ['RUS', 'CHN'],
  },
  {
    id: 'CHN',
    numericId: '156',
    name: 'Çin',
    continent: 'Asya',
    neighbors: ['RUS', 'KAZ', 'MNG', 'PAK', 'IND', 'THA', 'VNM', 'KOR', 'JPN'],
    seaRoutes: ['JPN'],
  },
  {
    id: 'KOR',
    numericId: '410',
    name: 'Güney Kore',
    continent: 'Asya',
    neighbors: ['CHN', 'JPN'],
    seaRoutes: ['JPN'],
  },
  {
    id: 'JPN',
    numericId: '392',
    name: 'Japonya',
    continent: 'Asya',
    neighbors: ['RUS', 'CHN', 'KOR', 'PHL', 'USA'],
    seaRoutes: ['RUS', 'CHN', 'KOR', 'PHL', 'USA'],
  },
  {
    id: 'THA',
    numericId: '764',
    name: 'Tayland',
    continent: 'Asya',
    neighbors: ['IND', 'CHN', 'VNM', 'IDN'],
    seaRoutes: ['IDN'],
  },
  {
    id: 'VNM',
    numericId: '704',
    name: 'Vietnam',
    continent: 'Asya',
    neighbors: ['CHN', 'THA', 'PHL'],
    seaRoutes: ['PHL'],
  },
  {
    id: 'PHL',
    numericId: '608',
    name: 'Filipinler',
    continent: 'Asya',
    neighbors: ['JPN', 'VNM', 'IDN'],
    seaRoutes: ['JPN', 'VNM', 'IDN'],
  },
  {
    id: 'IDN',
    numericId: '360',
    name: 'Endonezya',
    continent: 'Asya',
    neighbors: ['IND', 'THA', 'PHL', 'AUS'],
    seaRoutes: ['IND', 'THA', 'PHL', 'AUS'],
  },

  // OKYANUSYA
  {
    id: 'AUS',
    numericId: '036',
    name: 'Avustralya',
    continent: 'Okyanusya',
    neighbors: ['IDN', 'NZL'],
    seaRoutes: ['IDN', 'NZL'],
  },
  {
    id: 'NZL',
    numericId: '554',
    name: 'Yeni Zelanda',
    continent: 'Okyanusya',
    neighbors: ['AUS'],
    seaRoutes: ['AUS'],
  },

  // KUZEY AMERİKA
  {
    id: 'CAN',
    numericId: '124',
    name: 'Kanada',
    continent: 'Kuzey Amerika',
    neighbors: ['USA', 'GBR'],
    seaRoutes: ['GBR'],
  },
  {
    id: 'USA',
    numericId: '840',
    name: 'ABD',
    continent: 'Kuzey Amerika',
    neighbors: ['CAN', 'MEX', 'CUB', 'RUS', 'JPN'],
    seaRoutes: ['CUB', 'RUS', 'JPN'],
  },
  {
    id: 'MEX',
    numericId: '484',
    name: 'Meksika',
    continent: 'Kuzey Amerika',
    neighbors: ['USA', 'CUB', 'COL'],
    seaRoutes: ['CUB'],
  },
  {
    id: 'CUB',
    numericId: '192',
    name: 'Küba',
    continent: 'Kuzey Amerika',
    neighbors: ['USA', 'MEX', 'VEN', 'COL'],
    seaRoutes: ['USA', 'MEX', 'VEN', 'COL'],
  },

  // GÜNEY AMERİKA
  {
    id: 'COL',
    numericId: '170',
    name: 'Kolombiya',
    continent: 'Güney Amerika',
    neighbors: ['MEX', 'CUB', 'VEN', 'BRA', 'PER'],
    seaRoutes: ['CUB'],
  },
  {
    id: 'VEN',
    numericId: '862',
    name: 'Venezuela',
    continent: 'Güney Amerika',
    neighbors: ['CUB', 'COL', 'BRA'],
    seaRoutes: ['CUB'],
  },
  {
    id: 'PER',
    numericId: '604',
    name: 'Peru',
    continent: 'Güney Amerika',
    neighbors: ['COL', 'BRA', 'BOL', 'CHL'],
  },
  {
    id: 'BRA',
    numericId: '076',
    name: 'Brezilya',
    continent: 'Güney Amerika',
    neighbors: ['COL', 'VEN', 'PER', 'BOL', 'ARG', 'NGA'],
    seaRoutes: ['NGA'],
  },
  {
    id: 'BOL',
    numericId: '068',
    name: 'Bolivya',
    continent: 'Güney Amerika',
    neighbors: ['PER', 'BRA', 'ARG', 'CHL'],
  },
  {
    id: 'ARG',
    numericId: '032',
    name: 'Arjantin',
    continent: 'Güney Amerika',
    neighbors: ['BOL', 'BRA', 'CHL'],
  },
  {
    id: 'CHL',
    numericId: '152',
    name: 'Şili',
    continent: 'Güney Amerika',
    neighbors: ['PER', 'BOL', 'ARG'],
  },

  // AFRİKA
  {
    id: 'MAR',
    numericId: '504',
    name: 'Fas',
    continent: 'Afrika',
    neighbors: ['ESP', 'DZA'],
    seaRoutes: ['ESP'],
  },
  {
    id: 'DZA',
    numericId: '012',
    name: 'Cezayir',
    continent: 'Afrika',
    neighbors: ['ESP', 'MAR', 'LBY', 'NGA'],
    seaRoutes: ['ESP'],
  },
  {
    id: 'LBY',
    numericId: '434',
    name: 'Libya',
    continent: 'Afrika',
    neighbors: ['ITA', 'DZA', 'EGY', 'NGA'],
    seaRoutes: ['ITA'],
  },
  {
    id: 'EGY',
    numericId: '818',
    name: 'Mısır',
    continent: 'Afrika',
    neighbors: ['TUR', 'GRC', 'LBY', 'IRQ', 'SAU', 'ETH'],
    seaRoutes: ['TUR', 'GRC', 'SAU'],
  },
  {
    id: 'NGA',
    numericId: '566',
    name: 'Nijerya',
    continent: 'Afrika',
    neighbors: ['DZA', 'LBY', 'COD', 'BRA'],
    seaRoutes: ['BRA'],
  },
  {
    id: 'ETH',
    numericId: '231',
    name: 'Etiyopya',
    continent: 'Afrika',
    neighbors: ['EGY', 'SAU', 'KEN', 'COD'],
    seaRoutes: ['SAU'],
  },
  {
    id: 'KEN',
    numericId: '404',
    name: 'Kenya',
    continent: 'Afrika',
    neighbors: ['ETH', 'COD', 'ZAF'],
  },
  {
    id: 'COD',
    numericId: '180',
    name: 'Kongo DC',
    continent: 'Afrika',
    neighbors: ['NGA', 'ETH', 'KEN', 'ZAF'],
  },
  {
    id: 'ZAF',
    numericId: '710',
    name: 'Güney Afrika',
    continent: 'Afrika',
    neighbors: ['COD', 'KEN'],
  },
];

export const COUNTRY_BY_ID: Record<string, WorldCountry> = Object.fromEntries(
  WORLD_COUNTRIES.map((c) => [c.id, c])
);

export const COUNTRY_BY_NUMERIC_ID: Record<string, WorldCountry> = Object.fromEntries(
  WORLD_COUNTRIES.map((c) => [c.numericId, c])
);

export function getRankTitle(territoryCount: number): string {
  if (territoryCount >= 25) return 'Dünya Fatihi';
  if (territoryCount >= 18) return 'Python İmparatoru';
  if (territoryCount >= 13) return 'Algoritma Hükümdarı';
  if (territoryCount >= 9) return 'Modül Generali';
  if (territoryCount >= 6) return 'Fonksiyon Valisi';
  if (territoryCount >= 4) return 'Döngü Komutanı';
  if (territoryCount >= 2) return 'Sözdizimi Kaşifi';
  return 'Acemi Kodlayıcı';
}

export function calculateLevel(territoryCount: number): number {
  return Math.max(1, territoryCount);
}
