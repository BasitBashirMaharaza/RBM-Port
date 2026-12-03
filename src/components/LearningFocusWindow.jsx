import {useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import './learning-focus-window.css';
import './learning-focus-desktop.css';

export default function LearningFocusWindow({file,source,trigger,direct,onClosed,children}){
 const root=useRef(null),closeRef=useRef(()=>{}),[original,setOriginal]=useState(false);
 useLayoutEffect(()=>{
  const phone=matchMedia('(max-width:600px)').matches;
  const node=root.current,preference=matchMedia('(prefers-reduced-motion:reduce)'),reduce=preference.matches;let alive=true,closing=false,motion=null;
  const overflow=document.body.style.overflow,gutter=document.documentElement.style.scrollbarGutter;document.documentElement.style.scrollbarGutter='stable';node.showModal();document.body.style.overflow='hidden';
  const origin=()=>{const target=source?.isConnected?source.getBoundingClientRect():trigger.getBoundingClientRect(),r={left:node.offsetLeft,top:node.offsetTop,width:node.offsetWidth,height:node.offsetHeight};return `translate(${target.left+target.width/2-r.left-r.width/2}px,${target.top+target.height/2-r.top-r.height/2}px) scale(${target.width/r.width},${target.height/r.height})`};
  if(!direct&&!reduce){node.dataset.state='opening';motion=node.animate([{transform:origin(),opacity:.8},{transform:'none',opacity:1}],{duration:phone?360:280,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});motion.finished.then(()=>{if(alive&&!closing)node.dataset.state='open'}).catch(()=>{});}else node.dataset.state='open';
  const close=(instant=false)=>{
   if(!alive||closing)return;closing=true;node.dataset.state='closing';
   if(instant||preference.matches){onClosed();return;}
   const current=getComputedStyle(node).transform;motion?.cancel();const end=origin();
   motion=node.animate([{transform:current,opacity:1},{transform:end,opacity:0}],{duration:phone?300:220,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});
   motion.finished.then(()=>{if(alive)onClosed()}).catch(()=>{});
  };
  closeRef.current=close;
  const outside=event=>{const r=node.getBoundingClientRect();if(event.target===node&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))close()};
  const cancel=event=>{event.preventDefault();close()};
  const resize=()=>{if(closing){onClosed();return;}motion?.cancel();node.dataset.state='open'};
  const preferenceChanged=()=>{if(preference.matches)resize()};preference.addEventListener('change',preferenceChanged);
  node.addEventListener('pointerdown',outside);node.addEventListener('cancel',cancel);window.addEventListener('resize',resize);[...node.querySelectorAll('button')].find(button=>button.getClientRects().length)?.focus({preventScroll:true});
  return()=>{alive=false;motion?.cancel();preference.removeEventListener('change',preferenceChanged);node.removeEventListener('pointerdown',outside);node.removeEventListener('cancel',cancel);window.removeEventListener('resize',resize);node.close();document.body.style.overflow=overflow;document.documentElement.style.scrollbarGutter=gutter;if(trigger?.isConnected)trigger.focus({preventScroll:true})};
 },[]);
 useLayoutEffect(()=>{root.current?.querySelector('.ld-focus-content')?.scrollTo({top:0,behavior:'instant'})},[original]);
 return createPortal(<dialog ref={root} className='ld-cinematic-window' aria-label={file.title+' expanded preview'} style={{'--file-color':file.color}}>
  <div className='ld-window-titlebar'><span>▤ {file.filename}</span><div><button type='button' className='ld-focus-return' aria-label='Return preview to computer' onClick={()=>closeRef.current()}><svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><path d='M8 3v5H3m18 0h-5V3M3 16h5v5m8 0v-5h5' stroke='currentColor' strokeWidth='1.5'/></svg><span>Back to monitor</span></button><button type='button' aria-label='Close expanded preview' onClick={()=>closeRef.current()}>×</button></div></div>
  <div className='ld-focus-context'><span>{original?'ORIGINAL CERTIFICATE':file.kind==='game'?'DESKTOP ARCADE':file.kind==='folder'?'CAPABILITY NOTES':file.record.certificate?'VERIFIED CERTIFICATE':'ACADEMIC RECORD'}</span><span>{file.kind==='folder'?file.title:file.record.institution}</span>{original&&<button type='button' onClick={()=>setOriginal(false)}>←︎ Document details</button>}</div>
  <div className='ld-focus-controls'>
   {original&&<button type='button' aria-label='Return to document details' onClick={()=>setOriginal(false)}>←︎</button>}
   <button type='button' className='ld-focus-close' aria-label='Close expanded preview' onClick={()=>closeRef.current()}><span aria-hidden='true'>×</span></button>
  </div>
  <div className='ld-focus-content'>{original?<div className='ld-focus-original'><img src={file.record.certificate} alt={file.title+' original certificate'}/></div>:children({openOriginal:()=>setOriginal(true)})}</div>
  <div className='ld-window-status'><span>{file.kind==='game'?'Arrow keys / WASD · Space to pause':file.kind==='folder'?file.group.length-1+' working notes':'Read-only document'}</span><span>Click outside to return to the computer</span></div>
 </dialog>,document.body);
}
