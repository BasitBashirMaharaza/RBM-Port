import {useLayoutEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import {lockDialogScroll} from './dialogScrollLock.js';
import './collection-image-viewer.css';

export default function CollectionImageViewer({src,alt,origin,trigger,direct,onClosed}){
 const dialog=useRef(null),image=useRef(null),closeRef=useRef(()=>{});
 useLayoutEffect(()=>{
  const node=dialog.current,picture=image.current,preference=matchMedia('(prefers-reduced-motion:reduce)');
  let alive=true,closing=false,motion=null,fade=null;node.showModal();const release=lockDialogScroll();
  const sourceTransform=()=>{const from=trigger?.isConnected?trigger.getBoundingClientRect():origin,to=picture.getBoundingClientRect();return `translate(${from.left+from.width/2-to.left-to.width/2}px,${from.top+from.height/2-to.top-to.height/2}px) scale(${from.width/to.width},${from.height/to.height})`};
  const start=()=>{if(!alive||closing)return;if(!direct&&!preference.matches){motion=picture.animate([{transform:sourceTransform(),opacity:.7},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});fade=node.animate([{opacity:0},{opacity:1}],{duration:180,fill:'both'});motion.finished.then(()=>{if(alive)node.dataset.state='open'}).catch(()=>{});}else node.dataset.state='open'};
  const close=(instant=false)=>{if(closing||!alive)return;closing=true;node.dataset.state='closing';const pose={transform:getComputedStyle(picture).transform,opacity:getComputedStyle(picture).opacity};motion?.cancel();fade?.cancel();if(instant||preference.matches){onClosed();return}motion=picture.animate([pose,{transform:sourceTransform(),opacity:0}],{duration:240,easing:'cubic-bezier(.77,0,.175,1)',fill:'both'});fade=node.animate([{opacity:1},{opacity:0}],{duration:240,fill:'both'});motion.finished.then(()=>{if(alive)onClosed()}).catch(()=>{})};closeRef.current=close;
  const cancel=event=>{event.preventDefault();event.stopPropagation();close(true)};
  const resize=()=>{motion?.cancel();fade?.cancel();node.dataset.state='open'};
  const hidden=()=>{node.dataset.paused=String(document.hidden)};
  node.addEventListener('cancel',cancel);window.addEventListener('resize',resize);document.addEventListener('visibilitychange',hidden);
  if(picture.complete&&picture.naturalWidth)start();else picture.addEventListener('load',start,{once:true});
  node.querySelector('button').focus({preventScroll:true});
  return()=>{alive=false;motion?.cancel();fade?.cancel();picture.removeEventListener('load',start);node.removeEventListener('cancel',cancel);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',hidden);node.close();release();trigger?.isConnected&&trigger.focus({preventScroll:true})};
 },[]);
 return createPortal(<dialog ref={dialog} className='collection-image-viewer' aria-label={alt+' full-screen image'}><button type='button' className='collection-image-close' aria-label='Close full-screen image' onClick={event=>closeRef.current(event.detail===0)}>×</button><div className='collection-image-stage' onClick={event=>{if(event.target===event.currentTarget)closeRef.current()}}><img ref={image} src={src} alt={alt} decoding='async' draggable='false'/></div><span className='collection-image-caption'>{alt}</span></dialog>,document.body);
}
