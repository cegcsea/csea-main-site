import { useCallback, useEffect, useState } from 'react';
import './Loader.css';

const COMPILE_TIME = 3000;
const FADE_TIME = 450;

export default function Loader({ onComplete }) {
  const [phase, setPhase] = useState('compiling');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let startTime;
    let frameId;
    const updateProgress = (now) => {
      if (startTime === undefined) startTime = now;
      const next = Math.min(100, Math.floor(((now - startTime) / COMPILE_TIME) * 100));
      setProgress(next);
      if (next >= 100) setPhase('ready');
      else frameId = window.requestAnimationFrame(updateProgress);
    };
    frameId = window.requestAnimationFrame(updateProgress);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const execute = useCallback(() => {
    if (phase !== 'ready') return;
    setPhase('exiting');
    window.setTimeout(onComplete, FADE_TIME);
  }, [onComplete, phase]);

  useEffect(() => {
    if (phase !== 'ready') return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Enter' && !event.repeat) {
        event.preventDefault();
        execute();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [execute, phase]);

  return (
    <div
      className={`csea-loader${phase === 'exiting' ? ' is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-live="polite"
      aria-label="CSEA site startup"
    >
      <div className="csea-loader__computer">
        <img className="csea-loader__pc-art" src="/assets/loader-pc-cutout.png" alt="Desktop computer with monitor, keyboard, and mouse" />
        <div className="csea-loader__screen-status" aria-live="polite">
          {phase === 'compiling' ? (
            <>
              <span className="csea-loader__spinner" aria-hidden="true" />
              <span className="csea-loader__status-label">Compiling</span>
              <span className="csea-loader__progress" aria-label={`${progress}% compiled`}>{progress}%</span>
            </>
          ) : (
            <>
              <span className="csea-loader__execute-prompt csea-loader__execute-prompt--keyboard">Press Enter to execute</span>
              <button className="csea-loader__execute-prompt csea-loader__execute-prompt--touch" type="button" onClick={execute}>
                Tap to execute
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
