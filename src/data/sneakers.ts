import { SneakerModel, TrackBiome, Challenge } from '../types/game';

export const INITIAL_SNEAKERS: SneakerModel[] = [
  {
    id: 'aerofly-carbon',
    name: 'AeroFly Carbon X',
    brand: 'AeroLab',
    tagline: 'Dual Carbon Fiber Plate Marathon Weapon',
    category: 'Speed',
    price: 0, // Default starting shoe
    unlocked: true,
    stats: {
      speed: 8,
      spring: 9,
      cushion: 6,
      traction: 7,
    },
    colors: {
      upper: '#06b6d4', // Vibrant Cyan
      sole: '#10b981',  // Volt Emerald
      accent: '#facc15',// Racing Yellow
      laces: '#ffffff',
      glow: '#06b6d4',
    },
    specialPerk: 'Carbon Propulsion',
    perkDescription: 'Jumps reach 15% higher and glide further over hurdles',
  },
  {
    id: 'cloudstrata-max',
    name: 'CloudStrata Cushion',
    brand: 'CloudStrata',
    tagline: 'Zero-Gravity Nitrogen Infused Superfoam',
    category: 'Cushion',
    price: 350,
    unlocked: false,
    stats: {
      speed: 6,
      spring: 6,
      cushion: 10,
      traction: 8,
    },
    colors: {
      upper: '#f8fafc', // Clean Cloud White
      sole: '#38bdf8',  // Sky Air Pods
      accent: '#6366f1',// Indigo Swatch
      laces: '#38bdf8',
      glow: '#38bdf8',
    },
    specialPerk: 'Crease Armor',
    perkDescription: 'Starts every run with 1 free Crease Shield against obstacle collision',
  },
  {
    id: 'terragrip-lug',
    name: 'TerraGrip 3000',
    brand: 'TerraGrip',
    tagline: 'Vibram-Lugged All-Terrain Trail Beast',
    category: 'Trail',
    price: 600,
    unlocked: false,
    stats: {
      speed: 7,
      spring: 7,
      cushion: 8,
      traction: 10,
    },
    colors: {
      upper: '#334155', // Slate Trail
      sole: '#f97316',  // Blaze Orange Tread
      accent: '#84cc16',// Lime Trail Marker
      laces: '#f97316',
      glow: '#f97316',
    },
    specialPerk: 'Mud Immunity',
    perkDescription: 'Sprints straight through mud puddles without losing speed',
  },
  {
    id: 'cybervolt-photon',
    name: 'CyberVolt Photon',
    brand: 'VoltEdge',
    tagline: 'Superconducting Neon Velocity Racer',
    category: 'Futuristic',
    price: 1100,
    unlocked: false,
    stats: {
      speed: 10,
      spring: 8,
      cushion: 5,
      traction: 9,
    },
    colors: {
      upper: '#7c3aed', // Purple Upper
      sole: '#f43f5e',  // Hot Rose Sole
      accent: '#22d3ee',// Cyan Neon Stripe
      laces: '#22d3ee',
      glow: '#f43f5e',
    },
    specialPerk: 'Overclock Nitro',
    perkDescription: 'Boost meter charges 40% faster and boost lasts 2 seconds longer',
  },
  {
    id: 'hypebeast-gold',
    name: 'Hypebeast Golden Aglet',
    brand: 'ApexRun',
    tagline: 'Exclusive 24K Gilded Marathon Grail',
    category: 'Hypebeast',
    price: 2000,
    unlocked: false,
    stats: {
      speed: 9,
      spring: 9,
      cushion: 9,
      traction: 9,
    },
    colors: {
      upper: '#171717', // Midnight Jet Black
      sole: '#eab308',  // Liquid Gold
      accent: '#fbbf24',// Amber Trim
      laces: '#eab308',
      glow: '#eab308',
    },
    specialPerk: 'Golden Aglet Magnet',
    perkDescription: 'Doubles all collected Shoe Coins and extends magnet range',
  },
];

export const TRACK_BIOMES: TrackBiome[] = [
  {
    id: 'stadium-track',
    name: 'Olympic Tartan Track',
    trackColor: '#991b1b', // Red athletics track
    lineColor: '#ffffff',
    curbColor: '#ffffff',
    skyGradient: ['#0f172a', '#1e293b'],
    buildingColor: '#334155',
    accentGlow: '#ef4444',
    distanceThreshold: 0,
  },
  {
    id: 'urban-asphalt',
    name: 'Downtown Expressway',
    trackColor: '#18181b', // Dark asphalt
    lineColor: '#facc15', // Yellow road dash
    curbColor: '#ef4444',
    skyGradient: ['#020617', '#0f172a'],
    buildingColor: '#1e293b',
    accentGlow: '#06b6d4',
    distanceThreshold: 450,
  },
  {
    id: 'sunset-bridge',
    name: 'Sunset Coastway',
    trackColor: '#27272a',
    lineColor: '#fb923c',
    curbColor: '#f43f5e',
    skyGradient: ['#4c0519', '#831843'],
    buildingColor: '#701a75',
    accentGlow: '#f59e0b',
    distanceThreshold: 1100,
  },
  {
    id: 'cyber-avenue',
    name: 'Neo-Tokyo Circuit',
    trackColor: '#09090b',
    lineColor: '#06b6d4',
    curbColor: '#a855f7',
    skyGradient: ['#030712', '#2e1065'],
    buildingColor: '#111827',
    accentGlow: '#ec4899',
    distanceThreshold: 2000,
  },
];

export const DAILY_CHALLENGES: Challenge[] = [
  {
    id: 'ch-sprint-300',
    title: 'First Stride',
    targetMeters: 300,
    rewardCoins: 100,
    description: 'Sprint 300 meters in a single marathon run',
    medal: 'Bronze',
  },
  {
    id: 'ch-mile-750',
    title: 'Pace Setter',
    targetMeters: 750,
    rewardCoins: 250,
    description: 'Reach 750 meters and enter the Downtown Expressway',
    medal: 'Silver',
  },
  {
    id: 'ch-k-1500',
    title: 'Iron Sole',
    targetMeters: 1500,
    rewardCoins: 500,
    description: 'Conquer 1,500 meters and cross the Sunset Coastway',
    medal: 'Gold',
  },
  {
    id: 'ch-ultra-2500',
    title: 'Supersonic Marathoner',
    targetMeters: 2500,
    rewardCoins: 1000,
    description: 'Surpass 2,500 meters into the Neo-Tokyo Circuit',
    medal: 'Diamond',
  },
];
