import { useEffect, useRef } from 'react';
import './aura-background.css';

export default function AuraBackground() {
  const ref = useRef(null);
  useEffect(() => {
    // Each effect owns its canvas, including StrictMode's development remount.
    const canvas = document.createElement('canvas');
    Object.assign(canvas.style,{width:'100%',height:'100%',display:'block'});
    ref.current.appendChild(canvas);
    if (canvas.transferControlToOffscreen && typeof Worker !== 'undefined') {
      const worker = new Worker(new URL('./aura.worker.js', import.meta.url), { type: 'module' });
      const surface = canvas.transferControlToOffscreen();
      let viewportWidth=0;
      const resize=()=>{
        const width=document.documentElement.clientWidth;
        if(Math.abs(width-viewportWidth)<2)return;
        viewportWidth=width;
        const mobile=matchMedia('(pointer: coarse)').matches;
        const w=Math.min(1100,Math.max(mobile?480:640,width));
        worker.postMessage({size:[w,Math.max(480,Math.round(w*innerHeight/width))]});
      };
      const state=()=>worker.postMessage({light:document.documentElement.dataset.theme==='light',paused:document.documentElement.dataset.auraPaused==='true',visible:!document.hidden&&document.documentElement.dataset.desktopComposer!=='true'});
      const move=event=>{if(event.pointerType==='mouse'||event.pointerType==='pen')worker.postMessage({pointer:{x:event.clientX/innerWidth,y:event.clientY/innerHeight}});};
      worker.postMessage({canvas:surface},[surface]);resize();state();
      const observer=new MutationObserver(state);
      observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-aura-paused','data-desktop-composer']});
      window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});document.addEventListener('visibilitychange',state);
      return()=>{worker.terminate();canvas.remove();observer.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',state);};
    }
    const ctx = canvas.getContext('2d');
    let frame, last = 0, time = 0, pointer = { x: .5, y: .5 }, target = { x: .5, y: .5 };
    let viewportWidth = 0;
    const resize = () => {
      // Mobile browser bars change innerHeight during scroll. Reassigning canvas
      // dimensions clears it, so redraw only when the viewport width changes.
      const nextWidth = document.documentElement.clientWidth;
      if (Math.abs(nextWidth - viewportWidth) < 2) return;
      viewportWidth = nextWidth;
      const mobile = matchMedia('(pointer: coarse)').matches;
      canvas.width = Math.min(1100, Math.max(mobile ? 480 : 640, nextWidth));
      canvas.height = Math.max(480, Math.round(canvas.width * innerHeight / nextWidth));
    };
    const move = event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      target.x = event.clientX / innerWidth;
      target.y = event.clientY / innerHeight;
    };
    resize(); window.addEventListener('resize',resize);
    window.addEventListener('pointermove', move, { passive: true });
    const paint = now => {
      frame = 0;
      if (document.hidden||document.documentElement.dataset.desktopComposer==='true') return;
      frame = requestAnimationFrame(paint);
      if(last && now-last<10.5) return;
      const dt=last ? Math.min((now-last)/1000,.05) : 1/90; last=now;
      if(document.documentElement.dataset.auraPaused!=='true') time+=dt;
      const ease = 1 - Math.exp(-.55*dt);
      pointer.x += (target.x-pointer.x)*ease; pointer.y += (target.y-pointer.y)*ease;
      const w=canvas.width,h=canvas.height,light=document.documentElement.dataset.theme==='light';
      ctx.clearRect(0,0,w,h);
      const colors = light ? ['71,153,124','127,117,188','183,157,91'] : ['65,163,137','126,116,199','164,181,95'];
      colors.forEach((color,i)=>{
        const x=w*(.5+Math.sin(time*.23+i*2)*.38)+(pointer.x-.5)*w*(i===1?.13:.07),y=h*(.5+Math.cos(time*.27+i*2.5)*.34)+(pointer.y-.5)*h*.08;
        const radius=Math.max(w,h)*(i===1?.53:.47);
        const gradient=ctx.createRadialGradient(x,y,0,x,y,radius);
        gradient.addColorStop(0,'rgba('+color+','+(light?[.33,.29,.25][i]:[.31,.28,.23][i])+')');
        gradient.addColorStop(.42,'rgba('+color+','+(light?.13:.12)+')');
        gradient.addColorStop(1,'rgba('+color+',0)');
        ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
      });
      const glowX=w*pointer.x,glowY=h*pointer.y;
      const cursorGlow=ctx.createRadialGradient(glowX,glowY,0,glowX,glowY,Math.max(w,h)*.22);
      cursorGlow.addColorStop(0,light?'rgba(88,139,92,.13)':'rgba(179,228,153,.1)');cursorGlow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=cursorGlow;ctx.fillRect(0,0,w,h);
    };
    frame=requestAnimationFrame(paint);
    const visibility = () => {
      cancelAnimationFrame(frame); frame = 0; last = 0;
      if (!document.hidden&&document.documentElement.dataset.desktopComposer!=='true') frame = requestAnimationFrame(paint);
    };
    document.addEventListener('visibilitychange', visibility);
    const overlayObserver=new MutationObserver(visibility);overlayObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-desktop-composer']});
    return ()=>{overlayObserver.disconnect();cancelAnimationFrame(frame);canvas.remove();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);};
  },[]);
  return <div className="aura-background" aria-hidden="true"><div ref={ref} style={{width:'100%',height:'100%'}} /></div>;
}
