import { useEffect, useRef, useState } from 'react';

export default function FooterWordmark() {
  const root = useRef(null);
  const [visible, setVisible] = useState(false);
  const [take, setTake] = useState(0);

  useEffect(() => {
    if(matchMedia('(max-width:720px)').matches)document.fonts?.load('48px "Mobile Signature"').catch(()=>{});
    const node = root.current;
    if (!node || !('IntersectionObserver' in window)) { setVisible(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); setTake(value => value + 1); }
      else setVisible(false);
    }, { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stage = root.current?.parentElement;
    if (!stage) return undefined;
    stage.classList.remove('is-wordmark-visible');
    if (!visible) return undefined;
    const frame = requestAnimationFrame(() => stage.classList.add('is-wordmark-visible'));
    return () => cancelAnimationFrame(frame);
  }, [visible, take]);

  return <button ref={root} className={`footer-wordmark${visible ? ' is-written' : ''}`} type="button" onClick={() => { setVisible(true); setTake(value => value + 1); }} aria-label="Basit Bashir — replay name animation" title="Write the name again">
    <span key={take} className="footer-wordmark-letters" aria-hidden="true">Basit Bashir</span>
    <span key={'mobile-'+take} className="footer-mobile-signature" aria-hidden="true">{[...'Basit Bashir'].map((letter,index)=><span key={index} style={{'--ink-letter':index}}>{letter===' '?'\u00a0':letter}</span>)}</span>
    <svg key={'underline-'+take} className="footer-signature-underline" viewBox="0 0 1080 40" fill="none" aria-hidden="true" focusable="false"><path d="M30 25C230 7 574 8 969 18c41 1 67 3 76 6-7 2-19 2-29 1" pathLength="1" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></svg>
  </button>;
}
