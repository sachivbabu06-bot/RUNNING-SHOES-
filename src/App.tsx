/**
 * Sole Surge: Running Shoes Mobile Runner
 * Mobile-first high-octane endless running shoe game.
 */

import { useState, useEffect } from 'react';
import { GameState, PlayerProfile } from './types/game';
import { INITIAL_SNEAKERS } from './data/sneakers';
import { GameCanvas } from './components/GameCanvas';
import { TitleMenu } from './components/TitleMenu';
import { SneakerLocker } from './components/SneakerLocker';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { ChallengesModal } from './components/ChallengesModal';
import { SettingsModal } from './components/SettingsModal';

const STORAGE_KEY = 'solesurge_player_profile_v1';

const DEFAULT_PROFILE: PlayerProfile = {
  coins: 120, // Starting gift
  highScoreDistance: 0,
  totalDistanceRun: 0,
  totalSteps: 0,
  equippedSneakerId: 'aerofly-carbon',
  unlockedSneakerIds: ['aerofly-carbon'],
  upgrades: {
    speedBoost: 0,
    springPlate: 0,
    cushionFoam: 0,
    magnetDuration: 0,
  },
  completedChallenges: [],
};

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_PROFILE;
  });

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [runKey, setRunKey] = useState<number>(1);
  const [isPhoneFrame, setIsPhoneFrame] = useState<boolean>(true);

  const [lastRunStats, setLastRunStats] = useState({
    distance: 0,
    coins: 0,
    steps: 0,
  });
  const [isNewRecord, setIsNewRecord] = useState(false);

  // Sync profile to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  // Active equipped sneaker
  const equippedSneaker =
    INITIAL_SNEAKERS.find((s) => s.id === profile.equippedSneakerId) || INITIAL_SNEAKERS[0];

  // Upgraded stats merged into active sneaker
  const tunedSneaker = {
    ...equippedSneaker,
    stats: {
      speed: Math.min(10, equippedSneaker.stats.speed + profile.upgrades.speedBoost * 0.4),
      spring: Math.min(10, equippedSneaker.stats.spring + profile.upgrades.springPlate * 0.4),
      cushion: Math.min(10, equippedSneaker.stats.cushion + profile.upgrades.cushionFoam * 0.4),
      traction: Math.min(10, equippedSneaker.stats.traction + profile.upgrades.speedBoost * 0.2),
    },
  };

  const handleStartGame = () => {
    setGameState('PLAYING');
    setRunKey((k) => k + 1);
  };

  const handleGameOver = (finalStats: { distance: number; coins: number; steps: number }) => {
    setLastRunStats(finalStats);
    const newRecord = finalStats.distance > profile.highScoreDistance;
    setIsNewRecord(newRecord);

    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + finalStats.coins,
      highScoreDistance: Math.max(prev.highScoreDistance, finalStats.distance),
      totalDistanceRun: prev.totalDistanceRun + finalStats.distance,
      totalSteps: prev.totalSteps + finalStats.steps,
    }));

    setGameState('GAME_OVER');
  };

  const handleEquipSneaker = (sneakerId: string) => {
    setProfile((prev) => ({
      ...prev,
      equippedSneakerId: sneakerId,
    }));
  };

  const handleUnlockSneaker = (sneakerId: string, cost: number) => {
    setProfile((prev) => {
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedSneakerIds: [...prev.unlockedSneakerIds, sneakerId],
        equippedSneakerId: sneakerId,
      };
    });
  };

  const handleUpgradePart = (partKey: keyof PlayerProfile['upgrades'], cost: number) => {
    setProfile((prev) => {
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        upgrades: {
          ...prev.upgrades,
          [partKey]: prev.upgrades[partKey] + 1,
        },
      };
    });
  };

  const handleClaimReward = (challengeId: string, reward: number) => {
    setProfile((prev) => {
      if (prev.completedChallenges.includes(challengeId)) return prev;
      return {
        ...prev,
        coins: prev.coins + reward,
        completedChallenges: [...prev.completedChallenges, challengeId],
      };
    });
  };

  const handleResetData = () => {
    setProfile(DEFAULT_PROFILE);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-neutral-950 font-sans text-neutral-100 overflow-hidden">
      {/* DESKTOP BACKGROUND DECORATION */}
      <div className="fixed inset-0 pointer-events-none hidden md:block overflow-hidden opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/30 rounded-full filter blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/30 rounded-full filter blur-3xl" />
      </div>

      {/* DESKTOP DESK CONTROLS TOP BAR */}
      <div className="fixed top-4 right-4 z-40 hidden md:flex items-center gap-2 bg-neutral-900/90 backdrop-blur px-3 py-1.5 rounded-full border border-neutral-800 text-xs text-neutral-400">
        <span>Display Mode:</span>
        <button
          onClick={() => setIsPhoneFrame(!isPhoneFrame)}
          className="font-semibold text-emerald-400 hover:text-emerald-300"
        >
          {isPhoneFrame ? '📱 Mobile Mockup' : '🖥️ Expanded'}
        </button>
      </div>

      {/* MOBILE DEVICE CONTAINER */}
      <main
        className={`relative flex flex-col overflow-hidden bg-neutral-950 transition-all ${
          isPhoneFrame
            ? 'w-full h-full sm:w-[412px] sm:h-[840px] sm:max-h-[96vh] sm:rounded-[44px] sm:border-[8px] sm:border-neutral-800 sm:shadow-[0_0_60px_rgba(0,0,0,0.8)]'
            : 'w-full h-full'
        }`}
      >
        {/* PHONE SPEAKER NOTCH / ISLAND (Desktop mockup aesthetic) */}
        {isPhoneFrame && (
          <div className="hidden sm:flex absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-neutral-900 rounded-full z-40 items-center justify-center">
            <div className="w-8 h-1 bg-neutral-800 rounded-full" />
          </div>
        )}

        {/* ACTIVE GAME CANVAS (Rendered when PLAYING or PAUSED or GAME_OVER) */}
        {(gameState === 'PLAYING' || gameState === 'PAUSED' || gameState === 'GAME_OVER') && (
          <div className="w-full h-full relative">
            <GameCanvas
              key={runKey}
              sneaker={tunedSneaker}
              onGameOver={handleGameOver}
              onPause={() => setGameState('PAUSED')}
              isPaused={gameState === 'PAUSED'}
            />

            {/* PAUSE MODAL OVERLAY */}
            {gameState === 'PAUSED' && (
              <PauseModal
                onResume={() => setGameState('PLAYING')}
                onRestart={handleStartGame}
                onQuit={() => setGameState('TITLE_MENU')}
              />
            )}

            {/* GAME OVER MODAL OVERLAY */}
            {gameState === 'GAME_OVER' && (
              <GameOverModal
                stats={lastRunStats}
                isNewRecord={isNewRecord}
                sneaker={tunedSneaker}
                onRestart={handleStartGame}
                onOpenLocker={() => setGameState('SNEAKER_LOCKER')}
                onHome={() => setGameState('TITLE_MENU')}
              />
            )}
          </div>
        )}

        {/* TITLE MENU */}
        {gameState === 'TITLE_MENU' && (
          <TitleMenu
            sneaker={tunedSneaker}
            profile={profile}
            onStartGame={handleStartGame}
            onOpenLocker={() => setGameState('SNEAKER_LOCKER')}
            onOpenChallenges={() => setGameState('CHALLENGES')}
            onOpenSettings={() => setGameState('SETTINGS')}
          />
        )}

        {/* SNEAKER LOCKER / CLOSET */}
        {gameState === 'SNEAKER_LOCKER' && (
          <SneakerLocker
            sneakers={INITIAL_SNEAKERS}
            profile={profile}
            onEquipSneaker={handleEquipSneaker}
            onUnlockSneaker={handleUnlockSneaker}
            onUpgradePart={handleUpgradePart}
            onBack={() => setGameState('TITLE_MENU')}
          />
        )}

        {/* DAILY SPRINT CHALLENGES */}
        {gameState === 'CHALLENGES' && (
          <ChallengesModal
            profile={profile}
            onClaimReward={handleClaimReward}
            onBack={() => setGameState('TITLE_MENU')}
          />
        )}

        {/* SETTINGS & CONTROLS */}
        {gameState === 'SETTINGS' && (
          <SettingsModal
            onBack={() => setGameState('TITLE_MENU')}
            onResetData={handleResetData}
          />
        )}
      </main>
    </div>
  );
}
