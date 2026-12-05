import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MorphOrb from './MorphOrb.jsx';
import MobileEmailComposer from './components/MobileEmailComposer.jsx';
import { playEmailSound, stopEmailSound } from './emailContactSound.js';
import { prepareContactVideo } from './contactVideo.js';
import './email-contact-launchpad.css';

const topics = ['Opportunity', 'Project collaboration', 'Customer support / AI', 'Just saying hello'];
const empty = { name: '', email: '', subject: topics[0], message: '', website: '' };

export default function EmailContactOverlay({ triggerRef, onClosed }) {
  const [mobile] = useState(()=>matchMedia('(max-width:720px)').matches);
  const [closing, setClosing] = useState(false);
  const [fields, setFields] = useState(empty);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [morphPhase, setMorphPhase] = useState('idle');
  const firstFieldRef = useRef(null);
  const dialogRef = useRef(null);
  const videoSlotRef = useRef(null);
  const closeTimer = useRef(null);
  const abortRef = useRef(null);
  const closeRef = useRef(false);
  const startedAt = useRef(Date.now());

  const close = () => {
    if (closeRef.current) return;
    closeRef.current = true;
    abortRef.current?.abort(); stopEmailSound(); setClosing(true);
    closeTimer.current = window.setTimeout(onClosed, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 320);
  };
  useEffect(() => {
    const previousDesktopComposer=document.documentElement.getAttribute('data-desktop-composer');
    if(!mobile)document.documentElement.dataset.desktopComposer='true';
    const root = document.getElementById('root'); const wasInert = root?.inert; const bodyOverflow = document.body.style.overflow; const documentOverflow = document.documentElement.style.overflow;
    if (root) root.inert = true; document.body.style.overflow = 'hidden'; document.documentElement.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => (mobile?dialogRef.current:firstFieldRef.current)?.focus({ preventScroll: true }), 30);
    const onKey = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); return; }
      if (event.key !== 'Tab') return;
      const controls = [...((dialogRef.current?.closest('.mobile-email-composer')||dialogRef.current?.parentElement)?.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled)') || [])].filter(node=>node.getClientRects().length);
      const first=controls[0],last=controls[controls.length-1];
      if(!first){event.preventDefault();dialogRef.current?.focus();return;}
      if(event.shiftKey&&(document.activeElement===first||document.activeElement===dialogRef.current)){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    };
    document.addEventListener('keydown', onKey);
    return () => { if(!mobile){if(previousDesktopComposer===null)document.documentElement.removeAttribute('data-desktop-composer');else document.documentElement.setAttribute('data-desktop-composer',previousDesktopComposer);}window.clearTimeout(focusTimer);window.clearTimeout(closeTimer.current);document.removeEventListener('keydown', onKey); abortRef.current?.abort(); if (root) root.inert = wasInert; document.body.style.overflow = bodyOverflow; document.documentElement.style.overflow = documentOverflow; requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true })); };
  }, []);

  const update = (key) => (event) => setFields((current) => ({ ...current, [key]: event.target.value }));
  const validate = (message) => {
    if (!fields.name.trim() || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(fields.email.trim()) || !fields.subject.trim() || message.trim().length < 10) {
      setError('Please complete your name, valid email, subject, and a message of at least 10 characters.'); return false;
    }
    setError(''); return true;
  };
  const deliver = async (message, silent=false) => {
    setSending(true); setError(''); abortRef.current = new AbortController();
    const timer = window.setTimeout(() => abortRef.current?.abort(), 12000);
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: abortRef.current.signal, body: JSON.stringify({ ...fields, name: fields.name.trim(), email: fields.email.trim(), subject: fields.subject.trim(), message: message.trim(), startedAt: startedAt.current }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'Message could not be sent. Please try again.');
      if(!silent)playEmailSound('success'); return 'Message Sent Successfully';
    } finally { window.clearTimeout(timer); setSending(false); }
  };
  const failed = (cause) => setError(cause?.name === 'AbortError' ? 'The request timed out. Your message was not confirmed; please try again.' : cause?.message || 'Connection unavailable. Please try again.');

  const immersive = morphPhase !== 'idle';
  useLayoutEffect(() => {
    if (mobile || immersive || !videoSlotRef.current) return undefined;
    const video = prepareContactVideo();
    video.className = 'contact-launch-video';
    videoSlotRef.current.appendChild(video);
    video.currentTime = 0;
    video.play().catch(() => {});
    return () => { video.pause(); video.currentTime = 0; video.remove(); };
  }, [immersive]);
  if(mobile)return createPortal(<MobileEmailComposer fields={fields} setFields={setFields} topics={topics} error={error} validate={validate} deliver={deliver} failed={failed} close={close} closing={closing} dialogRef={dialogRef} firstFieldRef={firstFieldRef}/>,document.body);
  return createPortal(<div className={`email-contact-overlay email-contact-orb-overlay email-contact-launchpad${closing ? ' is-closing' : ''}${immersive ? ' is-morphing' : ''}`} onPointerDown={(event) => { if (event.target === event.currentTarget && !sending) close(); }}>
    <div className="contact-launch-frame">
    {!immersive && <button className="email-contact-close" type="button" onClick={close} data-sound="silent" aria-label="Close message form"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m6 6 8 8m0-8-8 8"/></svg></button>}
    {!immersive&&<div className="contact-launch-video-slot" ref={videoSlotRef} aria-hidden="true"/>}
    {!immersive&&<section className="contact-launch-film" aria-label="A note travelling into a postbox">
      <div className="contact-launch-film-top"><span>BASIT BASHIR</span><span>OPEN INBOX</span></div>
      <div className="contact-launch-film-bottom"><span>A DIRECT LINE</span><h2>Good things<br/>begin with<br/>a conversation.</h2><small>Basit ↗</small></div>
    </section>}
    <div ref={dialogRef} tabIndex={-1} className="email-contact-dialog email-contact-orb-dialog" role="dialog" aria-modal="true" aria-labelledby="email-contact-title">
      <div className="email-contact-content">
        <div className="contact-compose-meta"><span>LET’S TALK</span><span>FROM YOUR DESK TO MINE</span></div>
        <h2 id="email-contact-title">What’s on your mind?</h2>
        <p className="contact-compose-intro">A role, an idea, a problem worth solving. Tell me where to start and I’ll write back.</p>
        <div className="email-contact-fields" aria-hidden={sending}>
          <div className="email-contact-row"><label><span className="contact-field-label"><span aria-hidden="true">✳</span> YOUR NAME</span><input ref={firstFieldRef} value={fields.name} onChange={update('name')} autoComplete="name" maxLength="100" placeholder="What should I call you?" aria-required="true" disabled={sending} /></label><label><span className="contact-field-label"><span aria-hidden="true">@</span> YOUR EMAIL</span><input value={fields.email} onChange={update('email')} type="email" autoComplete="email" maxLength="254" placeholder="Where can I reply?" aria-required="true" disabled={sending} /></label></div>
          <fieldset className="contact-compose-topics"><legend><span aria-hidden="true">◇</span> WHAT’S ON YOUR MIND?</legend><div>{topics.map((topic, index) => <button key={topic} type="button" className={fields.subject === topic ? 'is-selected' : ''} aria-pressed={fields.subject === topic} onClick={() => setFields((current) => ({ ...current, subject: topic }))} disabled={sending}><span className="contact-topic-icon" aria-hidden="true">{['✦', '◇', '✳', '☼'][index]}</span>{topic}<span className="contact-topic-check" aria-hidden="true">{fields.subject === topic ? '✓' : ''}</span></button>)}</div></fieldset>
        </div>
        {!immersive&&<div className="contact-compose-message-heading"><label htmlFor="contact-compose-message"><span aria-hidden="true">✎</span> YOUR NOTE</label><span aria-hidden="true">{fields.message.length.toLocaleString()} / 5,000</span></div>}
        <MorphOrb value={fields.message} placeholder="Write your message here…" onChange={(message) => setFields((current) => ({ ...current, message }))} onValidate={validate} onSubmit={deliver} onFailure={failed} onPhaseChange={setMorphPhase} onClose={close} disabled={sending} />
        {error && <p className="email-contact-error" role="alert">{error}</p>}
        <p className="email-contact-note">A direct line to my inbox ↗</p>
      </div>
    </div>
    </div>
  </div>, document.body);
}
