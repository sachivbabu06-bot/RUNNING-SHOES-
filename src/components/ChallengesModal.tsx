import { DAILY_CHALLENGES } from '../data/sneakers';
import { PlayerProfile } from '../types/game';
import { sounds } from '../utils/audio';

interface ChallengesModalProps {
  profile: PlayerProfile;
  onClaimReward: (challengeId: string, reward: number) => void;
  onBack: () => void;
}

export function ChallengesModal({
  profile,
  onClaimReward,
  onBack,
}: ChallengesModalProps) {
  const getMedalEmoji = (medal: string) => {
    switch (medal) {
      case 'Bronze': return '🥉';
      case 'Silver': return '🥈';
      case 'Gold': return '🥇';
      case 'Diamond': return '💎';
      default: return '🏅';
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-neutral-950 text-neutral-100 overflow-hidden">
      {/* HEADER */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-neutral-800 bg-neutral-900/60 backdrop-blur">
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
          Sprint Challenges
        </span>

        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-700/60 text-xs font-mono-nums font-bold text-amber-300">
          <span>👟</span>
          <span>{profile.coins}</span>
        </div>
      </header>

      {/* CHALLENGES LIST */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <div className="p-3 rounded-2xl bg-gradient-to-r from-neutral-900 to-neutral-950 border border-neutral-800 text-xs text-neutral-400">
          Push your maximum stride in marathon runs to earn commemorative sprint medals and bonus Shoe Coins!
        </div>

        {DAILY_CHALLENGES.map((ch) => {
          const isCompleted = profile.highScoreDistance >= ch.targetMeters;
          const isClaimed = profile.completedChallenges.includes(ch.id);

          return (
            <div
              key={ch.id}
              className={`p-3.5 rounded-2xl border transition-all ${
                isClaimed
                  ? 'bg-neutral-900/40 border-neutral-800/60 opacity-80'
                  : isCompleted
                  ? 'bg-neutral-900 border-amber-500/60'
                  : 'bg-neutral-900/60 border-neutral-800'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{getMedalEmoji(ch.medal)}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-white">{ch.title}</h4>
                      <span className="text-[10px] uppercase font-bold text-neutral-400">
                        {ch.medal}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mt-0.5">{ch.description}</p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold font-mono-nums text-amber-300">
                    +{ch.rewardCoins} 👟
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-400 font-semibold mb-1">
                <span>Progress: {Math.min(profile.highScoreDistance, ch.targetMeters)} / {ch.targetMeters}m</span>
                <span className="font-mono-nums">
                  {Math.min(100, Math.floor((profile.highScoreDistance / ch.targetMeters) * 100))}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full"
                  style={{
                    width: `${Math.min(100, (profile.highScoreDistance / ch.targetMeters) * 100)}%`,
                  }}
                />
              </div>

              {/* Action */}
              <div className="mt-3">
                {isClaimed ? (
                  <span className="block text-center text-[11px] font-bold text-neutral-500 uppercase">
                    ✓ Reward Claimed
                  </span>
                ) : isCompleted ? (
                  <button
                    onClick={() => {
                      sounds.playCoin();
                      onClaimReward(ch.id, ch.rewardCoins);
                    }}
                    className="w-full py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-display font-black text-xs uppercase tracking-wider active:scale-95 transition-transform"
                  >
                    Claim +{ch.rewardCoins} Coins!
                  </button>
                ) : (
                  <span className="block text-center text-[11px] text-neutral-500">
                    Need {ch.targetMeters - profile.highScoreDistance} more meters
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
