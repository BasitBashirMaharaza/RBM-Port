import {memo,useEffect,useRef,useState} from 'react';
import {beyondBooks} from './beyondCvData.js';
import {warmCollections,warmBook} from './beyondMediaCache.js';
import {createBeyondBookSound} from './beyondBookSound.js';
import BeyondIpadAppView from './BeyondIpadApps.jsx';
import './beyond-ipad.css';

const coverFor=entry=>entry.cover||`/beyond-cv/social/mood-${entry.id}.svg`;
const appMeta=[
 {short:'Photos',cls:'trails',label:'Trekking & camping'},
 {short:'Music',cls:'music',label:'Favourite songs'},
 {short:'TV',cls:'cinema',label:'Favourite movies'},
 {short:'Arcade',cls:'games',label:'Favourite games'},
 {short:'Contacts',cls:'socials',label:'Social media'},
];

function AppGlyph({index,className='bcv-app-glyph'}){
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
 const root=useRef(null),screenRef=useRef(null),appRefs=useRef([]),sound=useRef(null),toastTimer=useRef(0),launchTimer=useRef(0),closeTimer=useRef(0),volTimer=useRef(0);
 const [unlocked,setUnlocked]=useState(false),[launching,setLaunching]=useState(null),[closing,setClosing]=useState(null),[collection,setCollection]=useState(null),[toast,setToast]=useState('');
 const [volume,setVolume]=useState(0.7),[volumeHud,setVolumeHud]=useState(false),[volPulse,setVolPulse]=useState(0);
 const [clock,setClock]=useState(()=>new Date());
 const [trailIndex,setTrailIndex]=useState(0),[gameIndex,setGameIndex]=useState(0),[musicIndex,setMusicIndex]=useState(0),[movieIndex,setMovieIndex]=useState(beyondBooks[2].entries.length-1);

 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){warmCollections(beyondBooks);observer.disconnect()}},{rootMargin:'900px 0px'});observer.observe(root.current);return()=>observer.disconnect()},[]);
 useEffect(()=>{const effects=createBeyondBookSound();sound.current=effects;return()=>{effects.dispose();sound.current=null}},[]);
 useEffect(()=>{const timer=setInterval(()=>setClock(new Date()),30000);return()=>clearInterval(timer)},[]);
 useEffect(()=>()=>{clearTimeout(toastTimer.current);clearTimeout(launchTimer.current);clearTimeout(closeTimer.current);clearTimeout(volTimer.current)},[]);

 const showToast=text=>{
  setToast(text);
  clearTimeout(toastTimer.current);
  toastTimer.current=setTimeout(()=>setToast(''),2400);
 };

 const adjustVolume=delta=>{
  if(!unlocked)return;
  sound.current?.unlock();
  sound.current?.play('select');
  setVolume(prev=>Math.max(0,Math.min(1,Math.round((prev+delta)*10)/10)));
  setVolumeHud(true);
  setVolPulse(p=>p+1);
  clearTimeout(volTimer.current);
  volTimer.current=setTimeout(()=>setVolumeHud(false),2100);
 };

 const unlockIpad=()=>{
  sound.current?.unlock();
  sound.current?.play('select');
  warmCollections(beyondBooks);
  setUnlocked(true);
 };

 const lockIpad=()=>{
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
  warmBook(beyondBooks[index]);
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

 const featuredEntryFor=index=>{
  const entries=beyondBooks[index].entries;
  if(index===0)return entries[trailIndex]||entries[0];
  if(index===1)return entries[musicIndex]||entries[0];
  if(index===2)return entries[movieIndex]||entries[entries.length-1];
  if(index===3)return entries[gameIndex]||entries[0];
  return entries[0];
 };

 const timeLabel=clock.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});

 return <section id="beyond-cv" ref={root} className="bcv-ipad-section" aria-labelledby="beyond-cv-title">
  <div className="bcv-ipad-topline">
   <span>05 — BEYOND THE CV</span>
   <span>{unlocked?(collection!==null?'IPADOS · TAP HOME BAR TO RETURN':'IPADOS · TAP ANY APP TO EXPLORE'):'CLICK TO WAKE IPAD'}</span>
  </div>

  <div className={`bcv-ipad-desk${unlocked?' is-unlocked':' is-sleeping'}`}>
   <div className="bcv-ipad-stage-wrap">
    <div className="bcv-ground-plane" aria-hidden="true"/>
    <div className="bcv-ipad-aura" aria-hidden="true"/>

    {!unlocked&&(
     <button type="button" className="bcv-hologram-stage" onClick={unlockIpad} aria-label="Wake iPad and explore Beyond the CV">
      <svg className="bcv-hologram-svg" viewBox="0 0 900 420" preserveAspectRatio="none" aria-hidden="true">
       <defs>
        <linearGradient id="bcv-g-lime" x1="0" y1="1" x2="0" y2="0">
         <stop offset="0%" stopColor="#b8f56f" stopOpacity="0.62"/>
         <stop offset="45%" stopColor="#9be255" stopOpacity="0.28"/>
         <stop offset="100%" stopColor="#b8f56f" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id="bcv-g-indigo" x1="0" y1="1" x2="0" y2="0">
         <stop offset="0%" stopColor="#8588f2" stopOpacity="0.52"/>
         <stop offset="50%" stopColor="#757ae6" stopOpacity="0.22"/>
         <stop offset="100%" stopColor="#8588f2" stopOpacity="0"/>
        </linearGradient>
        <linearGradient id="bcv-g-white" x1="0" y1="1" x2="0" y2="0">
         <stop offset="0%" stopColor="#eef2fa" stopOpacity="0.55"/>
         <stop offset="48%" stopColor="#d8e2f4" stopOpacity="0.24"/>
         <stop offset="100%" stopColor="#eef2fa" stopOpacity="0"/>
        </linearGradient>
        <filter id="bcv-holo-blur" x="-20%" y="-20%" width="140%" height="140%">
         <feGaussianBlur stdDeviation="16"/>
        </filter>
       </defs>
       <g filter="url(#bcv-holo-blur)">
        <polygon points="210,410 340,410 230,20 75,20" fill="url(#bcv-g-lime)"/>
        <polygon points="295,410 395,410 325,35 205,35" fill="url(#bcv-g-lime)" opacity="0.72"/>
        <polygon points="365,410 535,410 560,30 340,30" fill="url(#bcv-g-indigo)"/>
        <polygon points="500,410 615,410 690,30 570,30" fill="url(#bcv-g-white)" opacity="0.88"/>
        <polygon points="565,410 690,410 825,20 675,20" fill="url(#bcv-g-white)" opacity="0.75"/>
       </g>
      </svg>
      <span className="bcv-hologram-content">
       <span className="bcv-hologram-kicker">THE THINGS THAT NEVER FIT ON A CV</span>
       <h2 id="beyond-cv-title" className="bcv-hologram-title">Beyond <em>the CV</em></h2>
      </span>
     </button>
    )}

    <div className="bcv-ipad-chassis">
     <button type="button" className="bcv-hw-power" aria-label={unlocked?'Sleep iPad':'Wake iPad'} title={unlocked?'Sleep iPad':'Wake iPad'} onClick={()=>unlocked?lockIpad():unlockIpad()}/>
     <button type="button" className="bcv-hw-vol bcv-hw-vol-up" aria-label="Volume up" onClick={()=>adjustVolume(0.1)}/>
     <button type="button" className="bcv-hw-vol bcv-hw-vol-down" aria-label="Volume down" onClick={()=>adjustVolume(-0.1)}/>
     <span className="bcv-ipad-camera" aria-hidden="true"/>

     <div ref={screenRef} className={`bcv-ipad-screen${unlocked?' is-unlocked':' is-off'}`}>
      {!unlocked?(
       <button type="button" className="bcv-off-glass" onClick={unlockIpad} aria-label="Click to wake iPad">
        <span className="bcv-off-reflection" aria-hidden="true"/>
        <span className="bcv-off-wake-label">Click to wake iPad</span>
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
         <div key={volPulse} className={`bcv-volume-hud${volume===0?' is-muted':volume===1?' is-max':''}`} role="status" aria-live="polite" aria-label={`Volume ${Math.round(volume*100)}%`}>
          <div className="bcv-volume-track">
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
          book={beyondBooks[collection]}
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
           <aside className="bcv-os-widget" aria-label="Beyond the CV summary">
            <div className="bcv-widget-kicker"><span>BASIT’S IPAD</span><span>5 APPS</span></div>
            <h2 id="beyond-cv-title" className="sr-only">Beyond the CV</h2>
            <h3>Beyond <em>the CV</em></h3>
            <p>Tap any Apple app to explore trails, music previews, cinema, Arcade games, and socials.</p>
            <div className="bcv-widget-pills"><span>Kashmir</span><span>57 items</span><span>iPadOS</span></div>
           </aside>

           <div className="bcv-app-grid" role="group" aria-label="Beyond the CV apps">
            {beyondBooks.map((book,index)=>{
             const meta=appMeta[index];
             return <button key={book.id} ref={node=>{appRefs.current[index]=node}} style={{'--app-order':index}} type="button" className="bcv-app-btn" aria-label={`Open ${meta.short} (${book.title})`} onClick={e=>openCollection(index,e.currentTarget)}>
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
            {beyondBooks.map((book,index)=>{
             const meta=appMeta[index];
             return <button key={book.id} type="button" className={`bcv-dock-app bcv-app-icon-${meta.cls}`} aria-label={`Launch ${meta.short}`} title={book.title} onClick={e=>openCollection(index,e.currentTarget)}>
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
 </section>;
});
