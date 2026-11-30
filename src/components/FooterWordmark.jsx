import { useEffect, useRef, useState } from 'react';

export default function FooterWordmark() {
  const root = useRef(null);
  const [visible, setVisible] = useState(false);
  const [take, setTake] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.12 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  return <button ref={root} className={`footer-wordmark${visible ? ' is-written' : ''}`} type="button" onClick={() => { setTake(value => value + 1); setVisible(true); }} aria-label="Basit Bashir — replay name animation" title="Replay the name">
    <span key={take} className="footer-wordmark-letters" aria-hidden="true"><span>Basit</span><span>Bashir</span></span>
    <svg key={`flourish-${take}`} className="footer-wordmark-flourish" viewBox="0 0 520 38" fill="none" aria-hidden="true" preserveAspectRatio="none"><path d="M3 19C108 8 201 9 289 17S432 29 517 11" pathLength="1" /></svg>
  </button>;
}
