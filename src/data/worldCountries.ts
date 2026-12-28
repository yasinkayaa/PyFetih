import { neighbors as computeTopoNeighbors } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';

export type ContinentName =
  | 'Avrupa'
  | 'Asya'
  | 'Kuzey Amerika'
  | 'Güney Amerika'
  | 'Afrika'
  | 'Okyanusya';

export interface WorldCountry {
  id: string; // 3-letter uppercase code (Convex countryId)
  geomKey: string; // Matches world-atlas numeric id or special name key
  name: string; // Turkish display name
  continent: ContinentName;
  neighbors: string[]; // Real land borders + maritime sea routes
  seaRoutes: string[]; // Maritime subset rendered as dashed sea lanes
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
  { name: 'Ateş Turuncusu', hex: '#EA580C' },
  { name: 'Fıstık Yeşili', hex: '#65A30D' },
  { name: 'Ege Deniz Yeşili', hex: '#0D9488' },
  { name: 'Orkide Fuşya', hex: '#C026D3' },
  { name: 'Güneş Sarısı', hex: '#EAB308' },
  { name: 'Mercan Kırmızısı', hex: '#F43F5E' },
  { name: 'Gök Mavisi', hex: '#0284C7' },
  { name: 'Nane Yeşili', hex: '#10B981' },
  { name: 'Ametist Eflatun', hex: '#9333EA' },
  { name: 'Bakır Bronz', hex: '#B45309' },
  { name: 'Nar Çiçeği', hex: '#EF4444' },
  { name: 'Buz Mavisi', hex: '#38BDF8' },
  { name: 'Çayır Yeşili', hex: '#22C55E' },
  { name: 'Lavanta', hex: '#A855F7' },
  { name: 'Şeftali Mercan', hex: '#FB7185' },
  { name: 'Mandalina', hex: '#F97316' },
  { name: 'Limon Sarısı', hex: '#84CC16' },
  { name: 'Camgöbeği', hex: '#06B6D4' },
  { name: 'Safir', hex: '#3B82F6' },
  { name: 'Vişne Bordo', hex: '#BE123C' },
  { name: 'Karamel Kehribar', hex: '#F59E0B' },
  { name: 'Sardunya Pembe', hex: '#EC4899' },
  { name: 'Menekşe', hex: '#6366F1' },
  { name: 'Akuamarin', hex: '#14B8A6' },
] as const;

interface CountryMeta {
  id: string;
  name: string;
  continent: ContinentName;
}

// Complete Turkish catalog for all 175 inhabited territories in world-atlas/countries-110m.json
const META_BY_GEOM_KEY: Record<string, CountryMeta> = {
  // AVRUPA
  '008': { id: 'ALB', name: 'Arnavutluk', continent: 'Avrupa' },
  '040': { id: 'AUT', name: 'Avusturya', continent: 'Avrupa' },
  '056': { id: 'BEL', name: 'Belçika', continent: 'Avrupa' },
  '070': { id: 'BIH', name: 'Bosna-Hersek', continent: 'Avrupa' },
  '100': { id: 'BGR', name: 'Bulgaristan', continent: 'Avrupa' },
  '112': { id: 'BLR', name: 'Belarus', continent: 'Avrupa' },
  '191': { id: 'HRV', name: 'Hırvatistan', continent: 'Avrupa' },
  '196': { id: 'CYP', name: 'Güney Kıbrıs', continent: 'Avrupa' },
  '203': { id: 'CZE', name: 'Çekya', continent: 'Avrupa' },
  '208': { id: 'DNK', name: 'Danimarka', continent: 'Avrupa' },
  '233': { id: 'EST', name: 'Estonya', continent: 'Avrupa' },
  '246': { id: 'FIN', name: 'Finlandiya', continent: 'Avrupa' },
  '250': { id: 'FRA', name: 'Fransa', continent: 'Avrupa' },
  '276': { id: 'DEU', name: 'Almanya', continent: 'Avrupa' },
  '300': { id: 'GRC', name: 'Yunanistan', continent: 'Avrupa' },
  '348': { id: 'HUN', name: 'Macaristan', continent: 'Avrupa' },
  '352': { id: 'ISL', name: 'İzlanda', continent: 'Avrupa' },
  '372': { id: 'IRL', name: 'İrlanda', continent: 'Avrupa' },
  '380': { id: 'ITA', name: 'İtalya', continent: 'Avrupa' },
  '428': { id: 'LVA', name: 'Letonya', continent: 'Avrupa' },
  '440': { id: 'LTU', name: 'Litvanya', continent: 'Avrupa' },
  '442': { id: 'LUX', name: 'Lüksemburg', continent: 'Avrupa' },
  '498': { id: 'MDA', name: 'Moldova', continent: 'Avrupa' },
  '499': { id: 'MNE', name: 'Karadağ', continent: 'Avrupa' },
  '528': { id: 'NLD', name: 'Hollanda', continent: 'Avrupa' },
  '578': { id: 'NOR', name: 'Norveç', continent: 'Avrupa' },
  '616': { id: 'POL', name: 'Polonya', continent: 'Avrupa' },
  '620': { id: 'PRT', name: 'Portekiz', continent: 'Avrupa' },
  '642': { id: 'ROU', name: 'Romanya', continent: 'Avrupa' },
  '688': { id: 'SRB', name: 'Sırbistan', continent: 'Avrupa' },
  '703': { id: 'SVK', name: 'Slovakya', continent: 'Avrupa' },
  '705': { id: 'SVN', name: 'Slovenya', continent: 'Avrupa' },
  '724': { id: 'ESP', name: 'İspanya', continent: 'Avrupa' },
  '752': { id: 'SWE', name: 'İsveç', continent: 'Avrupa' },
  '756': { id: 'CHE', name: 'İsviçre', continent: 'Avrupa' },
  '792': { id: 'TUR', name: 'Türkiye', continent: 'Avrupa' },
  '804': { id: 'UKR', name: 'Ukrayna', continent: 'Avrupa' },
  '807': { id: 'MKD', name: 'Kuzey Makedonya', continent: 'Avrupa' },
  '826': { id: 'GBR', name: 'Birleşik Krallık', continent: 'Avrupa' },
  'name:Kosovo': { id: 'KOS', name: 'Kosova', continent: 'Avrupa' },
  'name:N. Cyprus': { id: 'NCY', name: 'Kuzey Kıbrıs', continent: 'Avrupa' },

  // ASYA
  '004': { id: 'AFG', name: 'Afganistan', continent: 'Asya' },
  '031': { id: 'AZE', name: 'Azerbaycan', continent: 'Asya' },
  '050': { id: 'BGD', name: 'Bangladeş', continent: 'Asya' },
  '051': { id: 'ARM', name: 'Ermenistan', continent: 'Asya' },
  '064': { id: 'BTN', name: 'Butan', continent: 'Asya' },
  '096': { id: 'BRN', name: 'Brunei', continent: 'Asya' },
  '104': { id: 'MMR', name: 'Myanmar', continent: 'Asya' },
  '116': { id: 'KHM', name: 'Kamboçya', continent: 'Asya' },
  '144': { id: 'LKA', name: 'Sri Lanka', continent: 'Asya' },
  '156': { id: 'CHN', name: 'Çin', continent: 'Asya' },
  '158': { id: 'TWN', name: 'Tayvan', continent: 'Asya' },
  '268': { id: 'GEO', name: 'Gürcistan', continent: 'Asya' },
  '275': { id: 'PSE', name: 'Filistin', continent: 'Asya' },
  '356': { id: 'IND', name: 'Hindistan', continent: 'Asya' },
  '360': { id: 'IDN', name: 'Endonezya', continent: 'Asya' },
  '364': { id: 'IRN', name: 'İran', continent: 'Asya' },
  '368': { id: 'IRQ', name: 'Irak', continent: 'Asya' },
  '376': { id: 'ISR', name: 'İsrail', continent: 'Asya' },
  '392': { id: 'JPN', name: 'Japonya', continent: 'Asya' },
  '398': { id: 'KAZ', name: 'Kazakistan', continent: 'Asya' },
  '400': { id: 'JOR', name: 'Ürdün', continent: 'Asya' },
  '408': { id: 'PRK', name: 'Kuzey Kore', continent: 'Asya' },
  '410': { id: 'KOR', name: 'Güney Kore', continent: 'Asya' },
  '414': { id: 'KWT', name: 'Kuveyt', continent: 'Asya' },
  '417': { id: 'KGZ', name: 'Kırgızistan', continent: 'Asya' },
  '418': { id: 'LAO', name: 'Laos', continent: 'Asya' },
  '422': { id: 'LBN', name: 'Lübnan', continent: 'Asya' },
  '458': { id: 'MYS', name: 'Malezya', continent: 'Asya' },
  '496': { id: 'MNG', name: 'Moğolistan', continent: 'Asya' },
  '512': { id: 'OMN', name: 'Umman', continent: 'Asya' },
  '524': { id: 'NPL', name: 'Nepal', continent: 'Asya' },
  '586': { id: 'PAK', name: 'Pakistan', continent: 'Asya' },
  '608': { id: 'PHL', name: 'Filipinler', continent: 'Asya' },
  '626': { id: 'TLS', name: 'Doğu Timor', continent: 'Asya' },
  '634': { id: 'QAT', name: 'Katar', continent: 'Asya' },
  '643': { id: 'RUS', name: 'Rusya', continent: 'Asya' },
  '682': { id: 'SAU', name: 'Suudi Arabistan', continent: 'Asya' },
  '704': { id: 'VNM', name: 'Vietnam', continent: 'Asya' },
  '760': { id: 'SYR', name: 'Suriye', continent: 'Asya' },
  '762': { id: 'TJK', name: 'Tacikistan', continent: 'Asya' },
  '764': { id: 'THA', name: 'Tayland', continent: 'Asya' },
  '784': { id: 'ARE', name: 'Birleşik Arap Emirlikleri', continent: 'Asya' },
  '795': { id: 'TKM', name: 'Türkmenistan', continent: 'Asya' },
  '860': { id: 'UZB', name: 'Özbekistan', continent: 'Asya' },
  '887': { id: 'YEM', name: 'Yemen', continent: 'Asya' },

  // KUZEY AMERİKA
  '044': { id: 'BHS', name: 'Bahamalar', continent: 'Kuzey Amerika' },
  '084': { id: 'BLZ', name: 'Belize', continent: 'Kuzey Amerika' },
  '124': { id: 'CAN', name: 'Kanada', continent: 'Kuzey Amerika' },
  '188': { id: 'CRI', name: 'Kosta Rika', continent: 'Kuzey Amerika' },
  '192': { id: 'CUB', name: 'Küba', continent: 'Kuzey Amerika' },
  '214': { id: 'DOM', name: 'Dominik Cumhuriyeti', continent: 'Kuzey Amerika' },
  '222': { id: 'SLV', name: 'El Salvador', continent: 'Kuzey Amerika' },
  '304': { id: 'GRL', name: 'Grönland', continent: 'Kuzey Amerika' },
  '320': { id: 'GTM', name: 'Guatemala', continent: 'Kuzey Amerika' },
  '332': { id: 'HTI', name: 'Haiti', continent: 'Kuzey Amerika' },
  '340': { id: 'HND', name: 'Honduras', continent: 'Kuzey Amerika' },
  '388': { id: 'JAM', name: 'Jamaika', continent: 'Kuzey Amerika' },
  '484': { id: 'MEX', name: 'Meksika', continent: 'Kuzey Amerika' },
  '558': { id: 'NIC', name: 'Nikaragua', continent: 'Kuzey Amerika' },
  '591': { id: 'PAN', name: 'Panama', continent: 'Kuzey Amerika' },
  '630': { id: 'PRI', name: 'Porto Riko', continent: 'Kuzey Amerika' },
  '780': { id: 'TTO', name: 'Trinidad ve Tobago', continent: 'Kuzey Amerika' },
  '840': { id: 'USA', name: 'ABD', continent: 'Kuzey Amerika' },

  // GÜNEY AMERİKA
  '032': { id: 'ARG', name: 'Arjantin', continent: 'Güney Amerika' },
  '068': { id: 'BOL', name: 'Bolivya', continent: 'Güney Amerika' },
  '076': { id: 'BRA', name: 'Brezilya', continent: 'Güney Amerika' },
  '152': { id: 'CHL', name: 'Şili', continent: 'Güney Amerika' },
  '170': { id: 'COL', name: 'Kolombiya', continent: 'Güney Amerika' },
  '218': { id: 'ECU', name: 'Ekvador', continent: 'Güney Amerika' },
  '238': { id: 'FLK', name: 'Falkland Adaları', continent: 'Güney Amerika' },
  '328': { id: 'GUY', name: 'Guyana', continent: 'Güney Amerika' },
  '600': { id: 'PRY', name: 'Paraguay', continent: 'Güney Amerika' },
  '604': { id: 'PER', name: 'Peru', continent: 'Güney Amerika' },
  '740': { id: 'SUR', name: 'Surinam', continent: 'Güney Amerika' },
  '858': { id: 'URY', name: 'Uruguay', continent: 'Güney Amerika' },
  '862': { id: 'VEN', name: 'Venezuela', continent: 'Güney Amerika' },

  // AFRİKA
  '012': { id: 'DZA', name: 'Cezayir', continent: 'Afrika' },
  '024': { id: 'AGO', name: 'Angola', continent: 'Afrika' },
  '072': { id: 'BWA', name: 'Botsvana', continent: 'Afrika' },
  '108': { id: 'BDI', name: 'Burundi', continent: 'Afrika' },
  '120': { id: 'CMR', name: 'Kamerun', continent: 'Afrika' },
  '140': { id: 'CAF', name: 'Orta Afrika Cumhuriyeti', continent: 'Afrika' },
  '148': { id: 'TCD', name: 'Çad', continent: 'Afrika' },
  '178': { id: 'COG', name: 'Kongo Cumhuriyeti', continent: 'Afrika' },
  '180': { id: 'COD', name: 'Kongo DC', continent: 'Afrika' },
  '204': { id: 'BEN', name: 'Benin', continent: 'Afrika' },
  '226': { id: 'GNQ', name: 'Ekvator Ginesi', continent: 'Afrika' },
  '231': { id: 'ETH', name: 'Etiyopya', continent: 'Afrika' },
  '232': { id: 'ERI', name: 'Eritre', continent: 'Afrika' },
  '262': { id: 'DJI', name: 'Cibuti', continent: 'Afrika' },
  '266': { id: 'GAB', name: 'Gabon', continent: 'Afrika' },
  '270': { id: 'GMB', name: 'Gambiya', continent: 'Afrika' },
  '288': { id: 'GHA', name: 'Gana', continent: 'Afrika' },
  '324': { id: 'GIN', name: 'Gine', continent: 'Afrika' },
  '384': { id: 'CIV', name: 'Fildişi Sahili', continent: 'Afrika' },
  '404': { id: 'KEN', name: 'Kenya', continent: 'Afrika' },
  '426': { id: 'LSO', name: 'Lesotho', continent: 'Afrika' },
  '430': { id: 'LBR', name: 'Liberya', continent: 'Afrika' },
  '434': { id: 'LBY', name: 'Libya', continent: 'Afrika' },
  '450': { id: 'MDG', name: 'Madagaskar', continent: 'Afrika' },
  '454': { id: 'MWI', name: 'Malavi', continent: 'Afrika' },
  '466': { id: 'MLI', name: 'Mali', continent: 'Afrika' },
  '478': { id: 'MRT', name: 'Moritanya', continent: 'Afrika' },
  '504': { id: 'MAR', name: 'Fas', continent: 'Afrika' },
  '508': { id: 'MOZ', name: 'Mozambik', continent: 'Afrika' },
  '516': { id: 'NAM', name: 'Namibya', continent: 'Afrika' },
  '562': { id: 'NER', name: 'Nijer', continent: 'Afrika' },
  '566': { id: 'NGA', name: 'Nijerya', continent: 'Afrika' },
  '624': { id: 'GNB', name: 'Gine-Bissau', continent: 'Afrika' },
  '646': { id: 'RWA', name: 'Ruanda', continent: 'Afrika' },
  '686': { id: 'SEN', name: 'Senegal', continent: 'Afrika' },
  '694': { id: 'SLE', name: 'Sierra Leone', continent: 'Afrika' },
  '706': { id: 'SOM', name: 'Somali', continent: 'Afrika' },
  '710': { id: 'ZAF', name: 'Güney Afrika', continent: 'Afrika' },
  '716': { id: 'ZWE', name: 'Zimbabve', continent: 'Afrika' },
  '728': { id: 'SSD', name: 'Güney Sudan', continent: 'Afrika' },
  '729': { id: 'SDN', name: 'Sudan', continent: 'Afrika' },
  '732': { id: 'ESH', name: 'Batı Sahra', continent: 'Afrika' },
  '748': { id: 'SWZ', name: 'Esvatini', continent: 'Afrika' },
  '768': { id: 'TGO', name: 'Togo', continent: 'Afrika' },
  '788': { id: 'TUN', name: 'Tunus', continent: 'Afrika' },
  '800': { id: 'UGA', name: 'Uganda', continent: 'Afrika' },
  '818': { id: 'EGY', name: 'Mısır', continent: 'Afrika' },
  '834': { id: 'TZA', name: 'Tanzanya', continent: 'Afrika' },
  '854': { id: 'BFA', name: 'Burkina Faso', continent: 'Afrika' },
  '894': { id: 'ZMB', name: 'Zambiya', continent: 'Afrika' },
  'name:Somaliland': { id: 'SML', name: 'Somaliland', continent: 'Afrika' },

  // OKYANUSYA
  '036': { id: 'AUS', name: 'Avustralya', continent: 'Okyanusya' },
  '090': { id: 'SLB', name: 'Solomon Adaları', continent: 'Okyanusya' },
  '242': { id: 'FJI', name: 'Fiji', continent: 'Okyanusya' },
  '540': { id: 'NCL', name: 'Yeni Kaledonya', continent: 'Okyanusya' },
  '548': { id: 'VUT', name: 'Vanuatu', continent: 'Okyanusya' },
  '554': { id: 'NZL', name: 'Yeni Zelanda', continent: 'Okyanusya' },
  '598': { id: 'PNG', name: 'Papua Yeni Gine', continent: 'Okyanusya' },
};

// Strategic bidirectional sea corridors so island nations and straits connect cleanly
const MARITIME_LINKS: [string, string][] = [
  ['GBR', 'FRA'],
  ['GBR', 'NOR'],
  ['GBR', 'NLD'],
  ['GBR', 'BEL'],
  ['GBR', 'ISL'],
  ['ISL', 'GRL'],
  ['ISL', 'NOR'],
  ['GRL', 'CAN'],
  ['DNK', 'SWE'],
  ['DNK', 'NOR'],
  ['FIN', 'EST'],
  ['ESP', 'MAR'],
  ['ITA', 'TUN'],
  ['ITA', 'GRC'],
  ['ITA', 'HRV'],
  ['TUR', 'NCY'],
  ['TUR', 'CYP'],
  ['TUR', 'UKR'],
  ['TUR', 'RUS'],
  ['GRC', 'CYP'],
  ['GRC', 'EGY'],
  ['EGY', 'SAU'],
  ['YEM', 'DJI'],
  ['YEM', 'ERI'],
  ['OMN', 'IRN'],
  ['ARE', 'IRN'],
  ['IND', 'LKA'],
  ['CHN', 'TWN'],
  ['TWN', 'PHL'],
  ['TWN', 'JPN'],
  ['KOR', 'JPN'],
  ['RUS', 'JPN'],
  ['JPN', 'PHL'],
  ['PHL', 'IDN'],
  ['PHL', 'MYS'],
  ['IDN', 'MYS'],
  ['IDN', 'AUS'],
  ['TLS', 'AUS'],
  ['PNG', 'AUS'],
  ['PNG', 'SLB'],
  ['SLB', 'VUT'],
  ['VUT', 'NCL'],
  ['VUT', 'FJI'],
  ['NCL', 'AUS'],
  ['NCL', 'NZL'],
  ['AUS', 'NZL'],
  ['FJI', 'NZL'],
  ['MDG', 'MOZ'],
  ['USA', 'CUB'],
  ['USA', 'BHS'],
  ['USA', 'RUS'],
  ['CUB', 'MEX'],
  ['CUB', 'BHS'],
  ['CUB', 'JAM'],
  ['CUB', 'HTI'],
  ['DOM', 'PRI'],
  ['PRI', 'VEN'],
  ['TTO', 'VEN'],
  ['ARG', 'FLK'],
];

export function getGeometryKey(rawId: string | number | undefined, name?: string): string {
  if (rawId !== undefined && rawId !== null && String(rawId).trim() !== '') {
    return String(rawId).padStart(3, '0');
  }
  return `name:${name ?? ''}`;
}

function buildWorldCountries(): WorldCountry[] {
  const topology = worldAtlas as unknown as Topology<{
    countries: GeometryCollection<{ name: string }>;
  }>;
  const geoms = topology.objects.countries.geometries;
  const landAdjIndices = computeTopoNeighbors(geoms);

  // Map geometry array index -> CountryMeta
  const metaAtIndex: (CountryMeta | null)[] = geoms.map((g) => {
    const gTyped = g as { id?: string | number; properties?: { name?: string } };
    const key = getGeometryKey(gTyped.id, gTyped.properties?.name);
    return META_BY_GEOM_KEY[key] ?? null;
  });

  const neighborSets: Record<string, Set<string>> = {};
  const seaSets: Record<string, Set<string>> = {};

  for (let i = 0; i < geoms.length; i++) {
    const meta = metaAtIndex[i];
    if (!meta) continue;
    if (!neighborSets[meta.id]) neighborSets[meta.id] = new Set<string>();
    if (!seaSets[meta.id]) seaSets[meta.id] = new Set<string>();

    for (const nIdx of landAdjIndices[i] ?? []) {
      const nMeta = metaAtIndex[nIdx];
      if (nMeta && nMeta.id !== meta.id) {
        neighborSets[meta.id].add(nMeta.id);
      }
    }
  }

  for (const [a, b] of MARITIME_LINKS) {
    if (!neighborSets[a] || !neighborSets[b]) continue;
    if (!neighborSets[a].has(b)) {
      neighborSets[a].add(b);
      seaSets[a].add(b);
    }
    if (!neighborSets[b].has(a)) {
      neighborSets[b].add(a);
      seaSets[b].add(a);
    }
  }

  const seenIds = new Set<string>();
  const countries: WorldCountry[] = [];

  for (let i = 0; i < geoms.length; i++) {
    const gTyped = geoms[i] as { id?: string | number; properties?: { name?: string } };
    const key = getGeometryKey(gTyped.id, gTyped.properties?.name);
    const meta = META_BY_GEOM_KEY[key];
    if (!meta || seenIds.has(meta.id)) continue;
    seenIds.add(meta.id);

    countries.push({
      id: meta.id,
      geomKey: key,
      name: meta.name,
      continent: meta.continent,
      neighbors: Array.from(neighborSets[meta.id] ?? []),
      seaRoutes: Array.from(seaSets[meta.id] ?? []),
    });
  }

  return countries.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
}

export const WORLD_COUNTRIES: WorldCountry[] = buildWorldCountries();

export const COUNTRY_BY_ID: Record<string, WorldCountry> = Object.fromEntries(
  WORLD_COUNTRIES.map((c) => [c.id, c])
);

export const COUNTRY_BY_GEOM_KEY: Record<string, WorldCountry> = Object.fromEntries(
  WORLD_COUNTRIES.map((c) => [c.geomKey, c])
);

export function getRankTitle(territoryCount: number): string {
  if (territoryCount >= 50) return 'Dünya Fatihi';
  if (territoryCount >= 30) return 'Python İmparatoru';
  if (territoryCount >= 20) return 'Algoritma Hükümdarı';
  if (territoryCount >= 12) return 'Kıta Generali';
  if (territoryCount >= 7) return 'Bölge Valisi';
  if (territoryCount >= 4) return 'Döngü Komutanı';
  if (territoryCount >= 2) return 'Sözdizimi Kaşifi';
  return 'Acemi Kodlayıcı';
}

export function calculateLevel(territoryCount: number): number {
  return Math.max(1, territoryCount);
}
