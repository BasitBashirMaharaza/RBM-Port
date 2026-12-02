import {useEffect,useRef,useState} from 'react';
import {prepareContactVideo} from '../contactVideo.js';
import {playEmailSound} from '../emailContactSound.js';
import './mobile-email-composer.css';

function Plane(){return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M28 4 4 13l10 4 4 11L28 4ZM14 17 28 4M18 28l2-9"/></svg>}
const labels=['Opportunity','Project','AI support','Hello'];
export default function MobileEmailComposer({fields,setFields,topics,error,validate,deliver,failed,close,closing,dialogRef,firstFieldRef}){
 const [phase,setPhase]=useState('idle'),[route,setRoute]=useState('');
 const slot=useRef(null),send=useRef(null),plane=useRef(null),mail=useRef(null),alive=useRef(true),timers=useRef(new Map()),animations=useRef([]),busy=useRef(false);
 const active=phase!=='idle';
 useEffect(()=>{
  alive.current=true;const video=prepareContactVideo();video.playbackRate=.9;video.className='mec-video';slot.current.appendChild(video);video.play().catch(()=>{});
  return()=>{alive.current=false;video.pause();video.playbackRate=1;video.remove();animations.current.forEach(a=>a.cancel());for(const[id,resolve]of timers.current){clearTimeout(id);resolve(false)}timers.current.clear()};
 },[]);
 useEffect(()=>{
  const video=slot.current?.querySelector('video');if(!video)return;
  if(active)video.pause();else video.play().catch(()=>{});
 },[active]);
 const wait=ms=>new Promise(resolve=>{const id=setTimeout(()=>{timers.current.delete(id);resolve(alive.current)},ms);timers.current.set(id,resolve)});
 const fly=async(frames,duration)=>{
  if(!alive.current)return false;
  const a=plane.current.animate(frames,{duration,easing:'cubic-bezier(.77,0,.175,1)',fill:'both'});animations.current.push(a);
  try{await a.finished;return alive.current}catch{return false}
 };
 const submit=async event=>{
  event.preventDefault();if(busy.current||!validate(fields.message))return;
  busy.current=true;const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r=send.current.getBoundingClientRect(),start={x:r.left+r.width*.25,y:r.top+r.height*.5};
  setRoute('');setPhase('launch');
  // Start delivery immediately, but never show success before the response confirms it.
  const delivery=deliver(fields.message,true).then(()=>({ok:true}),cause=>({ok:false,cause}));
  if(!await wait(32))return;
  const box=mail.current.getBoundingClientRect(),end={x:box.left+box.width*.5,y:box.top+box.height*.56},hold={x:end.x-38,y:end.y+58};
  const control={x:Math.max(22,start.x-150),y:(start.y+hold.y)*.5};
  setRoute(`M${start.x} ${start.y} Q${control.x} ${control.y} ${hold.x} ${hold.y}`);
  const frames=Array.from({length:41},(_,i)=>{const t=i/40,v=1-t,x=v*v*start.x+2*v*t*control.x+t*t*hold.x,y=v*v*start.y+2*v*t*control.y+t*t*hold.y,dx=2*v*(control.x-start.x)+2*t*(hold.x-control.x),dy=2*v*(control.y-start.y)+2*t*(hold.y-control.y);return{transform:`translate3d(${x-18}px,${y-18}px,0) rotate(${Math.atan2(dy,dx)*180/Math.PI+45}deg) scale(${.8+t*.2})`,opacity:Math.min(1,t*8),offset:t}});
  const flight=fly(reduced?[{opacity:0},{opacity:0}]:frames,reduced?100:1550);
  const [result]=await Promise.all([delivery,flight]);if(!alive.current)return;
  if(!result.ok){animations.current.forEach(a=>a.cancel());animations.current=[];setPhase('idle');busy.current=false;failed(result.cause);return}
  setPhase('arriving');if(!await wait(reduced?0:240))return;
  if(!await fly(reduced?[{opacity:0},{opacity:0}]:[{transform:`translate3d(${hold.x-18}px,${hold.y-18}px,0) rotate(-30deg) scale(1)`,opacity:1},{transform:`translate3d(${end.x-18}px,${end.y-18}px,0) rotate(-28deg) scale(.2)`,opacity:0}],reduced?100:650))return;
  setPhase('sent');playEmailSound('success');if(await wait(reduced?700:1100))close();
 };
 const change=key=>e=>setFields(v=>({...v,[key]:e.target.value}));
 return <div className={'mobile-email-composer'+(closing?' is-closing':'')} data-phase={phase}>
  <div className="mec-video-slot" ref={slot} aria-hidden="true"/><div className="mec-shade" aria-hidden="true"/>
  <div className="mec-brand" aria-hidden="true">BASIT BASHIR</div>
  <button className="mec-close" type="button" onClick={close} aria-label="Close message form"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m6 6 8 8m0-8-8 8"/></svg></button>
  <div className="mec-scroll"><div ref={dialogRef} tabIndex={-1} className="mec-glass" role="dialog" aria-modal="true" aria-labelledby="mobile-email-title" aria-busy={active}>
   <form onSubmit={submit} className="mec-form">
    <h2 id="mobile-email-title">Let’s talk.</h2>
    <label className="mec-field"><span>Your name</span><input ref={firstFieldRef} value={fields.name} onChange={change('name')} autoComplete="name" maxLength={100} placeholder="Your name" required disabled={active}/></label>
    <label className="mec-field"><span>Your email</span><input value={fields.email} onChange={change('email')} type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required disabled={active}/></label>
    <fieldset className="mec-purpose"><legend>Purpose of email</legend><div role="group" aria-label="Purpose of email">{topics.map((topic,i)=><button key={topic} type="button" aria-pressed={fields.subject===topic} disabled={active} onClick={()=>setFields(v=>({...v,subject:topic}))}>{labels[i]}</button>)}</div></fieldset>
    <label className="mec-field mec-note"><span>Your note</span><textarea aria-label="Your note" value={fields.message} onChange={change('message')} maxLength={5000} minLength={10} required placeholder="Write your message here…" disabled={active}/><small aria-hidden="true">{fields.message.length.toLocaleString()} / 5,000</small></label>
    {error&&<p className="mec-error" role="alert">{error}</p>}
    <button ref={send} className="mec-send" type="submit" disabled={active}><Plane/><span>Send</span></button>
   </form>
  </div></div>
  <div className="mec-cinema" aria-hidden="true">
   <div ref={mail} className="mec-mailbox"><div className="mec-post"/><div className="mec-mail-side"/><div className="mec-mail-shell"><span className="mec-mail-slot"/><div className="mec-mail-door"><span/></div></div><div className="mec-mail-flag"/><svg className="mec-sprig" viewBox="0 0 120 80" fill="none"><path d="M12 70Q60 64 104 10"/><path d="M42 58Q20 25 14 40q4 20 28 18ZM60 43Q36 8 34 24q8 20 26 19ZM70 38q34 6 33-8-16-6-33 8ZM87 20Q70-3 67 9q5 16 20 11Z"/></svg></div>
   <svg className="mec-trail" aria-hidden="true"><path key={route} d={route} pathLength="1"/></svg><div ref={plane} className="mec-plane"><Plane/></div>
   <div className="mec-success"><svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4L19 6"/></svg><span>Message sent</span></div>
  </div>
  <span className="sr-only" role="status" aria-live="polite">{phase==='sent'?'Message sent. Returning to the portfolio.':active?'Sending your message…':''}</span>
 </div>
}
