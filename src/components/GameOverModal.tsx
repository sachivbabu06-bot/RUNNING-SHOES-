import { SneakerModel } from '../types/game';
import { SneakerPreview } from './SneakerPreview';
import { sounds } from '../utils/audio';

interface GameOverModalProps {
  stats: {
    distance: number;
    coins: number;
    steps: number;
  };
  isNewRecord: boolean;
  sneaker: SneakerModel;
  onRestart: () => void;
  onOpenLocker: () => void;
  onHome: () => void;
}

export function GameOverModal({
  stats,
  isNewRecord,
  sneaker,
  onRestart,
  onOpenLocker,
  onHome,
}: GameOverModalProps) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/90 backdrop-blur-md">
      <div className="w-full max-w-sm rounded-3xl bg-neutral-900 border border-neutral-800 p-5 shadow-2xl flex flex-col items-center text-center">
        {/* Celebration / Status Tag */}
        {isNewRecord ? (
          <div className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-display font-black text-xs uppercase tracking-widest animate-pulse mb-1">
            🏆 NEW MARATHON RECORD!
          </div>
        ) : (
          <div className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">
            RUN FINISHED
          </div>
        )}

        <h2 className="font-display text-3xl font-black text-white uppercase italic tracking-tight">
          Pace Stride Over
        </h2>

        {/* Sneaker Preview */}
        <div className="my-2 h-28 flex items-center justify-center">
          <SneakerPreview sneaker={sneaker} width={220} height={110} scale={1.1} animated={false} />
        </div>

        {/* Run Metrics Grid */}
        <div className="w-full grid grid-cols-3 gap-2 my-2">
          <div className="p-2.5 rounded-2xl bg-neutral-950 border border-neutral-800">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Distance</div>
            <div className="font-display font-black text-lg text-emerald-400 font-mono-nums mt-0.5">
              {stats.distance}m
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-neutral-950 border border-neutral-800">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Coins</div>
            <div className="font-display font-black text-lg text-amber-300 font-mono-nums mt-0.5">
              +{stats.coins}
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-neutral-950 border border-neutral-800">
            <div className="text-[10px] text-neutral-400 font-bold uppercase">Steps</div>
            <div className="font-display font-black text-lg text-white font-mono-nums mt-0.5">
              {stats.steps}
            </div>
          </div>
        </div>

        {/* Sneaker Perk Note */}
        <div className="w-full text-left p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800/80 my-2 text-xs text-neutral-400 flex items-center gap-2">
          <span className="text-emerald-400">⚡</span>
          <span>
            <strong className="text-neutral-200">{sneaker.name}:</strong> {sneaker.specialPerk} active
          </span>
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col gap-2 mt-2">
          <button
            onClick={() => {
              sounds.playBoost();
              onRestart();
            }}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-neutral-950 font-display font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <span>Sprint Again</span>
            <span>⚡</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                sounds.playClick();
                onOpenLocker();
              }}
              className="h-10 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <span>👟 Locker</span>
            </button>
            <button
              onClick={() => {
                sounds.playClick();
                onHome();
              }}
              className="h-10 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <span>🏠 Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
