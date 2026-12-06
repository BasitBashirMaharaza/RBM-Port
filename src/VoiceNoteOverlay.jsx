import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './voice-note-overlay.css';

const VOICE_NOTE_SRC = '/voice-note.m4a';
const BAR_HEIGHTS = [28,46,72,54,88,64,96,76,44,82,94,58,70,40,86,68,92,50,74,60,84,48,66,38,52,30];
const formatTime=value=>Number.isFinite(value)?`${String(Math.floor(value/60)).padStart(2,'0')}:${String(Math.floor(value%60)).padStart(2,'0')}`:'00:00';

export default function VoiceNoteOverlay({ origin, onClosed }) {
  const [closing, setClosing] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const audioRef = useRef(null);
  const dialogRef = useRef(null);
  const closingRef = useRef(false);
  const closeTimer = useRef(null);

  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    setPlaying(false);
    setClosing(true);
    closeTimer.current = window.setTimeout(onClosed, matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 520);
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
      if (event.key === 'Escape') { close(); return; }
      if (event.key !== 'Tab') return;
      const controls = [...document.querySelectorAll('.voice-note-dialog button:not(:disabled), .voice-note-dialog input:not(:disabled)')];
      if (!controls.length) { event.preventDefault(); dialogRef.current?.focus(); return; }
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [close]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio || !ready || closingRef.current) return;
    setError('');
    if (audio.paused) {
      try { await audio.play(); } catch { setPlaying(false); setError('Could not start playback. Tap play to try again.'); }
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const seek = value => {
    const audio=audioRef.current;
    if(!audio||!ready||!Number.isFinite(audio.duration))return;
    const next=Math.max(0,Math.min(audio.duration,value));
    audio.currentTime=next;setCurrentTime(next);
  };

  const progress=duration?Math.min(100,Math.max(0,currentTime/duration*100)):0;

  return createPortal(
    <div className={`voice-note-overlay${closing ? ' is-closing' : ''}`} style={{ '--voice-origin-x': `${origin?.x ?? innerWidth / 2}px`, '--voice-origin-y': `${origin?.y ?? innerHeight / 2}px` }} onPointerDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div ref={dialogRef} className="voice-note-dialog" role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby="voice-note-title" aria-describedby="voice-note-status">
        <div className="voice-note-player" data-playing={playing}>
          <div className="vn-aura" aria-hidden="true"/>
          <div className="vn-topbar">
            <span className="vn-badge"><i aria-hidden="true"/>VOICE NOTE</span>
            <button className="voice-vinyl-close" type="button" onClick={close} aria-label="Close voice note" data-sound="silent"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 7 6 6m0-6-6 6"/></svg></button>
          </div>

          <div className="vn-header">
            <h2 id="voice-note-title">Meet <em>Basit</em></h2>
            <p className="vn-subtitle">Anantnag, Kashmir</p>
          </div>
          <p id="voice-note-status" className="voice-vinyl-sr" role="status">{error || (!ready ? 'Loading recording' : playing ? 'Playing' : 'Paused')}</p>

          <div className="vn-visualizer" style={{'--progress':`${progress}%`}}>
            <div className="vn-bars" aria-hidden="true">
              {BAR_HEIGHTS.map((h,i)=>{
                const pct=(i/(BAR_HEIGHTS.length-1))*100;
                return <span key={i} className={pct<=progress?'is-played':''} style={{'--h':`${h}%`,'--i':i}}/>;
              })}
            </div>
            <svg className="vn-waves" viewBox="0 0 320 48" preserveAspectRatio="none" aria-hidden="true">
              <path className="vn-wave-lime" d="M0 24 Q20 6 40 24 T80 24 T120 24 T160 24 T200 24 T240 24 T280 24 T320 24"/>
              <path className="vn-wave-lavender" d="M0 24 Q20 40 40 24 T80 24 T120 24 T160 24 T200 24 T240 24 T280 24 T320 24"/>
            </svg>
            <input type="range" aria-label="Seek voice note" aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`} min="0" max={duration || 1} step=".1" value={currentTime} disabled={!ready || closing || !duration} onChange={event=>seek(Number(event.target.value))}/>
          </div>

          <div className="voice-vinyl-controls">
            <button className="voice-note-play" type="button" onClick={togglePlayback} disabled={!ready || closing} aria-label={playing ? 'Pause voice note' : 'Play voice note'} data-sound="silent"><svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M8 6h3v12H8zm5 0h3v12h-3z"/> : <path d="m8 5 11 7-11 7z"/>}</svg></button>
          </div>
        </div>
        <audio ref={audioRef} src={VOICE_NOTE_SRC} preload="metadata" loop={repeat} onLoadedMetadata={(event) => { event.currentTarget.volume=.8;setDuration(Number.isFinite(event.currentTarget.duration)?event.currentTarget.duration:0);setReady(true); }} onDurationChange={event=>setDuration(Number.isFinite(event.currentTarget.duration)?event.currentTarget.duration:0)} onTimeUpdate={event=>setCurrentTime(event.currentTarget.currentTime)} onPlay={event=>{if(closingRef.current)event.currentTarget.pause();else setPlaying(true);}} onPause={()=>setPlaying(false)} onEnded={close} onError={() => { setReady(false); setPlaying(false); setError('Recording unavailable. Please try again later.'); }} />
      </div>
    </div>,
    document.body,
  );
}
