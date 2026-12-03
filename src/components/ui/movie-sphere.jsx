import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {lockDialogScroll} from '../dialogScrollLock.js';
import {axis,between,clamp,fibonacci,mul,normal,rotate,slerp} from './movie-sphere-math.js';
import './movie-sphere.css';
import CollectionCounter from './collection-counter.jsx';

export default function MovieSphere({book,initialIndex=0,onClose,onEntry,onIndexChange,trigger,inline=false,active=true}){
 const dialog=useRef(null),stage=useRef(null),nodes=useRef([]),engine=useRef(null),closeRef=useRef(()=>{}),callbacks=useRef({onClose,onEntry,onIndexChange});
 callbacks.current={onClose,onEntry,onIndexChange};
 const firstIndex=useRef(initialIndex);
 const [selected,setSelected]=useState(initialIndex),total=book.entries.length;
 useLayoutEffect(()=>{
  if(inline)return;
  const node=dialog.current,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;let disposed=false,closing=false,animation;
  node.showModal();const release=lockDialogScroll();
  if(!reduce)animation=node.animate([{opacity:0,transform:'translateY(10px) scale(.98)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.23,1,.32,1)'});
  closeRef.current=(direct=false)=>{if(closing)return;closing=true;node.dataset.closing='true';if(direct||reduce){callbacks.current.onClose();return}const pose={opacity:getComputedStyle(node).opacity,transform:getComputedStyle(node).transform};animation?.cancel();animation=node.animate([pose,{opacity:0,transform:'translateY(8px) scale(.985)'}],{duration:240,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});animation.finished.then(()=>{if(!disposed)callbacks.current.onClose()}).catch(()=>{})};
  const cancel=e=>{e.preventDefault();e.stopPropagation();closeRef.current(true)},outside=e=>{const r=node.getBoundingClientRect();if(e.target===node&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeRef.current()};
  node.addEventListener('cancel',cancel);node.addEventListener('pointerdown',outside);node.querySelector('.movie-sphere-close')?.focus({preventScroll:true});
  return()=>{disposed=true;animation?.cancel();node.removeEventListener('cancel',cancel);node.removeEventListener('pointerdown',outside);node.close();release();if(trigger?.isConnected)trigger.focus({preventScroll:true})};
 },[]);
 useEffect(()=>{
  const root=stage.current,preference=matchMedia('(prefers-reduced-motion:reduce)'),front=[0,0,1];
  const heroes=book.entries.map((_,i)=>({p:fibonacci(total,i,1.1),hero:true,index:i,node:nodes.current[i]}));
  const extras=Array.from({length:48},(_,i)=>({p:fibonacci(48,i,.37),hero:false,index:i%total,node:nodes.current[total+i]}));
  const cards=[...heroes,...extras];
  let rot=between(heroes[firstIndex.current].p,front),velocity=[0,0,0],snap=null,drag=null,raf=0,last=0,active=firstIndex.current,targetIndex=firstIndex.current,width=0,height=0,unit=1,disposed=false,wheelTimer=0;
  const render=()=>{
   const radiusX=width*.46,radiusY=height*.45;
   for(const card of cards){
    const q=rotate(rot,card.p),projection=1/(2-q[2]),k=clamp((q[2]-.78)/.22),heroFactor=card.hero ? .2+.8*k*k*(3-2*k) : 1;
    const scale=unit*projection*heroFactor,x=width/2+q[0]*radiusX*1.8*projection,y=height/2-q[1]*radiusY*1.8*projection;
    const w=card.hero?260:54,h=card.hero?370:78;
    const rx=Math.atan2(q[1],Math.max(.2,q[2]))*20,ry=Math.atan2(q[0],Math.max(.2,q[2]))*20;
    let opacity=clamp((q[2]+.86)/.36)*(.32+.68*clamp((q[2]+1)/2));
    if(!card.hero&&Math.abs(x-width/2)<140*unit&&Math.abs(y-height/2)<200*unit)opacity=0;
    const node=card.node;node.style.transform=`translate(${x}px,${y}px) scale(${scale}) perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translate(-50%,-50%)`;
    node.style.opacity=String(opacity);node.style.zIndex=String(Math.round((q[2]+1)*1000));node.style.visibility=opacity<.03?'hidden':'visible';node.style.pointerEvents=q[2]>.05?'auto':'none';
    if(card.hero)node.dataset.front=q[2]>.995?'true':'false';
   }
  };
  const settle=i=>{active=i;setSelected(i);callbacks.current.onIndexChange?.(i)};
  const aim=(index,direct=false)=>{
   targetIndex=index;
   const target=normal(mul(between(rotate(rot,heroes[index].p),front),rot));velocity=[0,0,0];
   if(direct||preference.matches){snap=null;rot=target;settle(index);render();return}
   snap={from:rot,to:target,start:performance.now(),index};wake();
  };
  const nearest=()=>heroes.reduce((best,h)=>rotate(rot,h.p)[2]>rotate(rot,heroes[best].p)[2]?h.index:best,0);
  const loop=now=>{
   raf=0;if(disposed||document.hidden)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;
   if(snap){const t=clamp((now-snap.start)/520),ease=1-Math.pow(1-t,4);rot=slerp(snap.from,snap.to,ease);if(t===1){const index=snap.index;snap=null;settle(index)}}
   else if(!drag){const speed=Math.hypot(...velocity);if(speed>.04){rot=normal(mul(axis(velocity,speed*dt),rot));velocity=velocity.map(x=>x*Math.pow(.88,dt*30));if(speed<1.6)aim(nearest())}}
   render();if(snap||(!drag&&Math.hypot(...velocity)>.04))raf=requestAnimationFrame(loop);
  };
  function wake(){if(!raf&&!disposed){last=performance.now();raf=requestAnimationFrame(loop)}}
  const size=()=>{width=root.clientWidth;height=root.clientHeight;unit=inline?Math.max(.22,Math.min(.46,(height-14)/370,(width-24)/440)):Math.max(.32,Math.min(width<600?.52:.65,(height-32)/370,(width-46)/260));render()};
  const observer=new ResizeObserver(size);observer.observe(root);size();
  const turn=(dx,dy)=>{const angle=Math.hypot(dx,dy)/Math.max(100,Math.min(width,height)*.55);if(angle)rot=normal(mul(axis([dy,dx,0],angle),rot))};
  const cardIndex=target=>{const n=target.closest?.('[data-movie-index]');return n?Number(n.dataset.movieIndex):null};
  const down=e=>{if(e.button!==0)return;snap=null;velocity=[0,0,0];drag={x:e.clientX,y:e.clientY,moved:0,index:cardIndex(e.target),time:performance.now(),vx:0,vy:0};root.setPointerCapture(e.pointerId);root.classList.add('is-dragging')};
  const move=e=>{if(!drag)return;const now=performance.now(),dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=Math.max(.008,(now-drag.time)/1000);drag.vx=.6*drag.vx+.4*dx/dt;drag.vy=.6*drag.vy+.4*dy/dt;drag.x=e.clientX;drag.y=e.clientY;drag.time=now;drag.moved+=Math.abs(dx)+Math.abs(dy);turn(dx,dy);wake()};
  const up=e=>{if(!drag)return;const d=drag;drag=null;root.classList.remove('is-dragging');if(root.hasPointerCapture(e.pointerId))root.releasePointerCapture(e.pointerId);
   if(d.moved<6&&d.index!==null){if(d.index===active&&rotate(rot,heroes[active].p)[2]>.995)callbacks.current.onEntry(2,active,heroes[active].node);else aim(d.index);return}
   if(preference.matches){aim(nearest(),true);return}const factor=1/Math.max(100,Math.min(width,height)*.55);velocity=[clamp(d.vy*factor,-8,8),clamp(d.vx*factor,-8,8),0];if(Math.hypot(...velocity)<.04)aim(nearest());else wake();
  };
  const cancel=()=>{drag=null;root.classList.remove('is-dragging');aim(nearest(),preference.matches)};
  let wheelDirection=1,wheelDelta=0,wheelLast=0;
  const wheel=e=>{e.preventDefault();if(inline){const now=performance.now();if(now-wheelLast>350)wheelDelta=0;wheelDelta+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(wheelDelta)<35||now-wheelLast<240)return;const direction=Math.sign(wheelDelta);wheelDelta=0;wheelLast=now;aim((targetIndex+direction+total)%total,preference.matches);return;}wheelDirection=Math.sign(e.deltaY||e.deltaX)||1;snap=null;velocity=[0,0,0];turn(-(e.deltaX||0)*.6,-e.deltaY*.6);render();clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{let index=nearest();if(index===active)index=(active+wheelDirection+total)%total;aim(index,preference.matches)},120)};
  const visible=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(snap||Math.hypot(...velocity)>.04)wake()};
  const reduce=()=>{if(preference.matches){cancelAnimationFrame(raf);raf=0;aim(snap?.index??nearest(),true)}};
  engine.current={choose:aim,next:(direction,direct=false)=>aim((targetIndex+direction+total)%total,direct),open:i=>{if(i===active&&rotate(rot,heroes[i].p)[2]>.995)callbacks.current.onEntry(2,i,heroes[i].node);else aim(i,true)}};
  root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',cancel);root.addEventListener('wheel',wheel,{passive:false});document.addEventListener('visibilitychange',visible);preference.addEventListener('change',reduce);
  return()=>{disposed=true;cancelAnimationFrame(raf);clearTimeout(wheelTimer);observer.disconnect();root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',cancel);root.removeEventListener('wheel',wheel);document.removeEventListener('visibilitychange',visible);preference.removeEventListener('change',reduce);engine.current=null};
 },[book,total]);
 const sync=useRef({initialIndex,selected});sync.current={initialIndex,selected};
 useEffect(()=>{const value=sync.current;if(inline&&active&&value.selected!==value.initialIndex)engine.current?.choose(value.initialIndex,true)},[inline,active]);
 const entry=book.entries[selected];
 const Host=inline?'div':'dialog';
 const content=<Host className={'movie-sphere-dialog'+(inline?' collection-inline':'')} ref={dialog} aria-labelledby={inline?undefined:'movie-sphere-title'} onKeyDown={e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();e.stopPropagation();engine.current?.next(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1,true)}}}>
  <header className='movie-sphere-head'><button type='button' className='movie-sphere-close' aria-label='Close movies collection' onClick={()=>closeRef.current()}>×</button></header>
  <div className='movie-sphere-intro'><h2 id={inline?undefined:'movie-sphere-title'}>{book.title}</h2><p>{book.caption}</p></div>
  <div className='movie-sphere-stage' ref={stage} role='region' aria-roledescription='carousel' aria-label='Movie poster sphere'>
   {book.entries.map((film,i)=><button type='button' className='movie-sphere-card movie-sphere-hero' ref={n=>{nodes.current[i]=n}} key={film.id} data-movie-index={i} tabIndex={i===selected?0:-1} aria-label={(i===selected?'Open ':'Select ')+film.title} onClick={e=>{if(e.detail===0)engine.current?.open(i)}}><img src={i===selected?film.poster||film.cover:film.cover} alt={film.artAlt||film.title} draggable={false} decoding='async' fetchPriority={i===selected?'high':'auto'}/></button>)}
   {Array.from({length:48},(_,i)=><button type='button' tabIndex={-1} data-movie-index={i%total} aria-label={'Center '+book.entries[i%total].title} onClick={e=>{if(e.detail===0)engine.current?.choose(i%total,true)}} className='movie-sphere-card movie-sphere-mini' ref={n=>{nodes.current[total+i]=n}} key={'mini-'+i}><img src={book.entries[i%total].cover} alt='' draggable={false} decoding='async'/></button>)}
  </div>
  <CollectionCounter entries={book.entries} selected={selected} onSelect={i=>engine.current?.choose(i,true)}/>
 </Host>;
 return inline?content:createPortal(content,document.body);
}
