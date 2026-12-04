import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {motion,useMotionValue,useTransform,animate,useReducedMotion} from 'motion/react';
import {lockDialogScroll} from '../dialogScrollLock.js';
import './trekking-carousel.css';
import './gaming-folder.css';
import CollectionCounter from './collection-counter.jsx';
const wrap=(value,total)=>((value%total)+total)%total;
function TrailCard({entry,index,total,progress,selected,config,onSelect,onExplore,folderOpen,expanded=true}){
 const offset=useTransform(progress,value=>{let d=(index-value)%total;if(d>total/2)d-=total;if(d<-total/2)d+=total;return d});
 const x=useTransform(offset,v=>v*config.x),y=useTransform(offset,v=>Math.abs(v)*config.y),rotate=useTransform(offset,v=>Math.abs(v)<.05?0:v*12),scale=useTransform(offset,v=>Math.max(.5,1-Math.abs(v)*.12)),opacity=useTransform(offset,v=>Math.max(0,Math.min(1,(config.gaming?2:3)-Math.abs(v)))),zIndex=useTransform(offset,v=>Math.round(100-Math.abs(v)*10)),shade=useTransform(offset,v=>Math.min(.55,Math.abs(v)*.17)),caption=useTransform(offset,[-.5,0,.5],[0,1,0]),pointerEvents=useTransform(offset,v=>Math.abs(v)<(config.gaming?1.5:2.5)?'auto':'none');
 const cardY=useTransform([y,folderOpen],([v,o])=>v+(1-o)*110),cardOpacity=useTransform([opacity,folderOpen],([v,o])=>v*o);
 const mobileGame=config.gaming,Card=mobileGame?motion.div:motion.button;
 return <Card type={mobileGame?undefined:'button'} role={mobileGame?'group':undefined} className='trek-fan-card' style={{x,y:cardY,rotate,scale,opacity:cardOpacity,zIndex,pointerEvents:expanded?pointerEvents:'none',width:config.width,height:config.height,marginLeft:-config.width/2,marginTop:-config.height/2}} tabIndex={!mobileGame&&selected&&expanded?0:-1} aria-hidden={!selected||!expanded} aria-label={(selected?'Open ':'Select ')+entry.title} onClick={e=>onSelect(index,e.currentTarget,Math.abs(offset.get())<.12)}>
  {config.gaming&&<img className='game-card-atmosphere' src={entry.cover} alt='' draggable={false}/>}<img src={entry.cover} alt='' draggable={false} decoding='async' fetchPriority={selected?'high':'auto'}/><motion.span className='trek-card-shade' style={{opacity:shade}}/><span className='trek-card-gradient'/>{entry.video&&<span className='trek-video-mark' aria-hidden='true'><svg viewBox='0 0 24 24' fill='none'><path d='m9 6 10 6-10 6V6Z'/></svg></span>}<span className='trek-card-badge'>{entry.video?'TRAIL FILM':entry.tag||'TRAIL CAMERA'}</span>
  <motion.span className='trek-card-caption' style={{opacity:caption}}><strong>{entry.title}</strong><em>{config.gaming?entry.genre:entry.subtitle||entry.teaser}</em>{entry.video&&<span className='trek-film-cue'>▷ Watch trail film</span>}</motion.span>
  {mobileGame&&selected&&expanded&&<a className='game-mobile-explore' href={entry.url} target='_blank' rel='noopener noreferrer' aria-label={'Explore '+entry.title+' on Steam'} onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}><svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><path d='M5 19 19 5M6 5h13v13'/></svg></a>}
 </Card>;
}
export default function TrekkingCarousel({book,index=0,initialIndex=0,onClose,onEntry,onIndexChange,trigger,variant='trekking',initialExpanded=false,inline=false,active=true}){
 const dialog=useRef(null),stage=useRef(null),closeRef=useRef(()=>{}),callbacks=useRef({onClose,onEntry,onIndexChange}),motionRef=useRef(null),goRef=useRef(()=>{}),start=useRef(0),clickAfter=useRef(0),wheel=useRef({delta:0,last:0});
 const gaming=variant==='gaming';
 const [folderExpanded,setFolderExpanded]=useState(initialExpanded),folderOpen=useMotionValue(gaming&&!initialExpanded?0:1);
 const total=book.entries.length,progress=useMotionValue(initialIndex),reduced=useReducedMotion(),[selected,setSelected]=useState(initialIndex),[config,setConfig]=useState({width:256,height:384,x:170,y:40,sensitivity:250,distance:200,velocity:800});
 useEffect(()=>{if(!gaming)return;const controls=animate(folderOpen,folderExpanded?1:0,reduced?{duration:0}:{type:'spring',stiffness:220,damping:28});return()=>controls.stop()},[gaming,folderExpanded,folderOpen,reduced]);
 callbacks.current={onClose,onEntry,onIndexChange};
 const go=(target,direct=false)=>{if(gaming&&!folderExpanded)return;motionRef.current?.stop();const next=Math.round(target);setSelected(wrap(next,total));callbacks.current.onIndexChange?.(wrap(next,total));if(direct||reduced)progress.set(next);else motionRef.current=animate(progress,next,{type:'spring',stiffness:240,damping:32,mass:1})};goRef.current=go;
 useLayoutEffect(()=>{
  if(inline)return()=>motionRef.current?.stop();
  const node=dialog.current;let alive=true,closing=false,opening;node.showModal();const release=lockDialogScroll(),preference=matchMedia('(prefers-reduced-motion:reduce)');
  if(!preference.matches)opening=node.animate([{opacity:0,transform:'translateY(10px) scale(.98)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.23,1,.32,1)'});
  const close=(direct=false)=>{if(closing)return;closing=true;if(gaming)setFolderExpanded(false);node.dataset.closing='true';motionRef.current?.stop();if(direct||preference.matches){callbacks.current.onClose();return;}const pose={opacity:getComputedStyle(node).opacity,transform:getComputedStyle(node).transform};opening?.cancel();opening=node.animate([pose,{opacity:0,transform:'translateY(8px) scale(.985)'}],{duration:240,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});opening.finished.then(()=>{if(alive)callbacks.current.onClose()}).catch(()=>{})};closeRef.current=close;
  const cancel=e=>{e.preventDefault();e.stopPropagation();close(true)},outside=e=>{const r=node.getBoundingClientRect();if(e.target===node&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close()};
  node.addEventListener('cancel',cancel);node.addEventListener('pointerdown',outside);node.querySelector('.trek-collection-close')?.focus({preventScroll:true});
  return()=>{alive=false;opening?.cancel();motionRef.current?.stop();node.removeEventListener('cancel',cancel);node.removeEventListener('pointerdown',outside);node.close();release();if(trigger?.isConnected)trigger.focus({preventScroll:true})};
 },[]);
 useLayoutEffect(()=>{const measure=()=>{const w=stage.current.clientWidth,h=stage.current.clientHeight,phone=w<640,desktopGame=gaming&&innerWidth>700,ch=inline?Math.max(84,Math.min(gaming?160:178,h*(gaming?.72:.76))):Math.max(140,Math.min(gaming?(phone?200:260):(phone?250:330),h-100)),cw=Math.min(gaming?(phone?134:desktopGame?188:174):(phone?167:220),ch/(desktopGame?1.35:1.5));setConfig({gaming,phone:innerWidth<=700,width:cw,height:ch,x:inline?Math.max(18,Math.min(cw*.55,(w-cw-12)/4)):Math.max(phone?12:30,Math.min(gaming?115:130,(w-cw-48)/(gaming?3:4))),y:Math.min(24,Math.max(12,(h-ch)/3)),sensitivity:phone?180:250,distance:phone?120:200,velocity:phone?500:800})};const observer=new ResizeObserver(measure);observer.observe(stage.current);measure();return()=>observer.disconnect()},[]);
 useEffect(()=>{if(reduced){motionRef.current?.stop();progress.set(Math.round(progress.get()))}},[reduced,progress]);
 useEffect(()=>{const node=stage.current,turn=e=>{e.preventDefault();const s=wheel.current,now=performance.now();s.delta+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(s.delta)<40||now-s.last<260)return;const direction=Math.sign(s.delta);s.delta=0;s.last=now;goRef.current(Math.round(progress.get())+direction)};node.addEventListener('wheel',turn,{passive:false});return()=>node.removeEventListener('wheel',turn)},[progress]);
 const sync=useRef({initialIndex,selected});sync.current={initialIndex,selected};
 useEffect(()=>{const value=sync.current;if(inline&&active&&value.selected!==value.initialIndex)goRef.current(value.initialIndex,true)},[inline,active]);
 const select=(i,node,centered)=>{if(performance.now()<clickAfter.current)return;if(centered){callbacks.current.onIndexChange?.(i);if(!gaming||inline)callbacks.current.onEntry(index,i,node)}else{let d=i-wrap(Math.round(progress.get()),total);if(d>total/2)d-=total;if(d<-total/2)d+=total;go(Math.round(progress.get())+d)}};
 const Host=inline?'div':'dialog';
 const content=<Host ref={dialog} className={'trek-collection'+(gaming?' game-folder-collection':'')+(inline?' collection-inline':'')} aria-labelledby={inline?undefined:'trek-collection-title'} style={{'--trek-accent':gaming?'#b9c79f':book.color}} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();go(Math.round(progress.get())+(e.key==='ArrowRight'?1:-1),true)}}}>
  <header className='trek-collection-head'><button className='trek-collection-close' type='button' aria-label={gaming?'Close games collection':'Close trekking collection'} onClick={()=>closeRef.current()}>×</button></header>
  <div className='trek-collection-intro'><h2 id={inline?undefined:'trek-collection-title'}>{book.title}</h2><p>{book.note}</p></div>
  <motion.div ref={stage} className='trek-fan-stage' role='region' aria-label={gaming?'Game folder carousel':'Trekking photo carousel'}  onPointerCancel={()=>{clickAfter.current=0;go(Math.round(progress.get()))}} onPanStart={()=>{if(gaming&&!folderExpanded){clickAfter.current=Infinity;return;}motionRef.current?.stop();start.current=progress.get();clickAfter.current=Infinity}} onPan={(_,info)=>{if(!gaming||folderExpanded)progress.set(progress.get()-info.delta.x/config.sensitivity)}} onPanEnd={(_,info)=>{if(gaming&&!folderExpanded){clickAfter.current=performance.now()+180;return;}const shift=Math.max(-3,Math.min(3,Math.round(-info.offset.x/config.distance-info.velocity.x/config.velocity)));clickAfter.current=performance.now()+180;go(Math.round(start.current)+shift)}}>
   {gaming&&<div className='game-folder-back' aria-hidden='true'><span/></div>}
   {book.entries.map((entry,i)=><TrailCard key={entry.id||entry.title} entry={entry} index={i} total={total} progress={progress} selected={selected===i} config={config} expanded={!gaming||folderExpanded} folderOpen={folderOpen} onSelect={select} onExplore={(i,node)=>{if(performance.now()>=clickAfter.current)callbacks.current.onEntry(index,i,node)}}/>)}
   {gaming&&<ControllerPanel expanded={folderExpanded} onToggle={()=>{if(performance.now()>=clickAfter.current){if(inline)callbacks.current.onEntry(index,selected,stage.current);else setFolderExpanded(v=>!v)}}}/>}
  </motion.div>
  <CollectionCounter disabled={gaming&&!folderExpanded} entries={book.entries} selected={selected} onSelect={i=>{motionRef.current?.stop();progress.set(i);setSelected(i);callbacks.current.onIndexChange?.(i)}}/>
 </Host>;
 return inline?content:createPortal(content,document.body);
}

function ControllerPanel({expanded,onToggle}){
 return <button type="button" className={'game-controller-panel'+(expanded?' is-expanded':'')} aria-label={expanded?'Fold game folder':'Open game folder'} aria-expanded={expanded} onClick={onToggle}>
 <span className="game-controller-contour" aria-hidden="true"/>
 <span className="game-dpad" aria-hidden="true"><i>▴</i><i>◂</i><i>▸</i><i>▾</i></span>
 <span className="game-system-buttons" aria-hidden="true"><i>≡</i><i>⌁</i></span>
 <span className="game-stick game-stick-left" aria-hidden="true"/><span className="game-stick game-stick-right" aria-hidden="true"/>
 <span className="game-face-buttons" aria-hidden="true"><i>△</i><i>□</i><i>○</i><i>×</i></span>
 <span className="game-folder-status">{expanded?'SELECT A COVER':'PRESS TO PLAY'}</span>
 </button>;
}
