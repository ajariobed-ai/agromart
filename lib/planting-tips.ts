export const AGRO_ZONES = [
  'humid_forest',
  'derived_savanna',
  'southern_guinea_savanna',
  'northern_guinea_savanna',
  'sudan_savanna',
  'sahel_savanna',
] as const

export type AgroZone = (typeof AGRO_ZONES)[number]

export type CropId = 'maize' | 'rice' | 'cassava' | 'yam' | 'cowpea' | 'tomato' | 'pepper'

export type PlantingTip = {
  id: CropId
  name: string
  monthsByZone: Record<AgroZone, number[]>
  inSeasonTip: string
  preparationTip: string
  careTip: string
  sources: { label: string; href: string }[]
}

// The state-level zone is the predominant zone listed by NAERLS. Some states
// span more than one zone; the card reminds farmers to use local rainfall cues.
const STATE_ZONE_GROUPS: Record<AgroZone, readonly string[]> = {
  humid_forest: [
    'Abia', 'Akwa Ibom', 'Anambra', 'Bayelsa', 'Cross River', 'Delta', 'Ebonyi',
    'Edo', 'Imo', 'Lagos', 'Ondo', 'Rivers',
  ],
  derived_savanna: [
    'Benue', 'Ekiti', 'Enugu', 'FCT (Abuja)', 'Kogi', 'Kwara', 'Nasarawa', 'Ogun',
    'Osun', 'Oyo', 'Plateau', 'Taraba',
  ],
  southern_guinea_savanna: ['Adamawa', 'Niger'],
  northern_guinea_savanna: ['Bauchi', 'Gombe', 'Kaduna'],
  sudan_savanna: ['Jigawa', 'Kano', 'Katsina', 'Kebbi', 'Sokoto', 'Zamfara'],
  sahel_savanna: ['Borno', 'Yobe'],
}

const STATE_ZONE = new Map<string, AgroZone>(
  Object.entries(STATE_ZONE_GROUPS).flatMap(([zone, states]) =>
    states.map((state) => [normalizeState(state), zone as AgroZone] as const)
  )
)

function normalizeState(state: string): string {
  return state.trim().toLocaleLowerCase().replaceAll('-', ' ').replaceAll(/\s+/g, ' ')
}

export function getAgroZoneForState(state: string): AgroZone | null {
  return STATE_ZONE.get(normalizeState(state)) ?? null
}

export const AGRO_ZONE_LABELS: Record<AgroZone, string> = {
  humid_forest: 'Humid forest',
  derived_savanna: 'Derived savanna',
  southern_guinea_savanna: 'Southern Guinea savanna',
  northern_guinea_savanna: 'Northern Guinea savanna',
  sudan_savanna: 'Sudan savanna',
  sahel_savanna: 'Sahel savanna',
}

const forestSavanna: Record<AgroZone, number[]> = {
  humid_forest: [2, 3, 7, 8],
  derived_savanna: [3, 4, 5, 6],
  southern_guinea_savanna: [3, 4, 5, 6],
  northern_guinea_savanna: [4, 5, 6],
  sudan_savanna: [5, 6],
  sahel_savanna: [5, 6],
}

const savannaSeason: Record<AgroZone, number[]> = {
  humid_forest: [3, 4],
  derived_savanna: [4, 5, 6],
  southern_guinea_savanna: [4, 5, 6],
  northern_guinea_savanna: [5, 6],
  sudan_savanna: [5, 6],
  sahel_savanna: [5, 6],
}

const cassavaSeason: Record<AgroZone, number[]> = {
  humid_forest: [3, 4, 5, 6, 7, 8],
  derived_savanna: [4, 5, 6, 7],
  southern_guinea_savanna: [5, 6, 7],
  northern_guinea_savanna: [6, 7, 8],
  sudan_savanna: [6, 7],
  sahel_savanna: [7, 8],
}

const cowpeaSeason: Record<AgroZone, number[]> = {
  humid_forest: [6, 7, 8],
  derived_savanna: [6, 7, 8],
  southern_guinea_savanna: [8],
  northern_guinea_savanna: [7, 8],
  sudan_savanna: [6, 7],
  sahel_savanna: [6],
}

const tomatoSeason: Record<AgroZone, number[]> = {
  humid_forest: [2, 3, 8, 9],
  derived_savanna: [2, 3, 8, 9],
  southern_guinea_savanna: [3, 4, 8, 9],
  northern_guinea_savanna: [8, 9, 10],
  sudan_savanna: [8, 9, 10, 11],
  sahel_savanna: [9, 10, 12],
}

const pepperSeason: Record<AgroZone, number[]> = {
  humid_forest: [3, 4, 5, 6, 7],
  derived_savanna: [3, 4, 5, 6, 7],
  southern_guinea_savanna: [3, 4, 5, 6, 7],
  northern_guinea_savanna: [4, 5, 6, 7],
  sudan_savanna: [4, 5, 6, 7],
  sahel_savanna: [4, 5, 6, 7],
}

const sources = {
  naerlsCalendar: { label: 'NAERLS state ecological zones', href: 'https://nfhl.naerls.gov.ng/index.php?action=faq&cat=1&id=1&artlang=en' },
  maize: { label: 'NAERLS maize planting guidance', href: 'https://nfhl.naerls.gov.ng/index.php?action=overview&lang=en&sid=415842' },
  rice: { label: 'NAERLS rice planting guidance', href: 'https://nfhl.naerls.gov.ng/index.php?action=faq&artlang=en&cat=41&id=52' },
  cassava: { label: 'IITA cassava guide for Nigeria', href: 'https://www.iita.org/wp-content/uploads/2016/06/Growing_cassava_commercially_in_Nigeria_an_illustrated_guide.pdf' },
  yam: { label: 'IITA yam field-bank planting guidance', href: 'https://www.iita.org/wp-content/uploads/2017/SOP_for_IITA_Fieldbank.pdf' },
  cowpea: { label: 'NAERLS cowpea planting dates', href: 'https://nfhl.naerls.gov.ng/index.php?solution_id=1068' },
  tomato: { label: 'NAERLS tomato production guidance', href: 'https://nfhl.naerls.gov.ng/index.php?action=faq&artlang=en&cat=131&id=26&lang=en&sid=416980' },
  pepper: { label: 'NAERLS pepper production practices', href: 'https://kms.naerls.gov.ng/variety/viewdetails/261' },
  faoCalendar: { label: 'FAO Nigeria crop calendar', href: 'https://cb.apps.fao.org/country.jsp?code=NGA' },
}

export const PLANTING_TIPS: PlantingTip[] = [
  {
    id: 'maize', name: 'Maize', monthsByZone: forestSavanna,
    inSeasonTip: 'Sow when rains are established, preferably soon after a good rain. The start of reliable rains changes by ecological zone and from year to year.',
    preparationTip: 'Prepare the field before the rains. Use viable seed suited to your area and plan to sow when dependable rains are established.',
    careTip: 'Keep the young field free of weeds and monitor moisture after sowing. Avoid planting into a short, isolated rain followed by a dry spell.',
    sources: [sources.maize, sources.naerlsCalendar, sources.faoCalendar],
  },
  {
    id: 'rice', name: 'Rice', monthsByZone: savannaSeason,
    inSeasonTip: 'Time sowing to established rains in rain-fed fields. NAERLS guidance gives mid-March to mid-April for forest areas and mid-May to mid-June for savanna areas, depending on rainfall.',
    preparationTip: 'Choose a field with good water retention and drainage, and prepare the nursery or direct-seeding plan before the local sowing window.',
    careTip: 'For nursery-grown rice, NAERLS guidance recommends transplanting seedlings at about 21 days or the 2–6 leaf stage. Manage water and weeds throughout establishment.',
    sources: [sources.rice, sources.naerlsCalendar, sources.faoCalendar],
  },
  {
    id: 'cassava', name: 'Cassava', monthsByZone: cassavaSeason,
    inSeasonTip: 'Plant healthy stem cuttings as the local growing season begins. Use cuttings around 20–25 cm long and avoid planting in dry conditions where early rains stop quickly.',
    preparationTip: 'Select healthy planting stems and prepare cuttings close to planting time. In two-rainy-season areas, the main season is generally preferable; local calendars may also support a minor season.',
    careTip: 'Check sprouting and replace failed stands early. Choose vertical or angled planting to suit the soil and the harvest method.',
    sources: [sources.cassava, sources.naerlsCalendar, sources.faoCalendar],
  },
  {
    id: 'yam', name: 'Yam', monthsByZone: forestSavanna,
    inSeasonTip: 'Plant seed yams or setts after the rains are steady, not at the first sign of rain. The IITA field guidance gives mid-March to the end of May for its Nigerian yam-belt context.',
    preparationTip: 'Prepare mounds or ridges and select healthy seed yams before the local rains are established. The exact window shifts northward with rainfall.',
    careTip: 'Maintain soil moisture during establishment and plan for staking and weed control as vines grow.',
    sources: [sources.yam, sources.naerlsCalendar, sources.faoCalendar],
  },
  {
    id: 'cowpea', name: 'Beans (cowpea)', monthsByZone: cowpeaSeason,
    inSeasonTip: 'Choose an early or medium-maturing variety suited to your zone. In northern Nigeria, planting dates vary by zone: roughly mid-to-late June in Sahel, late June to July in Sudan savanna, late July to early August in Northern Guinea savanna, and late August in Southern Guinea savanna.',
    preparationTip: 'Select a variety and seed source for your ecological zone before the rains reach the recommended window. Cowpea flowering and maturity can respond to day length and variety.',
    careTip: 'Monitor flowering and pod formation. Plan harvest so mature pods can dry in suitable weather, and check local extension guidance for pest management.',
    sources: [sources.cowpea, sources.naerlsCalendar, sources.faoCalendar],
  },
  {
    id: 'tomato', name: 'Tomato', monthsByZone: tomatoSeason,
    inSeasonTip: 'Start with a variety recommended for your area and season. NAERLS notes that planting dates depend on location; its Sahel Tylka guidance lists September, October, and December.',
    preparationTip: 'Prepare a clean nursery bed or seed trays and choose a variety that suits the local season. For dry-season production, ensure irrigation is available before transplanting.',
    careTip: 'Keep moisture steady during vegetative growth and early flowering, avoid waterlogging, and inspect plants regularly for pests and disease.',
    sources: [sources.tomato, sources.naerlsCalendar, sources.faoCalendar],
  },
  {
    id: 'pepper', name: 'Pepper', monthsByZone: pepperSeason,
    inSeasonTip: 'NAERLS production guidance lists April–July for rainy-season planting. Confirm the timing for your variety and local rainfall before sowing or transplanting.',
    preparationTip: 'Prepare a nursery and well-drained field before the local planting period. Secure water access if you plan to grow outside the rainy season.',
    careTip: 'Keep the field weeded, use mulch where appropriate to conserve soil moisture, and inspect plants regularly for pests and disease.',
    sources: [sources.pepper, sources.naerlsCalendar, sources.faoCalendar],
  },
]

export function getNigeriaMonth(date = new Date()): number {
  return Number(new Intl.DateTimeFormat('en', { month: 'numeric', timeZone: 'Africa/Lagos' }).format(date))
}

export function monthName(month: number): string {
  const date = new Date(Date.UTC(2020, month - 1, 1, 12))
  return new Intl.DateTimeFormat('en-NG', { month: 'long', timeZone: 'UTC' }).format(date)
}

export function getPlantingAdvice(cropId: CropId, zone: AgroZone | null, month: number) {
  const crop = PLANTING_TIPS.find((tip) => tip.id === cropId)
  if (!crop) return null
  if (!zone) return { crop, inWindow: null, nextMonth: null, advice: crop.preparationTip }
  const months = crop.monthsByZone[zone]
  const inWindow = months.includes(month)
  const nextMonth = months.find((candidate) => candidate > month) ?? months[0]
  const nextMonthLabel = monthName(nextMonth)
  return {
    crop,
    inWindow,
    nextMonth: nextMonthLabel,
    advice: inWindow ? crop.inSeasonTip : crop.preparationTip,
  }
}

export function getInitialPlantingTipIndex(zone: AgroZone | null, month: number): number {
  const currentIndex = PLANTING_TIPS.findIndex((crop) => getPlantingAdvice(crop.id, zone, month)?.inWindow)
  return currentIndex >= 0 ? currentIndex : 0
}
