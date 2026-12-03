import {useId,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {lockDialogScroll} from '../dialogScrollLock.js';
import './social-stack-card.css';

function SocialIcon({id}){
 if(id==='instagram')return <svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><rect x='3' y='3' width='18' height='18' rx='5'/><circle cx='12' cy='12' r='4'/><circle cx='17.5' cy='6.5' r='1' fill='currentColor' stroke='none'/></svg>;
 if(id==='youtube')return <svg viewBox='0 0 24 24' aria-hidden='true'><rect x='1' y='4' width='22' height='16' rx='5' fill='currentColor' stroke='none'/><path d='m10 8 6 4-6 4Z' fill='var(--social-play-ink)' stroke='none'/></svg>;
 if(id==='x')return <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path stroke='none' d='M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.2-8.3L1 2h6.4l4.4 5.8L18.9 2Zm-1.1 18h1.7L6.5 3.9H4.7L17.8 20Z'/></svg>;
 return <svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><path d='M12 2c-4 0-5.1 3.4-4.6 7.2-.6.5-1.3-.4-2-.2-.9.3-.8 1.4.3 1.9l1.5.6c-.5 2-1.8 3.9-4.3 4.7-.7.3-.4 1 .5 1.2l1.9.5.5 1.6c.2.5 1.4-.1 2.1 0 1.2.1 2.1 1.7 4.1 1.7s2.9-1.6 4.1-1.7c.7-.1 1.9.5 2.1 0l.5-1.6 1.9-.5c.9-.2 1.2-.9.5-1.2-2.5-.8-3.8-2.7-4.3-4.7l1.5-.6c1.1-.5 1.2-1.6.3-1.9-.7-.2-1.4.7-2 .2C17.1 5.4 16 2 12 2Z'/></svg>;
}

export default function SocialStackCard({book,onClose,trigger,inline=false}){
 const dialog=useRef(null),closeRef=useRef(()=>{}),callback=useRef(onClose),id=useId();callback.current=onClose;
 const [hovered,setHovered]=useState(false),[pinned,setPinned]=useState(false),[focused,setFocused]=useState(false),[active,setActive]=useState(null);
 const expanded=hovered||pinned||focused;
 useLayoutEffect(()=>{
  if(inline)return;
  const node=dialog.current,reduce=matchMedia('(prefers-reduced-motion:reduce)');let disposed=false,closing=false,animation;
  node.showModal();const release=lockDialogScroll();
  if(!reduce.matches)animation=node.animate([{opacity:0,transform:'translateY(10px) scale(.98)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.23,1,.32,1)'});
  closeRef.current=(direct=false)=>{if(closing)return;closing=true;node.dataset.closing='true';if(direct||reduce.matches){callback.current();return}const pose={opacity:getComputedStyle(node).opacity,transform:getComputedStyle(node).transform};animation?.cancel();animation=node.animate([pose,{opacity:0,transform:'translateY(8px) scale(.985)'}],{duration:240,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});animation.finished.then(()=>{if(!disposed)callback.current()}).catch(()=>{})};
  const cancel=e=>{e.preventDefault();e.stopPropagation();closeRef.current(true)},outside=e=>{const r=node.getBoundingClientRect();if(e.target===node&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeRef.current()};
  node.addEventListener('cancel',cancel);node.addEventListener('pointerdown',outside);node.querySelector('.social-stack-close')?.focus({preventScroll:true});
  return()=>{disposed=true;animation?.cancel();node.removeEventListener('cancel',cancel);node.removeEventListener('pointerdown',outside);node.close();release();if(trigger?.isConnected)trigger.focus({preventScroll:true})};
 },[]);
 const Host=inline?'div':'dialog';
 const content=<Host ref={dialog} className={'social-stack-dialog'+(inline?' collection-inline':'')} aria-label='Social media collection'>
  <header className='social-stack-head'><button type='button' className='social-stack-close' aria-label='Close social collection' onClick={()=>closeRef.current()}>×</button></header>
  <div className='social-stack-scene'>
   <div className={'social-stack-card'+(expanded?' is-expanded':'')} onPointerEnter={e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches)setHovered(true)}} onPointerLeave={()=>{setHovered(false);setActive(null)}} onFocusCapture={e=>{if(e.target.matches(':focus-visible'))setFocused(true)}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setFocused(false);setActive(null)}}}>
    <button className='social-stack-toggle' type='button' aria-expanded={expanded} aria-controls={id} aria-label={expanded?'Collapse social links':'Reveal social links'} onClick={()=>setPinned(v=>!v)}><span>Socials</span></button>
    <div id={id} className='social-stack-links' aria-label='Social profiles'>{book.entries.map((profile,index)=><a key={profile.id} className={'social-stack-sheet social-stack-sheet-'+(index+1)} href={profile.url} target='_blank' rel='noopener noreferrer' aria-label={'Visit '+profile.title+' — '+profile.handle+' (opens in a new tab)'} aria-hidden={!expanded} tabIndex={expanded?0:-1} onPointerEnter={()=>setActive(profile)} onFocus={()=>setActive(profile)}><SocialIcon id={profile.id}/></a>)}</div>
   </div>
   <div className={'social-stack-caption'+(expanded&&active?' is-visible':'')} aria-live='polite'>{active&&<><strong>{active.title} <span>{active.handle}</span></strong><span>{active.caption}</span></>}</div>
  </div>
 </Host>;
 return inline?content:createPortal(content,document.body);
}
