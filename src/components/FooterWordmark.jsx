import { useEffect, useRef, useState } from 'react';

export default function FooterWordmark() {
  const root = useRef(null);
  const [visible, setVisible] = useState(false);
  const [take, setTake] = useState(0);

  useEffect(() => {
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
  </button>;
}
