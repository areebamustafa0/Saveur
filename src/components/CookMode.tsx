import { useState, useEffect } from 'react';
import { Recipe } from '../types';
import { X, ChevronLeft, ChevronRight, Timer, Play, Pause, RotateCcw, Check } from 'lucide-react';

export default function CookMode({ recipe, onClose }: { recipe: Recipe; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [secs, setSecs] = useState(0);
  const [running, setRunning] = useState(false);

  const steps = recipe.instructions;
  const step = steps[i];
  const isFirst = i === 0;
  const isLast = i === steps.length - 1;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Keep the screen awake while cooking
  useEffect(() => {
    let wakeLock: any = null;
    const request = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await (navigator as any).wakeLock.request('screen');
        }
      } catch {
        /* ignore — not supported */
      }
    };
    request();
    const onVisible = () => {
      if (document.visibilityState === 'visible') request();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      wakeLock?.release?.().catch(() => {});
    };
  }, []);

  useEffect(() => {
    // reset timer when leaving a step
    setSecs(0);
    setRunning(false);
  }, [i]);

  useEffect(() => {
    if (!running || secs <= 0) return;
    const id = setInterval(() => setSecs((s) => (s <= 1 ? (setRunning(false), 0) : s - 1)), 1000);
    return () => clearInterval(id);
  }, [running, secs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && !isLast) setI((v) => v + 1);
      if (e.key === 'ArrowLeft' && !isFirst) setI((v) => v - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFirst, isLast, onClose]);

  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-[60] bg-paper dark:bg-night text-ink dark:text-paper flex flex-col fade">
      {/* Top bar */}
      <div className="shrink-0 flex items-center justify-between px-5 sm:px-8 py-5 border-b hairline">
        <div className="min-w-0">
          <div className="eyebrow text-clay-600 dark:text-clay-400 mb-1">Cook mode</div>
          <div className="font-display text-[17px] font-600 truncate max-w-[60vw]">{recipe.title}</div>
        </div>
        <button
          onClick={onClose}
          aria-label="Close cook mode"
          className="shrink-0 w-11 h-11 grid place-items-center rounded-full bg-paper-2 dark:bg-white/10 text-ink dark:text-paper hover:bg-paper-3 dark:hover:bg-white/20 transition-colors"
        >
          <X size={19} />
        </button>
      </div>

      {/* Progress dots */}
      <div className="shrink-0 flex items-center gap-1.5 px-5 sm:px-8 pt-5">
        {steps.map((s, idx) => (
          <button
            key={s.step}
            onClick={() => setI(idx)}
            aria-label={`Go to step ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === i
                ? 'w-8 bg-clay-500'
                : idx < i
                ? 'w-4 bg-clay-500/50'
                : 'w-4 bg-paper-3 dark:bg-white/15'
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 max-w-3xl mx-auto w-full">
        <div key={i} className="rise">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-12 h-12 grid place-items-center rounded-full bg-clay-500 text-ink font-display text-[20px] font-600">
              {step.step}
            </span>
            <span className="text-ink-3 text-[14px]">
              Step {i + 1} of {steps.length}
            </span>
          </div>

          <h2 className="font-display text-[clamp(28px,5vw,44px)] leading-[1.1] font-600 mb-6">
            {step.title}
          </h2>

          <p className="text-[clamp(17px,2.4vw,22px)] leading-[1.7] text-ink-2 dark:text-paper-3">
            {step.description}
          </p>

          {/* Timer */}
          {step.timer && (
            <div className="mt-9">
              {secs === 0 ? (
                <button
                  onClick={() => {
                    setSecs(step.timer! * 60);
                    setRunning(true);
                  }}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-paper-2 dark:bg-white/10 text-ink dark:text-paper hover:bg-paper-3 dark:hover:bg-white/15 text-[15px] font-semibold transition-colors"
                >
                  <Timer size={18} className="text-clay-600 dark:text-clay-400" />
                  Start {step.timer} min timer
                </button>
              ) : (
                <div className="inline-flex items-center gap-4 pl-6 pr-4 py-3 rounded-full bg-clay-500 text-ink">
                  <span className="font-display text-[30px] font-600 tabular-nums leading-none">
                    {mm(secs)}
                  </span>
                  <button
                    onClick={() => setRunning(!running)}
                    className="w-10 h-10 grid place-items-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                  >
                    {running ? <Pause size={17} /> : <Play size={17} />}
                  </button>
                  <button
                    onClick={() => {
                      setSecs(0);
                      setRunning(false);
                    }}
                    className="w-10 h-10 grid place-items-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom nav */}
      <div className="shrink-0 flex items-center justify-between gap-4 px-5 sm:px-8 py-5 border-t hairline">
        <button
          onClick={() => setI((v) => Math.max(0, v - 1))}
          disabled={isFirst}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-[15px] font-semibold text-ink-3 hover:text-ink dark:hover:text-paper disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={18} />
          Back
        </button>

        {isLast ? (
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 pl-6 pr-5 py-3.5 rounded-full bg-clay-500 hover:bg-clay-600 text-ink text-[15px] font-semibold transition-colors"
          >
            <Check size={18} />
            Done cooking
          </button>
        ) : (
          <button
            onClick={() => setI((v) => Math.min(steps.length - 1, v + 1))}
            className="group inline-flex items-center gap-2 pl-6 pr-5 py-3.5 rounded-full bg-ink dark:bg-paper text-paper dark:text-ink text-[15px] font-semibold hover:gap-3 transition-all"
          >
            Next step
            <ChevronRight size={18} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        )}
      </div>
    </div>
  );
}
