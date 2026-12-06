import {memo,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {beyondBooks} from './beyondCvData.js';
import {warmCollections,warmBook,warmAppPreviews} from './beyondMediaCache.js';
import {createBeyondBookSound} from './beyondBookSound.js';
import BeyondIpadAppView from './BeyondIpadApps.jsx';
import IpadSmartStack from './IpadSmartStack.jsx';
import BeyondDeskAccessories,{GlassesExperience} from './BeyondDeskAccessories.jsx';
import './beyond-ipad.css';
import './beyond-ipad-exterior.css';
import './beyond-desk-accessories.css';
import './beyond-desk-3d.css';
import './ipad-refinements.css';

const appMeta=[
 {short:'Photos',cls:'trails',label:'Trekking & camping'},
 {short:'Music',cls:'music',label:'Favourite songs'},
 {short:'TV',cls:'cinema',label:'Favourite movies'},
 {short:'Arcade',cls:'games',label:'Favourite games'},
 ...beyondBooks[4].entries.map(profile=>({short:profile.title,cls:profile.id,label:profile.title,profile})),
];

const bookFor=index=>index<4?beyondBooks[index]:{...beyondBooks[4],entries:[appMeta[index].profile],title:appMeta[index].short};
function AppGlyph({index,className='bcv-app-glyph'}){
 if(index>=4){const id=appMeta[index].cls;return <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">{id==='instagram'?<><rect x="12" y="12" width="40" height="40" rx="12"/><circle cx="32" cy="32" r="10"/><circle cx="45" cy="19" r="2" fill="currentColor" stroke="none"/></>:id==='youtube'?<><rect x="8" y="17" width="48" height="32" rx="10" fill="currentColor" stroke="none"/><path d="m27 25 14 8-14 8Z" fill="#ff243f" stroke="none"/></>:id==='x'?<><path d="m16 13 29 38h6L22 13Z" fill="currentColor" stroke="none"/><path d="M47 13 16 51" strokeWidth="3"/></>:<path d="M32 11c-9 0-13 6-13 15v8l-6 6 8 3 3 8 8-3 8 3 3-8 8-3-6-6v-8c0-9-4-15-13-15Z" fill="white" stroke="#111" strokeWidth="2"/>}</svg>;}

 if(index===0){
  const petals=['#ff5f56','#ff9f0a','#ffd60a','#30d158','#64d2ff','#0a84ff','#5e5ce6','#bf5af2'];
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
   {petals.map((fill,i)=><rect key={fill} x="26" y="7" width="12" height="22" rx="6" fill={fill} fillOpacity="0.86" transform={`rotate(${i*45} 32 32)`}/>)}
  </svg>;
 }
 if(index===1){
  return <svg className={className} viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
   <path d="M44 13.5 23 18.2c-1.4.3-2.4 1.5-2.4 3v20.4a7 7 0 1 0 4.4 6.5V27.6l16.6-3.7v13.8a7 7 0 1 0 4.4 6.5V16.4c0-1.9-1.8-3.3-3.6-2.9Z"/>
  </svg>;
 }
 if(index===2){
  return <svg className={className} viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
   <path d="M18.8 25.4c-.9 0-2.2-.8-3.5-.8-1.8 0-3.7 1.1-4.5 2.8-1.9 3.2-.5 8.1 1.4 10.8.9 1.3 2 2.7 3.4 2.7 1.3-.1 1.9-.9 3.5-.9 1.6 0 2.1.9 3.5.9 1.5 0 2.4-1.3 3.3-2.6 1-1.5 1.4-2.9 1.5-3-.1-.1-2.8-1.1-2.8-4.2 0-2.6 2.1-3.9 2.2-4-1.2-1.8-3.1-2-3.8-2.1-1.6-.1-3.2 1-4.2 1Zm2.3-3.1c.7-.9 1.3-2.1 1.1-3.4-1.1 0-2.4.7-3.1 1.6-.7.8-1.3 2.1-1.1 3.3 1.2.1 2.4-.6 3.1-1.5Z"/>
   <path d="M35.5 25.3v4.4h3.5v3.2h-3.5v6.8c0 1.4.6 2 2 2 .5 0 1-.1 1.4-.2v3.1c-.6.2-1.4.4-2.4.4-3.3 0-4.9-1.7-4.9-5.1v-7h-2.5v-3.2h2.5v-3.8l3.9-.6Zm9.2 19.3-5.2-14.9h4.1l3.1 10.7h.1l3.1-10.7H54l-5.2 14.9h-4.1Z"/>
  </svg>;
 }
 if(index===3){
  return <svg className={className} viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
   <path d="M21 15c1.8 0 3.3 1.3 3.6 3l.8 4.5h13.2l.8-4.5a3.7 3.7 0 1 1 7.2 1.3l-.9 4.5a11.5 11.5 0 0 1 6.3 10.3v7.4a6.5 6.5 0 0 1-11.2 4.5l-4.2-4.3H27.4l-4.2 4.3A6.5 6.5 0 0 1 12 41.5v-7.4a11.5 11.5 0 0 1 6.3-10.3l-.9-4.5A3.7 3.7 0 0 1 21 15Zm.5 13a2.2 2.2 0 0 0-2.2 2.2v2h-2a2.2 2.2 0 0 0 0 4.4h2v2a2.2 2.2 0 0 0 4.4 0v-2h2a2.2 2.2 0 0 0 0-4.4h-2v-2a2.2 2.2 0 0 0-2.2-2.2Zm19.5.5a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Zm5 4.8a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z"/>
  </svg>;
 }
 return <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
  <rect x="49" y="10" width="9" height="11" rx="2" fill="#ff453a"/>
  <rect x="49" y="21" width="9" height="11" rx="2" fill="#0a84ff"/>
  <rect x="49" y="32" width="9" height="11" rx="2" fill="#30d158"/>
  <rect x="49" y="43" width="9" height="11" rx="2" fill="#ff9f0a"/>
  <rect x="8" y="8" width="44" height="48" rx="7" fill="#f3f1ec"/>
  <circle cx="30" cy="25" r="7.5" fill="#7a7d84"/>
  <path d="M17.5 45.5c0-6.2 5.6-10.5 12.5-10.5s12.5 4.3 12.5 10.5" fill="#7a7d84"/>
 </svg>;
}

export default memo(function BeyondCvSection(){
 const deskScene=useRef(null),deskHost=useRef(null);
 const root=useRef(null),screenRef=useRef(null),appRefs=useRef([]),sound=useRef(null),toastTimer=useRef(0),launchTimer=useRef(0),closeTimer=useRef(0),volTimer=useRef(0),wakeTimer=useRef(0),wakeRun=useRef(null),wakeOrigin=useRef(null),wakeBusy=useRef(false),wakeFocus=useRef(false);
 const [unlocked,setUnlocked]=useState(false),[launching,setLaunching]=useState(null),[closing,setClosing]=useState(null),[collection,setCollection]=useState(null),[toast,setToast]=useState('');
 const [wakePhase,setWakePhase]=useState('idle');
 const [glassesState,setGlassesState]=useState('idle'),[glassesOrigin,setGlassesOrigin]=useState(null),[warm,setWarm]=useState(false);
 const [volume,setVolume]=useState(0.7),[volumeHud,setVolumeHud]=useState(false);
 const [clock,setClock]=useState(()=>new Date());
 useEffect(()=>{const node=root.current;const apply=()=>node.querySelectorAll('audio,video').forEach(media=>{media.volume=volume;});apply();node.addEventListener('play',apply,true);return()=>node.removeEventListener('play',apply,true);},[volume]);
 const [trailIndex,setTrailIndex]=useState(0),[gameIndex,setGameIndex]=useState(0),[musicIndex,setMusicIndex]=useState(0),[movieIndex,setMovieIndex]=useState(beyondBooks[2].entries.length-1);

 useEffect(()=>{const load=()=>warmAppPreviews(beyondBooks);if(window.requestIdleCallback){const id=requestIdleCallback(load,{timeout:1800});return()=>cancelIdleCallback(id);}const id=setTimeout(load,700);return()=>clearTimeout(id);},[]);
 useEffect(()=>{let cancelled=false,scene;const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)return;observer.disconnect();import('./beyondDeskScene.js').then(({createBeyondDeskScene})=>{if(cancelled)return;try{scene=createBeyondDeskScene(deskHost.current,root.current);deskScene.current=scene;}catch{root.current?.removeAttribute('data-desk3d');}});},{rootMargin:'800px'});observer.observe(root.current);return()=>{cancelled=true;observer.disconnect();scene?.dispose();deskScene.current=null;};},[]);
 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){warmCollections(beyondBooks);observer.disconnect()}},{rootMargin:'900px 0px'});observer.observe(root.current);return()=>observer.disconnect()},[]);
 useEffect(()=>{const node=root.current,observer=new IntersectionObserver(([entry])=>{node.dataset.hologramVisible=String(entry.isIntersecting);},{threshold:0});observer.observe(node);return()=>observer.disconnect();},[]);
 useEffect(()=>{const effects=createBeyondBookSound();sound.current=effects;return()=>{effects.dispose();sound.current=null}},[]);
 useEffect(()=>{const timer=setInterval(()=>setClock(new Date()),30000);return()=>clearInterval(timer)},[]);
 useEffect(()=>()=>{clearTimeout(toastTimer.current);clearTimeout(launchTimer.current);clearTimeout(closeTimer.current);clearTimeout(volTimer.current);clearTimeout(wakeTimer.current);wakeRun.current?.cancel()},[]);

 const showToast=text=>{
  setToast(text);
  clearTimeout(toastTimer.current);
  toastTimer.current=setTimeout(()=>setToast(''),2400);
 };

 const adjustVolume=delta=>{
  sound.current?.unlock();
  sound.current?.play('select');
  setVolume(prev=>Math.max(0,Math.min(1,Math.round((prev+delta)*10)/10)));
  setVolumeHud(unlocked);
  clearTimeout(volTimer.current);
  volTimer.current=setTimeout(()=>setVolumeHud(false),2100);
 };

 // Complete both the lettering and the rendered light absorption before revealing the OS.
 useEffect(()=>{
  if(wakePhase!=='radiating')return;
  let cancelled=false;
  const frame=requestAnimationFrame(()=>{
   const lettering=root.current?.querySelector('.bcv-hologram-content');
   const animations=lettering?.getAnimations()||[];
   const textFinished=animations.length?Promise.all(animations.map(animation=>animation.finished.catch(()=>{}))):new Promise(resolve=>{wakeTimer.current=setTimeout(resolve,1000);});
   const lightFinished=deskScene.current?.finishAbsorption()||Promise.resolve();
   Promise.all([textFinished,lightFinished]).then(()=>{if(!cancelled){setUnlocked(true);setWakePhase('opening');}});
  });
  return()=>{cancelled=true;cancelAnimationFrame(frame);clearTimeout(wakeTimer.current);};
 },[wakePhase]);
 // The light leads; then the camera arcs from the desk plane into an overhead view.
 useLayoutEffect(()=>{
  if(wakePhase!=='opening')return;
  if(deskScene.current){let cancelled=false;deskScene.current.setAwake(true).then(()=>{if(!cancelled){wakeBusy.current=false;setWakePhase('idle');}});return()=>{cancelled=true;};}
  const node=root.current.querySelector('.bcv-ipad-desk'),origin=wakeOrigin.current;
  if(!node||!origin){wakeBusy.current=false;setWakePhase('idle');return;}
  const finalTransform=getComputedStyle(node).transform;
  const target=node.getBoundingClientRect(),tablet=root.current.querySelector('.bcv-ipad-chassis').getBoundingClientRect(),scale=origin.width*.70/tablet.width;
  const dx=origin.left+origin.width*.5-(target.left+target.width*.5),dy=origin.top+origin.height*.714-(target.top+target.height*.5);
  const angle=Math.acos(Math.min(.95,Math.max(.05,origin.height*.23/(tablet.height*scale))))*180/Math.PI;
  const from=`perspective(2200px) translate3d(${dx}px,${dy}px,0) rotateX(${angle}deg) scale(${scale})`;
  const animation=node.animate([{transform:from,opacity:0},{transform:from,opacity:1,offset:.05},{transform:finalTransform,opacity:1}],{duration:820,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});
  wakeRun.current=animation;
  animation.finished.then(()=>{if(wakeRun.current!==animation)return;wakeRun.current=null;animation.cancel();wakeBusy.current=false;setWakePhase('idle');}).catch(()=>{});
  if(wakeFocus.current)root.current.querySelector('.bcv-app-btn')?.focus({preventScroll:true});
  return()=>{if(wakeRun.current===animation)wakeRun.current=null;animation.cancel();};
 },[wakePhase]);
 useEffect(()=>{if(unlocked&&matchMedia('(min-width:601px)').matches)root.current?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});},[unlocked]);
 const unlockIpad=event=>{
  if(wakeBusy.current||unlocked)return;
  sound.current?.unlock();sound.current?.play('select');warmCollections(beyondBooks);
  wakeFocus.current=event?.detail===0;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||wakeFocus.current){setUnlocked(true);return;}
  wakeBusy.current=true;wakeOrigin.current=root.current.querySelector('.bcv-hologram-stage')?.getBoundingClientRect();
  if(wakeOrigin.current&&!deskScene.current)root.current.style.setProperty('--bcv-absorb-y',`${wakeOrigin.current.height*.43}px`);
  setWakePhase('radiating');

 };

 const lockIpad=()=>{
  clearTimeout(wakeTimer.current);wakeRun.current?.cancel();wakeRun.current=null;wakeBusy.current=false;setWakePhase('idle');
  sound.current?.unlock();
  sound.current?.play('select');
  clearTimeout(launchTimer.current);
  clearTimeout(closeTimer.current);
  setLaunching(null);
  setClosing(null);
  setCollection(null);
  setUnlocked(false);
 };

 const openCollection=(index,triggerNode)=>{
  warmBook(beyondBooks[Math.min(index,4)]);
  sound.current?.unlock();
  sound.current?.play('select');
  clearTimeout(closeTimer.current);
  setClosing(null);
  const node=triggerNode||appRefs.current[index];
  appRefs.current[index]=node;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced&&screenRef.current&&node){
   const s=screenRef.current.getBoundingClientRect(),r=node.getBoundingClientRect();
   setLaunching({index,x:r.left+r.width/2-s.left-s.width/2,y:r.top+r.height/2-s.top-s.height/2});
   clearTimeout(launchTimer.current);
   launchTimer.current=setTimeout(()=>{setCollection(index);setLaunching(null);},230);
  }else{
   setCollection(index);
  }
 };

 const closeApp=()=>{
  if(collection===null||closing)return;
  sound.current?.play('select');
  const node=appRefs.current[collection];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced&&screenRef.current&&node){
   const s=screenRef.current.getBoundingClientRect(),r=node.getBoundingClientRect();
   setClosing({x:r.left+r.width/2-s.left-s.width/2,y:r.top+r.height/2-s.top-s.height/2});
   clearTimeout(closeTimer.current);
   closeTimer.current=setTimeout(()=>{setCollection(null);setClosing(null);},230);
  }else{
   setCollection(null);
  }
 };

 const timeLabel=clock.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});

 return <section id="beyond-cv" ref={root} className="bcv-ipad-section" data-sleeping={!unlocked} data-waking={wakePhase} aria-labelledby="beyond-cv-title">
  <div ref={deskHost} className="bcv-desk-3d-host" aria-hidden="true"/>

  <div className={`bcv-ipad-desk${unlocked?' is-unlocked':' is-sleeping'}`}>
   <BeyondDeskAccessories onVolumeChange={adjustVolume} volume={volume} glassesState={glassesState} onRemove={()=>{const target=root.current.querySelector('.bcv-case-glasses');if(target)setGlassesOrigin(target.getBoundingClientRect());setGlassesState('taking-off');}} onWear={rect=>{setGlassesOrigin(rect);setGlassesState('putting-on');}}/>
   <div className="bcv-hardware-controls" aria-label="iPad hardware controls">     <button type="button" className="bcv-hw-power" aria-label={unlocked?'Sleep iPad':'Wake iPad'} title={unlocked?'Sleep iPad':'Wake iPad'} onClick={()=>unlocked?lockIpad():unlockIpad()}/>
     <button type="button" className="bcv-hw-vol bcv-hw-vol-up" aria-label="Volume up" onClick={()=>adjustVolume(0.1)}/>
     <button type="button" className="bcv-hw-vol bcv-hw-vol-down" aria-label="Volume down" onClick={()=>adjustVolume(-0.1)}/>
</div>
   <div className="bcv-ipad-stage-wrap">
    <div className="bcv-ground-plane" aria-hidden="true"/>
    <div className="bcv-ipad-aura" aria-hidden="true"/>

    {(!unlocked||wakePhase==='opening')&&(
     <button type="button" className="bcv-hologram-stage" aria-hidden={unlocked||undefined} tabIndex={unlocked?-1:0} onClick={unlockIpad} aria-label="Wake iPad and explore Beyond the CV">
      <svg className="bcv-reference-scene" viewBox="0 0 1024 520" fill="none" aria-hidden="true">
       <defs>
        <linearGradient id="bcv-metal" x1="150" y1="410" x2="875" y2="410" gradientUnits="userSpaceOnUse"><stop stopColor="#141619"/><stop offset=".012" stopColor="#939699"/><stop offset=".035" stopColor="#4b4e51"/><stop offset=".12" stopColor="#424548"/><stop offset=".5" stopColor="#202225"/><stop offset=".89" stopColor="#34373a"/><stop offset=".976" stopColor="#888b8e"/><stop offset="1" stopColor="#141619"/></linearGradient>
        <linearGradient id="bcv-glass" x1="512" y1="310" x2="512" y2="427" gradientUnits="userSpaceOnUse"><stop stopColor="#060909"/><stop offset=".48" stopColor="#080c0e"/><stop offset="1" stopColor="#010203"/></linearGradient>
        <linearGradient id="bcv-rim" x1="512" y1="308" x2="512" y2="430" gradientUnits="userSpaceOnUse"><stop stopColor="#333b32" stopOpacity=".5"/><stop offset=".5" stopColor="#040505"/><stop offset="1" stopColor="#b2b5ba" stopOpacity=".5"/></linearGradient>
        <radialGradient id="bcv-floor"><stop stopColor="#777c8b" stopOpacity=".19"/><stop offset="1" stopColor="#777c8b" stopOpacity="0"/></radialGradient>
        <linearGradient id="bcv-ray-green" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#d6ff94" stopOpacity="0"/><stop offset=".13" stopColor="#bded7a" stopOpacity=".82"/><stop offset=".46" stopColor="#a8d66c" stopOpacity=".55"/><stop offset="1" stopColor="#a8d66c" stopOpacity="0"/></linearGradient>
        <linearGradient id="bcv-ray-lavender" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#aab5e2" stopOpacity="0"/><stop offset=".15" stopColor="#c4ccef" stopOpacity=".75"/><stop offset=".48" stopColor="#9296c5" stopOpacity=".46"/><stop offset="1" stopColor="#9296c5" stopOpacity="0"/></linearGradient>
        <linearGradient id="bcv-ray-white" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#e0f4e6" stopOpacity="0"/><stop offset=".13" stopColor="#e0f4e6" stopOpacity=".82"/><stop offset=".47" stopColor="#d1e7e2" stopOpacity=".32"/><stop offset="1" stopColor="#d1e7e2" stopOpacity="0"/></linearGradient>
        <filter id="bcv-soft-rays" x="-50%" y="-30%" width="200%" height="170%"><feGaussianBlur stdDeviation="11"/></filter>
        <filter id="bcv-fine-rays" x="-100%" y="-30%" width="300%" height="170%"><feGaussianBlur stdDeviation="4.5"/></filter>
        <filter id="bcv-contact-shadow" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="9"/></filter>
       </defs>
       <ellipse cx="512" cy="416" rx="510" ry="130" fill="url(#bcv-floor)"/>
       <ellipse cx="512" cy="435" rx="359" ry="13" fill="#000" opacity=".85" filter="url(#bcv-contact-shadow)"/>
       <path d="M154 409Q154 403 169 401L855 401Q870 403 870 409L870 423Q870 432 845 433L179 433Q154 432 154 423Z" fill="url(#bcv-metal)" stroke="#73777a" strokeOpacity=".3"/>
       <path d="M241 318Q248 310 265 310H759Q776 310 783 318L868 407Q878 418 849 419H175Q146 418 156 407Z" fill="#010202" stroke="url(#bcv-rim)" strokeWidth="2"/>
       <path d="M254 321Q259 317 270 317H754Q765 317 770 321L845 403Q851 409 836 409H188Q173 409 179 403Z" fill="url(#bcv-glass)"/>
       <path d="M160 420Q166 423 185 423H839Q859 423 866 420" stroke="#c4c8ce" strokeOpacity=".17"/>
       <g className="bcv-reference-beams">
        <g filter="url(#bcv-soft-rays)">
         <g className="bcv-ray-flow bcv-ray-flow-green">
         <path d="M281 378 206 65 272 65 368 378Z" fill="url(#bcv-ray-green)"/>
         <path d="M324 379 282 116 335 116 402 379Z" fill="url(#bcv-ray-green)" opacity=".75"/>
         <path d="M385 381 355 160 390 160 437 381Z" fill="url(#bcv-ray-white)"/>
         </g>
         <g className="bcv-ray-flow bcv-ray-flow-lavender">
         <path d="M429 382 397 164 598 123 573 382Z" fill="url(#bcv-ray-lavender)" opacity=".7"/>
         <path d="M567 381 622 114 692 92 633 381Z" fill="url(#bcv-ray-lavender)"/>
         <path d="M627 380 697 71 768 65 692 380Z" fill="url(#bcv-ray-lavender)" opacity=".88"/>
         </g>
        </g>
        <g className="bcv-ray-flow bcv-ray-flow-fine" filter="url(#bcv-fine-rays)">
         <path d="M313 372 246 114 258 114 334 372Z" fill="url(#bcv-ray-green)"/>
         <path d="M397 379 373 190 384 190 419 379Z" fill="url(#bcv-ray-white)"/>
         <path d="M593 378 631 161 648 146 610 378Z" fill="url(#bcv-ray-white)"/>
         <path d="M672 374 722 143 738 123 690 374Z" fill="url(#bcv-ray-lavender)"/>
        </g>
       </g>
      </svg>
      <span className="bcv-wake-radiance" aria-hidden="true"/>
      <span className="bcv-projected-title"><span className="bcv-hologram-content">
       <span className="bcv-hologram-kicker">THE THINGS THAT NEVER FIT ON A CV</span>
       <h2 id="beyond-cv-title" className="bcv-hologram-title">Beyond <em>the CV</em></h2>
      </span></span>
      <span className="bcv-reference-wake">Click to explore</span>
     </button>
    )}

    <div className="bcv-ipad-chassis">
     <span className="bcv-ipad-camera" aria-hidden="true"/>

     <div ref={screenRef} className={`bcv-ipad-screen${unlocked?' is-unlocked':' is-off'}`}>
      {!unlocked?(
       <button type="button" className="bcv-off-glass" onClick={unlockIpad} aria-label="Click to explore">
        <span className="bcv-off-reflection" aria-hidden="true"/>
        <span className="bcv-off-wake-label">Click to explore</span>
       </button>
      ):(
       <>
        <div className="bcv-live-wallpaper" aria-hidden="true">
         <span className="bcv-wp-orb bcv-wp-orb-one"/>
         <span className="bcv-wp-orb bcv-wp-orb-two"/>
         <span className="bcv-wp-orb bcv-wp-orb-three"/>
         <svg className="bcv-wp-ridges" viewBox="0 0 1200 420" preserveAspectRatio="none">
          <path d="M-40 310C180 180 390 360 640 240S1020 140 1240 260"/>
          <path d="M-40 355C220 240 460 390 720 275S1040 190 1240 305"/>
          <path d="M-40 395C260 295 510 410 780 310S1070 250 1240 340"/>
         </svg>
        </div>
        <div className="bcv-ipad-sheen" aria-hidden="true"/>

        {toast&&<div key={toast} className="bcv-os-toast" role="status" aria-live="polite"><i aria-hidden="true"/><span>{toast}</span></div>}

        {volumeHud&&(
         <div className={`bcv-volume-hud${volume===0?' is-muted':volume===1?' is-max':''}`} aria-label={`Volume ${Math.round(volume*100)}%`} onPointerDown={()=>clearTimeout(volTimer.current)} onPointerUp={()=>{volTimer.current=setTimeout(()=>setVolumeHud(false),2600);}}>
          <div className="bcv-volume-track"><input type="range" className="bcv-volume-input" aria-label="iPad volume" aria-orientation="vertical" min="0" max="1" step="0.01" value={volume} onChange={e=>{setVolume(Number(e.target.value));clearTimeout(volTimer.current);}} onBlur={()=>{volTimer.current=setTimeout(()=>setVolumeHud(false),2600);}}/>
           <span className="bcv-volume-fill" style={{height:`${Math.round(volume*100)}%`}}/>
          </div>
          <svg className="bcv-volume-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
           <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" fill="currentColor" stroke="none"/>
           {volume===0?<path d="m16 9.5 5 5m0-5-5 5"/>:<>
            {volume>0&&<path d="M15.2 9.2a4.2 4.2 0 0 1 0 5.6"/>}
            {volume>0.4&&<path d="M18 6.8a7.6 7.6 0 0 1 0 10.4"/>}
           </>}
          </svg>
         </div>
        )}

        <div className="bcv-ipad-statusbar">
         <div className="bcv-ipad-status-left">
          <span>{timeLabel}</span>
         </div>
         <div className="bcv-ipad-status-right">
          <button type="button" className="bcv-ipad-lock-btn" onClick={lockIpad} aria-label="Sleep iPad">Sleep</button>
          <svg viewBox="0 0 18 12" fill="currentColor" aria-hidden="true"><rect x="1" y="7" width="2.5" height="4" rx="0.6"/><rect x="5" y="5" width="2.5" height="6" rx="0.6"/><rect x="9" y="3" width="2.5" height="8" rx="0.6"/><rect x="13" y="1" width="2.5" height="10" rx="0.6"/></svg>
          <span className="bcv-battery-chip">
           <span>92%</span>
           <svg viewBox="0 0 22 12" fill="none" aria-hidden="true"><rect x="1" y="1.5" width="17" height="9" rx="2.2" stroke="currentColor" strokeWidth="1.2"/><rect x="2.8" y="3.3" width="13.4" height="5.4" rx="1" fill="currentColor"/><path d="M19.5 4.5v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
          </span>
         </div>
        </div>

        {collection!==null?(
         <BeyondIpadAppView
          index={collection}
          book={bookFor(collection)}
          trailIndex={trailIndex}
          setTrailIndex={setTrailIndex}
          musicIndex={musicIndex}
          setMusicIndex={setMusicIndex}
          movieIndex={movieIndex}
          setMovieIndex={setMovieIndex}
          gameIndex={gameIndex}
          setGameIndex={setGameIndex}
          volume={volume}
          closingStyle={closing?{'--close-x':`${closing.x}px`,'--close-y':`${closing.y}px`}:null}
          onHome={closeApp}
         />
        ):(
         <div className="bcv-homescreen">
          <div className="bcv-home-grid">
           <h2 id="beyond-cv-title" className="sr-only">Beyond the CV</h2>
           <IpadSmartStack onOpen={openCollection}/>


           <div className="bcv-app-grid" role="group" aria-label="Beyond the CV apps">
            {appMeta.map((meta,index)=>{
             const book=bookFor(index);
             return <button key={meta.short} ref={node=>{appRefs.current[index]=node}} style={{'--app-order':index}} type="button" className="bcv-app-btn" aria-label={`Open ${meta.short} (${book.title})`} onClick={e=>openCollection(index,e.currentTarget)}>
              <span className={`bcv-app-icon bcv-app-icon-${meta.cls}`}>
               <AppGlyph index={index}/>
              </span>
              <span className="bcv-app-badge">{book.entries.length}</span>
              <span className="bcv-app-name">{meta.short}</span>
             </button>;
            })}
           </div>
          </div>

          <div className="bcv-os-dock-wrap">
           <nav className="bcv-os-dock" aria-label="iPad dock">
            {appMeta.map((meta,index)=>{
             const book=bookFor(index);
             return <button key={meta.short} type="button" className={`bcv-dock-app bcv-app-icon-${meta.cls}`} aria-label={`Launch ${meta.short}`} title={book.title} onClick={e=>openCollection(index,e.currentTarget)}>
              <AppGlyph index={index}/>
             </button>;
            })}
            <span className="bcv-dock-divider" aria-hidden="true"/>
            <button type="button" className="bcv-dock-app bcv-dock-lock" aria-label="Sleep iPad" title="Sleep iPad" onClick={lockIpad}>
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>
            </button>
           </nav>
          </div>
         </div>
        )}

        {launching&&<div className={`bcv-app-launch-zoom bcv-app-icon-${appMeta[launching.index].cls}`} style={{'--launch-x':`${launching.x}px`,'--launch-y':`${launching.y}px`}} aria-hidden="true"><AppGlyph index={launching.index}/></div>}

        <button type="button" className="bcv-ipad-homebar-btn" aria-label={collection!==null?'Return to Home Screen':'Sleep iPad'} onClick={()=>collection!==null?closeApp():lockIpad()}>
         <span className="bcv-ipad-homebar" aria-hidden="true"/>
        </button>
       </>
      )}
     </div>
    </div>
   </div>
  </div>
  <GlassesExperience sectionRef={root} state={glassesState} setState={setGlassesState} origin={glassesOrigin} warm={warm} setWarm={setWarm}/>
 </section>;
});
