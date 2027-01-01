import { useState } from 'react';
import { SneakerModel, PlayerProfile } from '../types/game';
import { SneakerPreview } from './SneakerPreview';
import { sounds } from '../utils/audio';

interface SneakerLockerProps {
  sneakers: SneakerModel[];
  profile: PlayerProfile;
  onEquipSneaker: (sneakerId: string) => void;
  onUnlockSneaker: (sneakerId: string, cost: number) => void;
  onUpgradePart: (partKey: keyof PlayerProfile['upgrades'], cost: number) => void;
  onBack: () => void;
}

export function SneakerLocker({
  sneakers,
  profile,
  onEquipSneaker,
  onUnlockSneaker,
  onUpgradePart,
  onBack,
}: SneakerLockerProps) {
  const [selectedSneakerId, setSelectedSneakerId] = useState<string>(profile.equippedSneakerId);
  const [activeTab, setActiveTab] = useState<'collection' | 'tuning'>('collection');
  const [headerImgLoaded, setHeaderImgLoaded] = useState(true);

  const selectedSneaker = sneakers.find((s) => s.id === selectedSneakerId) || sneakers[0];
  const isUnlocked = profile.unlockedSneakerIds.includes(selectedSneaker.id);
  const isEquipped = profile.equippedSneakerId === selectedSneaker.id;

  const handleSelect = (s: SneakerModel) => {
    sounds.playClick();
    setSelectedSneakerId(s.id);
  };

  const handleEquip = () => {
    sounds.playStep(1.2);
    onEquipSneaker(selectedSneaker.id);
  };

  const handleUnlock = () => {
    if (profile.coins >= selectedSneaker.price) {
      sounds.playBoost();
      onUnlockSneaker(selectedSneaker.id, selectedSneaker.price);
    }
  };

  // Upgrades
  const upgradeCosts = {
    speedBoost: 150 + profile.upgrades.speedBoost * 100,
    springPlate: 150 + profile.upgrades.springPlate * 100,
    cushionFoam: 150 + profile.upgrades.cushionFoam * 100,
    magnetDuration: 150 + profile.upgrades.magnetDuration * 100,
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-neutral-950 text-neutral-100 overflow-hidden">
      {/* HEADER BAR */}
      <header className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-neutral-800 bg-neutral-900/60 backdrop-blur">
        <button
          onClick={() => {
            sounds.playClick();
            onBack();
          }}
          className="flex items-center gap-1.5 text-xs font-semibold text-neutral-300 hover:text-white"
        >
          <span>←</span>
          <span>Back</span>
        </button>

        <span className="font-display font-black text-sm uppercase tracking-wider text-white">
          Sneaker Locker Room
        </span>

        {/* Coins indicator */}
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-700/60 text-xs font-mono-nums font-bold text-amber-300">
          <span>👟</span>
          <span>{profile.coins}</span>
        </div>
      </header>

      {/* TABS: Collection vs Tuning */}
      <div className="flex border-b border-neutral-800 bg-neutral-900/30">
        <button
          onClick={() => {
            sounds.playClick();
            setActiveTab('collection');
          }}
          className={`flex-1 py-2.5 text-xs font-semibold transition-colors border-b-2 ${
            activeTab === 'collection'
              ? 'border-emerald-400 text-white bg-neutral-900/60'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          Grail Showcase
        </button>
        <button
          onClick={() => {
            sounds.playClick();
            setActiveTab('tuning');
          }}
          className={`flex-1 py-2.5 text-xs font-semibold transition-colors border-b-2 ${
            activeTab === 'tuning'
              ? 'border-emerald-400 text-white bg-neutral-900/60'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          Lab Tuning & Mods
        </button>
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'collection' ? (
          <>
            {/* HERO PREVIEW OF CURRENTLY SELECTED SNEAKER */}
            <div className="relative rounded-2xl bg-gradient-to-b from-neutral-900 via-neutral-900/80 to-neutral-950 border border-neutral-800 p-4 flex flex-col items-center">
              {/* Locker Art Banner subtle overlay */}
              <div className="absolute top-0 right-0 w-32 h-24 opacity-20 pointer-events-none overflow-hidden rounded-tr-2xl">
                <img
                  src="/src/assets/images/sneaker_box_locker_1791301105327.jpg"
                  alt="Locker Art"
                  referrerPolicy="no-referrer"
                  onError={() => setHeaderImgLoaded(false)}
                  className={`w-full h-full object-cover ${headerImgLoaded ? 'block' : 'hidden'}`}
                />
              </div>

              {/* Sneaker Preview Canvas */}
              <div className="h-36 flex items-center justify-center">
                <SneakerPreview
                  sneaker={selectedSneaker}
                  width={280}
                  height={140}
                  scale={1.35}
                  animated={true}
                />
              </div>

              {/* Shoe details */}
              <div className="w-full flex items-start justify-between mt-1">
                <div>
                  <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                    {selectedSneaker.brand} · {selectedSneaker.category}
                  </div>
                  <h3 className="font-display text-xl font-black text-white">
                    {selectedSneaker.name}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    {selectedSneaker.tagline}
                  </p>
                </div>

                {isEquipped ? (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    EQUIPPED
                  </span>
                ) : isUnlocked ? (
                  <span className="text-[11px] font-semibold text-neutral-400">
                    OWNED
                  </span>
                ) : (
                  <div className="flex items-center gap-1 text-xs font-bold text-amber-300 font-mono-nums">
                    <span>👟</span>
                    <span>{selectedSneaker.price}</span>
                  </div>
                )}
              </div>

              {/* Perk Callout */}
              <div className="w-full mt-3 p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center gap-2">
                <span className="text-base">⚡</span>
                <div className="flex-1 text-xs">
                  <span className="font-bold text-neutral-200">{selectedSneaker.specialPerk}: </span>
                  <span className="text-neutral-400">{selectedSneaker.perkDescription}</span>
                </div>
              </div>

              {/* Stat Progress Bars */}
              <div className="w-full grid grid-cols-2 gap-x-4 gap-y-2 mt-3 pt-3 border-t border-neutral-800/80">
                <div>
                  <div className="flex justify-between text-[11px] text-neutral-400 font-semibold mb-1">
                    <span>Speed</span>
                    <span className="font-mono-nums">{selectedSneaker.stats.speed}/10</span>
                  </div>
                  <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 rounded-full"
                      style={{ width: `${selectedSneaker.stats.speed * 10}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-neutral-400 font-semibold mb-1">
                    <span>Spring Bounce</span>
                    <span className="font-mono-nums">{selectedSneaker.stats.spring}/10</span>
                  </div>
                  <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 rounded-full"
                      style={{ width: `${selectedSneaker.stats.spring * 10}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-neutral-400 font-semibold mb-1">
                    <span>Foam Cushion</span>
                    <span className="font-mono-nums">{selectedSneaker.stats.cushion}/10</span>
                  </div>
                  <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-400 rounded-full"
                      style={{ width: `${selectedSneaker.stats.cushion * 10}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-neutral-400 font-semibold mb-1">
                    <span>Track Traction</span>
                    <span className="font-mono-nums">{selectedSneaker.stats.traction}/10</span>
                  </div>
                  <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full"
                      style={{ width: `${selectedSneaker.stats.traction * 10}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action: Equip or Unlock Button */}
              <div className="w-full mt-4">
                {isEquipped ? (
                  <button
                    disabled
                    className="w-full py-2.5 rounded-xl bg-neutral-800 text-neutral-500 font-bold text-xs uppercase cursor-default"
                  >
                    Currently In Stride
                  </button>
                ) : isUnlocked ? (
                  <button
                    onClick={handleEquip}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-display font-black text-xs uppercase tracking-wider active:scale-95 transition-transform"
                  >
                    Equip Sneaker
                  </button>
                ) : (
                  <button
                    onClick={handleUnlock}
                    disabled={profile.coins < selectedSneaker.price}
                    className={`w-full py-2.5 rounded-xl font-display font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-transform active:scale-95 ${
                      profile.coins >= selectedSneaker.price
                        ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950'
                        : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                    }`}
                  >
                    <span>Unlock for {selectedSneaker.price} Coins</span>
                  </button>
                )}
              </div>
            </div>

            {/* SNEAKER THUMBNAIL SELECTOR GRID */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Available Silhouettes
              </div>
              <div className="grid grid-cols-1 gap-2">
                {sneakers.map((s) => {
                  const unlocked = profile.unlockedSneakerIds.includes(s.id);
                  const isCur = s.id === selectedSneakerId;

                  return (
                    <div
                      key={s.id}
                      onClick={() => handleSelect(s)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isCur
                          ? 'bg-neutral-900 border-emerald-500/80'
                          : 'bg-neutral-900/50 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-lg shadow"
                          style={{ backgroundColor: s.colors.upper }}
                        >
                          👟
                        </div>
                        <div>
                          <div className="font-semibold text-xs text-white flex items-center gap-2">
                            <span>{s.name}</span>
                            {profile.equippedSneakerId === s.id && (
                              <span className="text-[10px] text-emerald-400">● Active</span>
                            )}
                          </div>
                          <div className="text-[11px] text-neutral-400">{s.tagline}</div>
                        </div>
                      </div>

                      <div>
                        {unlocked ? (
                          <span className="text-xs text-neutral-400">Owned</span>
                        ) : (
                          <span className="text-xs font-bold text-amber-300 font-mono-nums flex items-center gap-1">
                            <span>👟</span>
                            <span>{s.price}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          /* TUNING & MODS STATION */
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs text-neutral-400">
              Tune your footwear lab components to permanently augment all sneakers in your collection!
            </div>

            {/* Carbon Plate Upgrade */}
            <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-white">Carbon Fiber Spring Plate</div>
                <div className="text-[11px] text-neutral-400">
                  Tier {profile.upgrades.springPlate}/5 · +Jump Velocity & Air Hang
                </div>
              </div>
              <button
                onClick={() => {
                  if (profile.coins >= upgradeCosts.springPlate && profile.upgrades.springPlate < 5) {
                    sounds.playCoin();
                    onUpgradePart('springPlate', upgradeCosts.springPlate);
                  }
                }}
                disabled={profile.upgrades.springPlate >= 5 || profile.coins < upgradeCosts.springPlate}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono-nums ${
                  profile.upgrades.springPlate >= 5
                    ? 'bg-neutral-800 text-neutral-500'
                    : profile.coins >= upgradeCosts.springPlate
                    ? 'bg-amber-400 text-neutral-950 active:scale-95'
                    : 'bg-neutral-800 text-neutral-500'
                }`}
              >
                {profile.upgrades.springPlate >= 5 ? 'MAX' : `${upgradeCosts.springPlate} 👟`}
              </button>
            </div>

            {/* Nitrogen Cushion Upgrade */}
            <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-white">Supercritical Nitrogen Cushion</div>
                <div className="text-[11px] text-neutral-400">
                  Tier {profile.upgrades.cushionFoam}/5 · +Shield Protection & Soft Landings
                </div>
              </div>
              <button
                onClick={() => {
                  if (profile.coins >= upgradeCosts.cushionFoam && profile.upgrades.cushionFoam < 5) {
                    sounds.playCoin();
                    onUpgradePart('cushionFoam', upgradeCosts.cushionFoam);
                  }
                }}
                disabled={profile.upgrades.cushionFoam >= 5 || profile.coins < upgradeCosts.cushionFoam}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono-nums ${
                  profile.upgrades.cushionFoam >= 5
                    ? 'bg-neutral-800 text-neutral-500'
                    : profile.coins >= upgradeCosts.cushionFoam
                    ? 'bg-amber-400 text-neutral-950 active:scale-95'
                    : 'bg-neutral-800 text-neutral-500'
                }`}
              >
                {profile.upgrades.cushionFoam >= 5 ? 'MAX' : `${upgradeCosts.cushionFoam} 👟`}
              </button>
            </div>

            {/* Aerodynamic Upper Upgrade */}
            <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-white">Aerodynamic VaporWeave Mesh</div>
                <div className="text-[11px] text-neutral-400">
                  Tier {profile.upgrades.speedBoost}/5 · +Top Sprint Velocity
                </div>
              </div>
              <button
                onClick={() => {
                  if (profile.coins >= upgradeCosts.speedBoost && profile.upgrades.speedBoost < 5) {
                    sounds.playCoin();
                    onUpgradePart('speedBoost', upgradeCosts.speedBoost);
                  }
                }}
                disabled={profile.upgrades.speedBoost >= 5 || profile.coins < upgradeCosts.speedBoost}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono-nums ${
                  profile.upgrades.speedBoost >= 5
                    ? 'bg-neutral-800 text-neutral-500'
                    : profile.coins >= upgradeCosts.speedBoost
                    ? 'bg-amber-400 text-neutral-950 active:scale-95'
                    : 'bg-neutral-800 text-neutral-500'
                }`}
              >
                {profile.upgrades.speedBoost >= 5 ? 'MAX' : `${upgradeCosts.speedBoost} 👟`}
              </button>
            </div>

            {/* Golden Aglet Magnet Upgrade */}
            <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-white">Aglet Magnetizer Coil</div>
                <div className="text-[11px] text-neutral-400">
                  Tier {profile.upgrades.magnetDuration}/5 · +Magnet Pull Duration
                </div>
              </div>
              <button
                onClick={() => {
                  if (profile.coins >= upgradeCosts.magnetDuration && profile.upgrades.magnetDuration < 5) {
                    sounds.playCoin();
                    onUpgradePart('magnetDuration', upgradeCosts.magnetDuration);
                  }
                }}
                disabled={profile.upgrades.magnetDuration >= 5 || profile.coins < upgradeCosts.magnetDuration}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono-nums ${
                  profile.upgrades.magnetDuration >= 5
                    ? 'bg-neutral-800 text-neutral-500'
                    : profile.coins >= upgradeCosts.magnetDuration
                    ? 'bg-amber-400 text-neutral-950 active:scale-95'
                    : 'bg-neutral-800 text-neutral-500'
                }`}
              >
                {profile.upgrades.magnetDuration >= 5 ? 'MAX' : `${upgradeCosts.magnetDuration} 👟`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
