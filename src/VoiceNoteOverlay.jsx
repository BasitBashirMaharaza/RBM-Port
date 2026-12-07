import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import GlyphMoundVoiceInput from './components/ui/glyph-mound-voice-input.tsx';
import './voice-note-overlay.css';

const VOICE_NOTE_SRC = '/voice-note.m4a';

const VOICE_NOTE_CUES = [
  {
    start: 0,
    end: 5.2,
    text: "Hi, I'm Basit, a CS engineer focused on AI, machine learning, and software development.",
  },
  {
    start: 5.2,
    end: 9.0,
    text: 'My background also extends into healthcare and pharmacy operations.',
  },
  {
    start: 9.0,
    end: 13.7,
    text: 'This portfolio offers a glimpse into my skills, projects, and professional journey.',
  },
  {
    start: 13.7,
    end: 17.5,
    text: 'Thank you for visiting. I hope we connect soon.',
  },
];

export default function VoiceNoteOverlay({ origin, onClosed }) {
  const [closing, setClosing] = useState(false);
  const dialogRef = useRef(null);
  const closingRef = useRef(false);
  const closeTimer = useRef(null);

  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    const audio = dialogRef.current?.querySelector('audio');
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(
      onClosed,
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 520,
    );
  }, [onClosed]);

  useEffect(() => {
    const root = document.getElementById('root');
    const priorInert = root?.inert;
    const priorOverflow = document.body.style.overflow;
    if (root) root.inert = true;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus({ preventScroll: true });
    return () => {
      window.clearTimeout(closeTimer.current);
      if (root) root.inert = priorInert;
      document.body.style.overflow = priorOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        close();
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = [...document.querySelectorAll('.voice-note-dialog button:not(:disabled)')];
      if (!controls.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [close]);

  return createPortal(
    <div
      className={`voice-note-overlay${closing ? ' is-closing' : ''}`}
      style={{
        '--voice-origin-x': `${origin?.x ?? innerWidth / 2}px`,
        '--voice-origin-y': `${origin?.y ?? innerHeight / 2}px`,
      }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        ref={dialogRef}
        className="voice-note-dialog gmv-dialog"
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby="voice-note-title"
      >
        <div className="gmv-dialog-header">
          <div className="gmv-dialog-meta">
            <h2 id="voice-note-title">
              Meet <em>Basit</em>
            </h2>
            <span>Anantnag, Kashmir</span>
          </div>
          <button
            className="voice-vinyl-close"
            type="button"
            onClick={close}
            aria-label="Close voice note"
            data-sound="silent"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="m7 7 6 6m0-6-6 6" />
            </svg>
          </button>
        </div>

        <GlyphMoundVoiceInput
          variant="glyph"
          audioSrc={VOICE_NOTE_SRC}
          cues={VOICE_NOTE_CUES}
          autoStartAudio
          height="auto"
          className="gmv-overlay-stage"
        />
      </div>
    </div>,
    document.body,
  );
}
