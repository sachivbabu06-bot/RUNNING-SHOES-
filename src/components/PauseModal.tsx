import { sounds } from '../utils/audio';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

export function PauseModal({ onResume, onRestart, onQuit }: PauseModalProps) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-sm">
      <div className="w-full max-w-xs rounded-3xl bg-neutral-900 border border-neutral-800 p-5 shadow-2xl flex flex-col items-center text-center space-y-4">
        <div>
          <div className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
            GAME PAUSED
          </div>
          <h3 className="font-display text-2xl font-black text-white mt-0.5">
            Take A Breather
          </h3>
        </div>

        <div className="w-full space-y-2 pt-2">
          <button
            onClick={() => {
              sounds.playClick();
              onResume();
            }}
            className="w-full h-11 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-display font-black text-xs uppercase tracking-wider active:scale-95 transition-transform"
          >
            Resume Sprint
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onRestart();
            }}
            className="w-full h-11 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-semibold text-xs active:scale-95 transition-transform"
          >
            Restart Run
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onQuit();
            }}
            className="w-full h-11 rounded-xl border border-neutral-700/80 hover:bg-neutral-800 text-neutral-400 text-xs font-semibold active:scale-95 transition-transform"
          >
            Quit to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
