import { useEffect, useMemo, useRef, useState } from 'react';
import './morph-orb.css';

const TAU = Math.PI * 2;
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const spherePoints = Array.from({ length: 560 }, (_, index) => {
  const t = index / 559;
  const y = 1 - t * 2;
  const radius = Math.sqrt(1 - y * y);
  const angle = index * Math.PI * (3 - Math.sqrt(5));
  return { x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius, id: index };
});

function DeliverySphere({ phase }) {
  const canvasRef = useRef(null);
  const reduced = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || phase === 'idle') return undefined;
    const context = canvas.getContext('2d');
    const styles = getComputedStyle(document.documentElement);
    const colors = {
      base: styles.getPropertyValue('--text').trim() || '#f2f2f4',
      accent: styles.getPropertyValue('--accent').trim() || '#b8f56f',
    };
    const size = Math.min(300, Math.max(220, Math.floor(innerWidth * 0.64)));
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    let frame = 0;
    const started = performance.now();
    const draw = (now) => {
      const elapsed = reduced ? 0 : (now - started) / 1000;
      const collapsing = phase === 'success-transition';
      const settled = phase === 'success';
      const progress = collapsing ? Math.min(1, (now - started) / 620) : settled ? 1 : 0;
      const easeOut = 1 - (1 - progress) ** 3;
      const contraction = collapsing ? Math.max(0.02, 1 - easeOut * 0.98) : settled ? 0 : 1;

      context.clearRect(0, 0, size, size);

      // Subtle expanding shockwave ring during convergence into the receipt card.
      if (collapsing) {
        const ringRadius = 18 + easeOut * (size * 0.42);
        context.save();
        context.strokeStyle = colors.accent;
        context.globalAlpha = (1 - easeOut) * 0.65;
        context.lineWidth = 1.6;
        context.beginPath();
        context.arc(size / 2, size / 2, ringRadius, 0, TAU);
        context.stroke();
        context.restore();
      }

      if (contraction > 0.01) {
        const theta = elapsed * 1.15;
        const phi = 0.46 + Math.sin(elapsed * 0.48) * 0.14;
        const rendered = spherePoints
          .map((point) => {
            const x1 = point.x * Math.cos(theta) - point.z * Math.sin(theta);
            const z1 = point.x * Math.sin(theta) + point.z * Math.cos(theta);
            const y1 = point.y * Math.cos(phi) - z1 * Math.sin(phi);
            const z2 = point.y * Math.sin(phi) + z1 * Math.cos(phi);
            return {
              x: x1,
              y: y1,
              depth: (z2 + 1) / 2,
              wave: Math.sin(point.y * 10 + elapsed * 5.6 + point.id * 0.09),
            };
          })
          .sort((a, b) => a.depth - b.depth);

        rendered.forEach((point) => {
          const scale = (62 + point.depth * 36) * contraction;
          const waveActive = !collapsing && point.wave > 0.66;
          context.globalAlpha = collapsing
            ? (1 - easeOut * 0.45) * (0.4 + point.depth * 0.6)
            : 0.16 + point.depth * 0.64 + (waveActive ? 0.22 : 0);
          context.fillStyle = collapsing || waveActive ? colors.accent : colors.base;
          context.beginPath();
          context.arc(
            size / 2 + point.x * scale,
            size / 2 - point.y * scale,
            (0.5 + point.depth * 1.65) * Math.max(0.32, contraction),
            0,
            TAU,
          );
          context.fill();
        });
        context.globalAlpha = 1;
      }

      if (!reduced && phase !== 'success') frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [phase, reduced]);

  return <canvas className="delivery-sphere-canvas" ref={canvasRef} aria-hidden="true" />;
}

export default function MorphOrb({ value, placeholder = '', onChange, onValidate, onSubmit, onFailure, onPhaseChange, onClose, disabled }) {
  const [phase, setPhase] = useState('idle');
  const [shake, setShake] = useState(false);
  const aborted = useRef(false);
  const busy = phase !== 'idle' && phase !== 'success';
  useEffect(() => { onPhaseChange?.(phase); }, [phase, onPhaseChange]);
  useEffect(() => () => { aborted.current = true; }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (disabled || busy || phase === 'success') return;
    const message = value.trim();
    if (!onValidate?.(message)) { setShake(true); window.setTimeout(() => setShake(false), 180); return; }
    aborted.current = false;
    const request = onSubmit(message);
    setPhase('sending');
    try {
      await Promise.all([request, wait(2100)]);
      if (aborted.current) return;
      setPhase('success-transition');
      await wait(620);
      if (!aborted.current) setPhase('success');
    } catch (error) {
      if (!aborted.current) { setPhase('idle'); onFailure?.(error); }
    }
  };

  return (
    <div className={`mo-root${shake ? ' is-shaking' : ''}`} data-phase={phase}>
      <form className="mo-input" onSubmit={submit} noValidate>
        <div className="contact-liquid-surface" aria-hidden="true"><span /><span /><span /><i /><i /></div>
        <svg className="mo-spark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M10 3.5l1.7 4.8 4.8 1.7-4.8 1.7L10 16.5l-1.7-4.8L3.5 10l4.8-1.7L10 3.5z" /></svg>
        <textarea id="contact-compose-message" className="mo-field" aria-required="true" value={value} onChange={(event) => onChange(event.target.value)} maxLength="5000" rows="2" placeholder={placeholder} aria-label="Message" disabled={disabled || busy} />
        <button type="submit" className="mo-send" aria-label="Send message" title="Send message" disabled={disabled || busy}><span className="mo-send-label">Send message</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m21 3-7 18-4-7-7-4 18-7Z" /><path d="m10 14 11-11" /></svg></button>
      </form>

      {phase !== 'idle' && (
        <section className="delivery-stage" aria-live="polite">
          <div className="delivery-aurora" aria-hidden="true" />
          <div className="delivery-orbit delivery-orbit-outer" aria-hidden="true" />
          <div className="delivery-orbit delivery-orbit-inner" aria-hidden="true" />
          <DeliverySphere phase={phase} />

          {phase === 'sending' && (
            <div className="delivery-telemetry">
              <p className="delivery-status">
                <i aria-hidden="true"><b /><b /><b /></i>
                <span>Routing to Basit’s inbox</span>
              </p>
              <div className="delivery-progress-track" aria-hidden="true"><span /></div>
            </div>
          )}

          {phase === 'success' && (
            <article className="delivery-success-card">
              <div className="delivery-badge-wrap" aria-hidden="true">
                <span className="delivery-badge-ring" />
                <span className="delivery-message-mark">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path className="delivery-check-path" d="M5.5 12.5 10 17l8.5-9.5" />
                  </svg>
                </span>
              </div>
              <div className="delivery-pill-tag">
                <i aria-hidden="true" />
                <span>DISPATCH CONFIRMED</span>
              </div>
              <h3>Message <em>received.</em></h3>
              <p>Your note has been delivered straight to Basit. Expect a reply at the email you shared.</p>
              <div className="delivery-card-actions">
                <button type="button" onClick={() => setPhase('idle')}>Send another note</button>
                <button className="delivery-dismiss" type="button" onClick={onClose}>Back to portfolio <span aria-hidden="true">↗</span></button>
              </div>
            </article>
          )}
        </section>
      )}
    </div>
  );
}
