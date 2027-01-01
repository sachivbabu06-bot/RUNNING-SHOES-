export type GameState = 
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'GAME_OVER'
  | 'SNEAKER_LOCKER'
  | 'CHALLENGES'
  | 'SETTINGS';

export interface SneakerStats {
  speed: number;       // Base top speed (1 - 10)
  spring: number;      // Jump height / air hang time (1 - 10)
  cushion: number;     // Shield recharge / landing recovery (1 - 10)
  traction: number;    // Lateral lane switch responsiveness & hazard immunity (1 - 10)
}

export interface SneakerModel {
  id: string;
  name: string;
  brand: string;
  tagline: string;
  category: 'Speed' | 'Cushion' | 'Trail' | 'Futuristic' | 'Hypebeast';
  price: number;
  unlocked: boolean;
  stats: SneakerStats;
  colors: {
    upper: string;
    sole: string;
    accent: string;
    laces: string;
    glow: string;
  };
  specialPerk: string;
  perkDescription: string;
}

export type ObstacleType = 
  | 'HURDLE'        // Must jump
  | 'PUDDLE'        // Slows down unless jumped or high traction
  | 'BARRIER_HIGH'  // Caution tape / overhead hurdle: must slide
  | 'SPRING_PAD'    // Super bounce pad launch
  | 'COIN'          // Golden aglet pickup
  | 'ENERGY_GEL'    // Fills boost meter
  | 'SHIELD'        // Crease protector shield
  | 'MAGNET';       // Attracts coins

export interface ActiveObstacle {
  id: number;
  type: ObstacleType;
  lane: number;     // 0 = Left, 1 = Center, 2 = Right
  z: number;        // Distance down track ahead of player
  y: number;        // Height offset (for aerial coins or overhead barriers)
  collected?: boolean;
}

export interface TrackBiome {
  id: string;
  name: string;
  trackColor: string;
  lineColor: string;
  curbColor: string;
  skyGradient: [string, string];
  buildingColor: string;
  accentGlow: string;
  distanceThreshold: number;
}

export interface PlayerProfile {
  coins: number;
  highScoreDistance: number;
  totalDistanceRun: number;
  totalSteps: number;
  equippedSneakerId: string;
  unlockedSneakerIds: string[];
  upgrades: {
    speedBoost: number;    // 0 to 5
    springPlate: number;   // 0 to 5
    cushionFoam: number;   // 0 to 5
    magnetDuration: number;// 0 to 5
  };
  completedChallenges: string[];
}

export interface Challenge {
  id: string;
  title: string;
  targetMeters: number;
  rewardCoins: number;
  description: string;
  medal: 'Bronze' | 'Silver' | 'Gold' | 'Diamond';
}
