import { useState } from 'react';
import { sounds } from '../utils/audio';

interface SettingsModalProps {
  onBack: () => void;
  onResetData: () => void;
}

export function SettingsModal({ onBack, onResetData }: SettingsModalProps) {
  const [isMuted, setIsMuted] = useState(sounds.getMuted());
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleSound = () => {
    const next = sounds.toggleMute();
    setIsMuted(next);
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
          Game Settings & Controls
        </span>

        <div className="w-8" />
      </header>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Audio Toggle */}
        <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
          <div>
            <div className="font-bold text-sm text-white">Synthesized Audio FX</div>
            <div className="text-xs text-neutral-400">Sneaker squeaks, springs, coin chimes & boost roar</div>
          </div>
          <button
            onClick={toggleSound}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${
              !isMuted
                ? 'bg-emerald-500 text-neutral-950'
                : 'bg-neutral-800 text-neutral-400'
            }`}
          >
            {!isMuted ? '🔊 Sound ON' : '🔇 Muted'}
          </button>
        </div>

        {/* Controls Guide */}
        <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3">
          <div className="font-bold text-sm text-white uppercase tracking-wider font-display">
            How To Sprint
          </div>

          <div className="space-y-2 text-xs text-neutral-300">
            <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-950 border border-neutral-800/80">
              <span className="font-semibold text-white">Switch Lanes</span>
              <span className="text-neutral-400">Swipe Left / Right or ◀ ▶ or A / D</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-950 border border-neutral-800/80">
              <span className="font-semibold text-emerald-400">Jump Hurdles</span>
              <span className="text-neutral-400">Swipe Up or ▲ Jump or Space</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-950 border border-neutral-800/80">
              <span className="font-semibold text-amber-400">Slide Barriers</span>
              <span className="text-neutral-400">Swipe Down or ▼ Slide or S</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-950 border border-neutral-800/80">
              <span className="font-semibold text-cyan-400">Nitro Boost</span>
              <span className="text-neutral-400">⚡ Boost Button or Shift</span>
            </div>
          </div>
        </div>

        {/* Track Hazard Lore */}
        <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-2 text-xs text-neutral-400">
          <div className="font-bold text-sm text-white uppercase tracking-wider font-display">
            Track Elements
          </div>
          <p>• <strong>Hurdles:</strong> Jump over to avoid crashing.</p>
          <p>• <strong>Overhead Hazard Tape:</strong> Slide under to maintain speed.</p>
          <p>• <strong>Mud Puddles:</strong> Slows running pace unless wearing TerraGrip trail shoes.</p>
          <p>• <strong>Spring Pads:</strong> Catapults high into the sky for aerial coin arcs!</p>
          <p>• <strong>Crease Shield:</strong> Absorbs 1 obstacle collision without ending the run.</p>
        </div>

        {/* Reset Data */}
        <div className="pt-2">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="w-full py-2.5 rounded-xl border border-rose-900/40 text-rose-400 hover:bg-rose-950/20 text-xs font-semibold"
            >
              Reset Saved Progress
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/60 text-center space-y-2">
              <p className="text-xs text-rose-200">Reset all unlocked sneakers, coins, and high scores?</p>
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => {
                    onResetData();
                    setConfirmReset(false);
                    onBack();
                  }}
                  className="px-3 py-1 rounded bg-rose-600 text-white text-xs font-bold"
                >
                  Confirm Reset
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1 rounded bg-neutral-800 text-neutral-300 text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
