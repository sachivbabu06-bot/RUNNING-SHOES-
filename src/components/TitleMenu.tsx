import { useState } from 'react';
import { SneakerModel, PlayerProfile } from '../types/game';
import { SneakerPreview } from './SneakerPreview';
import { sounds } from '../utils/audio';

interface TitleMenuProps {
  sneaker: SneakerModel;
  profile: PlayerProfile;
  onStartGame: () => void;
  onOpenLocker: () => void;
  onOpenChallenges: () => void;
  onOpenSettings: () => void;
}

export function TitleMenu({
  sneaker,
  profile,
  onStartGame,
  onOpenLocker,
  onOpenChallenges,
  onOpenSettings,
}: TitleMenuProps) {
  const [imgLoaded, setImgLoaded] = useState(true);

  return (
    <div className="relative w-full h-full flex flex-col justify-between overflow-y-auto overflow-x-hidden p-4 bg-neutral-950 text-neutral-100">
      {/* Background Hero Banner Accent */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-35 z-0">
        <img
          src="/src/assets/images/game_sneaker_hero_1791301090920.jpg"
          alt="Athletic Running Shoe"
          referrerPolicy="no-referrer"
          onError={() => setImgLoaded(false)}
          className={`w-full h-72 object-cover object-center filter saturate-150 ${imgLoaded ? 'block' : 'hidden'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/60 via-neutral-950/90 to-neutral-950" />
      </div>

      {/* TOP BAR: Brand Wordmark, Coins Bank, Settings */}
      <header className="relative z-10 flex items-center justify-between py-2 border-b border-neutral-800/80">
        <div className="flex flex-col">
          <span className="font-display text-xl font-black tracking-wider text-white uppercase italic">
            Sole Surge
          </span>
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <span>Endless Stride</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400 font-mono-nums">Season 1</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Shoe Coins Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900/90 border border-neutral-700/60">
            <span className="text-xs">👟</span>
            <span className="font-display font-bold text-amber-300 text-sm font-mono-nums">
              {profile.coins}
            </span>
          </div>

          {/* Settings Button */}
          <button
            onClick={() => {
              sounds.playClick();
              onOpenSettings();
            }}
            className="w-9 h-9 rounded-xl bg-neutral-900/90 border border-neutral-700/60 flex items-center justify-center text-neutral-300 active:scale-95 transition-transform"
            aria-label="Settings"
          >
            ⚙️
          </button>
        </div>
      </header>

      {/* CENTER STAGE: Sneaker Showcase & Stats */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto py-4">
        {/* Sneaker Podium Preview */}
        <div className="relative w-full max-w-[320px] h-44 flex items-center justify-center">
          {/* Radial Podium Glow */}
          <div
            className="absolute w-52 h-52 rounded-full filter blur-2xl opacity-25 pointer-events-none"
            style={{ backgroundColor: sneaker.colors.glow || '#06b6d4' }}
          />

          <SneakerPreview
            sneaker={sneaker}
            width={300}
            height={160}
            scale={1.4}
            animated={true}
          />
        </div>

        {/* Sneaker Info */}
        <div className="text-center mt-2">
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            {sneaker.brand}
          </div>
          <h2 className="font-display text-2xl font-black text-white tracking-tight mt-0.5">
            {sneaker.name}
          </h2>
          <p className="text-xs text-neutral-400 mt-1 max-w-[280px] mx-auto">
            {sneaker.tagline}
          </p>

          {/* Perk Pill */}
          <div className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs">
            <span className="text-emerald-400">⚡</span>
            <span className="font-semibold text-white">{sneaker.specialPerk}:</span>
            <span className="text-neutral-400 truncate max-w-[180px]">{sneaker.perkDescription}</span>
          </div>
        </div>

        {/* Sneaker Quick Stats Bar */}
        <div className="w-full max-w-[300px] grid grid-cols-4 gap-2 mt-4 text-center">
          <div className="p-2 rounded-xl bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] text-neutral-400 font-semibold uppercase">Speed</div>
            <div className="font-display font-black text-white text-sm font-mono-nums mt-0.5">
              {sneaker.stats.speed}/10
            </div>
          </div>
          <div className="p-2 rounded-xl bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] text-neutral-400 font-semibold uppercase">Spring</div>
            <div className="font-display font-black text-white text-sm font-mono-nums mt-0.5">
              {sneaker.stats.spring}/10
            </div>
          </div>
          <div className="p-2 rounded-xl bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] text-neutral-400 font-semibold uppercase">Cushion</div>
            <div className="font-display font-black text-white text-sm font-mono-nums mt-0.5">
              {sneaker.stats.cushion}/10
            </div>
          </div>
          <div className="p-2 rounded-xl bg-neutral-900/60 border border-neutral-800">
            <div className="text-[10px] text-neutral-400 font-semibold uppercase">Grip</div>
            <div className="font-display font-black text-white text-sm font-mono-nums mt-0.5">
              {sneaker.stats.traction}/10
            </div>
          </div>
        </div>

        {/* High Score & Total Meters */}
        <div className="w-full max-w-[300px] flex items-center justify-between mt-3 px-3 py-2 rounded-xl bg-neutral-900/40 border border-neutral-800/80 text-xs">
          <div className="flex items-center gap-1.5 text-neutral-400">
            <span>🏆 Best:</span>
            <span className="font-display font-black text-amber-300 font-mono-nums">
              {profile.highScoreDistance}m
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-neutral-400">
            <span>Total:</span>
            <span className="font-display font-semibold text-neutral-200 font-mono-nums">
              {Math.floor(profile.totalDistanceRun)}m
            </span>
          </div>
        </div>
      </div>

      {/* BOTTOM ACTIONS: START SPRINT & NAVIGATION */}
      <footer className="relative z-10 flex flex-col gap-2.5 pt-2">
        {/* Main Big Sprint Button */}
        <button
          onClick={() => {
            sounds.playBoost();
            onStartGame();
          }}
          className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 text-neutral-950 font-display font-black text-lg tracking-wider uppercase flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 active:scale-[0.98] transition-transform cursor-pointer"
        >
          <span>START SPRINT</span>
          <span className="text-xl">⚡</span>
        </button>

        {/* Secondary Row: Sneaker Locker & Challenges */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              sounds.playClick();
              onOpenLocker();
            }}
            className="h-11 rounded-xl bg-neutral-900 border border-neutral-700/80 text-neutral-100 font-medium text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <span>👟 Sneaker Locker</span>
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onOpenChallenges();
            }}
            className="h-11 rounded-xl bg-neutral-900 border border-neutral-700/80 text-neutral-100 font-medium text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <span>🎯 Daily Medals</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
