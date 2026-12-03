import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {animate,motion,useMotionValue,useReducedMotion,useTransform} from 'motion/react';
import {lockDialogScroll} from '../dialogScrollLock.js';
import './music-fan.css';
import CollectionCounter from './collection-counter.jsx';

const wrap=(n,total)=>((n%total)+total)%total;
const artPath=(entry,size)=>entry.artwork?.[size]||entry.cover;

function Annotation({entry,slot}){
 return <span className={'music-fan-note music-fan-note-'+slot} aria-hidden='true'>
  {slot!==0&&<span>{entry.title.replace(' — Remix','')}</span>}
  <svg viewBox='0 0 64 56' fill='none'><path pathLength='1' d={slot===0?'M22 50C42 35 34 20 28 8m0 0-7 12m7-12 10 8':slot<0?'M8 8c20-7 39 9 40 33m0 0-10-8m10 8 7-12':'M55 8C32 10 17 27 17 44m0 0-7-10m7 10 10-8'}/></svg>
  {slot===0&&<><span>{entry.title}</span><small>{entry.artist}</small></>}
 </span>;
}

function AlbumCard({entry,index,total,progress,selected,config,onSelect,dragging}){
 const offset=useTransform(progress,p=>{let d=(index-p)%total;if(d>total/2)d-=total;if(d<-total/2)d+=total;return d});
 const x=useTransform(offset,d=>Math.sign(d)*config.width*(Math.abs(d)<=1?Math.abs(d)*(config.inline?.69:.86):(config.inline?.69:.86)+(Math.abs(d)-1)*.44));
 const y=useTransform(offset,d=>Math.pow(Math.abs(d),1.35)*config.width*.07);
 const rotate=useTransform(offset,d=>Math.sign(d)*Math.min(Math.abs(d),2.6)*7.5);
 const scale=useTransform(offset,d=>1-Math.min(Math.abs(d),3)*.085);
 const opacity=useTransform(offset,d=>config.inline?Math.max(0,1-Math.max(0,Math.abs(d)-1)*2):Math.abs(d)>2?Math.max(0,1-(Math.abs(d)-2)*1.5):1);
 const zIndex=useTransform(offset,d=>100-Math.round(Math.abs(d)*10));
 const pointerEvents=useTransform(offset,d=>Math.abs(d)<(config.inline?1.5:2.7)?'auto':'none');
 let slot=wrap(index-selected,total);if(slot>total/2)slot-=total;
 const tilt=e=>{
  if(index!==selected||dragging.current||e.pointerType!=='mouse'||!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)return;
  const r=e.currentTarget.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
  const frame=e.currentTarget.querySelector('.music-album-frame');
  frame.style.transform=`perspective(900px) rotateX(${(0.5-py)*8}deg) rotateY(${(px-.5)*10}deg)`;
  frame.style.setProperty('--shine-x',px*100+'%');frame.style.setProperty('--shine-y',py*100+'%');
 };
 const reset=e=>{e.currentTarget.querySelector('.music-album-frame').style.transform='none'};
 return <motion.div className={'music-album'+(Math.abs(slot)>1?' is-receded':'')} style={{x,y,rotate,scale,opacity,zIndex,pointerEvents,width:config.width,height:config.height,marginLeft:-config.width/2,marginTop:-config.height/2}}>
  <button type='button' className='music-album-button' tabIndex={index===selected?0:-1} aria-hidden={index!==selected} aria-label={(index===selected?'Open ':'Select ')+entry.title} onPointerMove={tilt} onPointerLeave={reset} onClick={e=>onSelect(index,e.currentTarget,Math.abs(offset.get())<.12,e.detail===0)}>
   <span className='music-album-frame'><img src={artPath(entry,'640')} srcSet={entry.artwork?.['2000']?`${artPath(entry,'640')} 640w, ${artPath(entry,'2000')} ${entry.artwork.width||2000}w`:undefined} sizes='(max-width:600px) 180px, 320px' alt={entry.title+' — '+entry.artist} draggable={false} decoding='async' fetchPriority={index===selected?'high':'auto'}/><span className='music-album-sheen'/></span>
  </button>
  {Math.abs(slot)<=1&&<Annotation key={selected+'-'+slot} entry={entry} slot={slot}/>}
 </motion.div>;
}

export default function MusicFan({book,initialIndex=0,onClose,onEntry,onIndexChange,trigger,inline=false,active=true}){
 const dialog=useRef(null),stage=useRef(null),callbacks=useRef({onClose,onEntry,onIndexChange}),closeRef=useRef(()=>{}),spring=useRef(null),dragStart=useRef(0),dragging=useRef(false),clickAfter=useRef(0),wheel=useRef({delta:0,last:0}),goRef=useRef(()=>{}),interacted=useRef(false),hovered=useRef(false);
 callbacks.current={onClose,onEntry,onIndexChange};
 const order=[0,2,6,1,3,5,8,9,7,4],entries=order.map(sourceIndex=>({...book.entries[sourceIndex],sourceIndex}));
 const first=Math.max(0,order.indexOf(initialIndex));
 const total=entries.length,progress=useMotionValue(first),reduced=useReducedMotion();
 const [selected,setSelected]=useState(first),[config,setConfig]=useState({width:280,height:308,sensitivity:270});

 const go=(target,direct=false)=>{
  spring.current?.stop();const next=Math.round(target);setSelected(wrap(next,total));callbacks.current.onIndexChange?.(order[wrap(next,total)]);
  if(direct||reduced)progress.set(next);else spring.current=animate(progress,next,{type:'spring',stiffness:240,damping:32,mass:1});
 };goRef.current=go;
 const choose=(index,direct=false)=>{interacted.current=true;let d=index-wrap(Math.round(progress.get()),total);if(d>total/2)d-=total;if(d<-total/2)d+=total;go(Math.round(progress.get())+d,direct)};
 useLayoutEffect(()=>{
  if(inline)return()=>spring.current?.stop();
  const node=dialog.current,preference=matchMedia('(prefers-reduced-motion:reduce)');let disposed=false,closing=false,animation;
  node.showModal();const release=lockDialogScroll();
  if(!preference.matches)animation=node.animate([{opacity:0,transform:'translateY(10px) scale(.98)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.23,1,.32,1)'});
  closeRef.current=(direct=false)=>{if(closing)return;closing=true;node.dataset.closing='true';spring.current?.stop();if(direct||preference.matches){callbacks.current.onClose();return}const pose={opacity:getComputedStyle(node).opacity,transform:getComputedStyle(node).transform};animation?.cancel();animation=node.animate([pose,{opacity:0,transform:'translateY(8px) scale(.985)'}],{duration:240,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});animation.finished.then(()=>{if(!disposed)callbacks.current.onClose()}).catch(()=>{})};
  const cancel=e=>{e.preventDefault();e.stopPropagation();closeRef.current(true)};
  const outside=e=>{const r=node.getBoundingClientRect();if(e.target===node&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeRef.current()};
  node.addEventListener('cancel',cancel);node.addEventListener('pointerdown',outside);node.querySelector('.music-fan-close')?.focus({preventScroll:true});
  return()=>{disposed=true;animation?.cancel();spring.current?.stop();node.removeEventListener('cancel',cancel);node.removeEventListener('pointerdown',outside);node.close();release();if(trigger?.isConnected)trigger.focus({preventScroll:true})};
 },[]);
 useLayoutEffect(()=>{
  const node=stage.current,measure=()=>{const w=node.clientWidth,h=node.clientHeight,phone=w<640,width=inline?Math.max(60,Math.min(130,w*.37,h-84)):Math.max(75,Math.min(phone?160:240,w*(phone?.47:.255),(h-(h<350?110:180))/1.1));setConfig({inline,width,height:width*(inline||innerWidth<=700?1:1.1),sensitivity:width*.86})};
  const observer=new ResizeObserver(measure);observer.observe(node);measure();return()=>observer.disconnect();
 },[]);
 useEffect(()=>{if(reduced){spring.current?.stop();progress.set(Math.round(progress.get()))}},[reduced,progress]);
 useEffect(()=>{
  const node=stage.current,turn=e=>{e.preventDefault();interacted.current=true;const state=wheel.current,now=performance.now();if(now-state.last>350)state.delta=0;state.delta+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(state.delta)<40||now-state.last<260)return;state.last=now;const direction=Math.sign(state.delta);state.delta=0;goRef.current(Math.round(progress.get())+direction)};
  node.addEventListener('wheel',turn,{passive:false});return()=>node.removeEventListener('wheel',turn);
 },[progress]);
 useEffect(()=>{if(reduced||!active)return;const timer=setInterval(()=>{if(!interacted.current&&!hovered.current&&!dragging.current&&!document.hidden&&(!matchMedia('(max-width:700px)').matches||!document.querySelector('.mood-card-preview[open]')))goRef.current(Math.round(progress.get())+1)},4800);return()=>clearInterval(timer)},[progress,reduced,active]);
 const sync=useRef({initialIndex,selected});sync.current={initialIndex,selected};
 useEffect(()=>{const value=sync.current,next=[0,2,6,1,3,5,8,9,7,4].indexOf(value.initialIndex);if(inline&&active&&next>=0&&value.selected!==next)goRef.current(next,true)},[inline,active]);
 const select=(i,node,centered,direct)=>{if(performance.now()<clickAfter.current)return;interacted.current=true;if(centered){callbacks.current.onIndexChange?.(order[i]);callbacks.current.onEntry(1,order[i],node)}else choose(i,direct)};

 const Host=inline?'div':'dialog';
 const content=<Host ref={dialog} className={'music-fan-dialog'+(inline?' collection-inline':'')} aria-labelledby={inline?undefined:'music-fan-title'} onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();interacted.current=true;go(Math.round(progress.get())+(e.key==='ArrowRight'?1:-1),true)}}} onFocusCapture={e=>{if(e.target.closest('.music-album-button,.music-fan-foot'))interacted.current=true}}>
  <div className='music-fan-aurora' aria-hidden='true'><i/><i/></div>
  <header className='music-fan-head'><button type='button' className='music-fan-close' aria-label='Close songs collection' onClick={()=>closeRef.current()}>×</button></header>
  <div className='music-fan-intro'><h2 id={inline?undefined:'music-fan-title'}>{book.title}</h2><p>{book.note}</p></div>
  <div className='music-mobile-neighbours' aria-hidden='true'><span key={'left-'+selected}>{entries[wrap(selected-1,total)].title.replace(' — Remix','')}<svg viewBox='0 0 48 24' fill='none'><path d='M3 2c15-3 30 5 36 18m0 0-10-4m10 4 3-9'/></svg></span><span key={'right-'+selected}>{entries[wrap(selected+1,total)].title.replace(' — Remix','')}<svg viewBox='0 0 48 24' fill='none'><path d='M45 2C30-1 15 7 9 20m0 0 10-4M9 20 6 11'/></svg></span></div>
  <div className='music-mobile-current' aria-hidden='true'><Annotation entry={entries[selected]} slot={0}/></div>
  <motion.div className='music-fan-stage' ref={stage} role='region' aria-roledescription='carousel' aria-label='Personal soundtrack' onPointerEnter={()=>{hovered.current=true}} onPointerLeave={()=>{hovered.current=false}} onPanStart={()=>{interacted.current=true;spring.current?.stop();dragging.current=true;dragStart.current=progress.get();clickAfter.current=Infinity}} onPan={(_,info)=>progress.set(progress.get()-info.delta.x/config.sensitivity)} onPanEnd={(_,info)=>{dragging.current=false;clickAfter.current=performance.now()+180;const shift=Math.max(-3,Math.min(3,Math.round(-info.offset.x/config.sensitivity-info.velocity.x/800)));go(Math.round(dragStart.current)+shift)}} onPointerCancel={()=>{dragging.current=false;clickAfter.current=0;go(Math.round(progress.get()))}}>
   {entries.map((entry,i)=><AlbumCard key={entry.title} entry={entry} index={i} total={total} progress={progress} selected={selected} config={config} dragging={dragging} onSelect={select}/>)}
  </motion.div>
  <CollectionCounter entries={entries} selected={selected} onSelect={i=>choose(i,true)}/>
 </Host>;
 return inline?content:createPortal(content,document.body);
}
