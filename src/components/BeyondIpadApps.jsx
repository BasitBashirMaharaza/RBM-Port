import {useMemo,useState} from 'react';
import NativeIpadApps from './NativeIpadApps.jsx';
import {thumbnailCover,warmEntry} from './beyondMediaCache.js';

const coverFor=entry=>entry?.cover||`/beyond-cv/social/mood-${entry?.id}.svg`;

function AppChrome({title,accent,onHome,rightSlot,sidebar,closingStyle,fullscreen,children,theme='',footer}){
 return (
  <div className={`bcv-ios-app ${theme}${closingStyle?' is-closing':''}${fullscreen?' has-fullscreen':''}`} style={{'--ios-accent':accent,...(closingStyle||{})}}>
   {sidebar&&<aside className="bcv-ios-sidebar" aria-label={`${title} sidebar`}>{sidebar}</aside>}
   <div className="bcv-ios-main">
    <header className="bcv-ios-topbar">
     <button type="button" className="bcv-ios-back" onClick={onHome} aria-label="Return to iPad Home Screen">
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12.5 15 7.5 10l5-5"/></svg>
      <span>Home</span>
     </button>
     <h3 className="bcv-ios-app-title">{title}</h3>
     <div className="bcv-ios-topbar-right">{rightSlot}</div>
    </header>
    <div className="bcv-ios-scroll">{children}</div>{footer}
   </div>
   {fullscreen}
  </div>
 );
}

function PhotosApp({book,selectedIndex,onSelectIndex,onHome,closingStyle}){
 const [tab,setTab]=useState('all');
 const [detailIndex,setDetailIndex]=useState(null);
 const [detailClosing,setDetailClosing]=useState(false);
 const [fullscreenOpen,setFullscreenOpen]=useState(false);
 const [fullscreenClosing,setFullscreenClosing]=useState(false);
 const [showInfo,setShowInfo]=useState(false);
 const items=useMemo(()=>book.entries.map((entry,idx)=>({...entry,_idx:idx})).filter(item=>{
  if(tab==='all')return true;
  if(tab==='lakes')return /lake|camp/i.test(item.tag||'');
  if(tab==='camera')return /camera|moment|film/i.test(item.tag||'');
  return true;
 }),[book.entries,tab]);

 const activePos=detailIndex!==null?items.findIndex(item=>item._idx===detailIndex):-1;
 const active=activePos>=0?items[activePos]:null;

 const closeDetail=()=>{
  if(detailClosing)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setDetailIndex(null);setFullscreenOpen(false);return;}
  setDetailClosing(true);
  setTimeout(()=>{setDetailIndex(null);setDetailClosing(false);setFullscreenOpen(false);setFullscreenClosing(false);},190);
 };

 const closeFullscreen=()=>{
  if(fullscreenClosing)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setFullscreenOpen(false);setShowInfo(false);return;}
  setFullscreenClosing(true);
  setTimeout(()=>{setFullscreenOpen(false);setFullscreenClosing(false);setShowInfo(false);},200);
 };

 const stepPhoto=dir=>{
  if(!items.length||activePos<0)return;
  const next=items[(activePos+dir+items.length)%items.length];
  onSelectIndex(next._idx);
  setDetailIndex(next._idx);
 };

 const fullscreenViewer=active&&fullscreenOpen?(
  <div className={`bcv-photos-fullscreen${fullscreenClosing?' is-closing':''}`} role="dialog" aria-label={active.title}>
   <div className="bcv-photos-fs-media" key={active.id||active.title}>
    {active.video?(
     <video key={active.video} src={active.video} poster={coverFor(active)} controls autoPlay playsInline preload="metadata"/>
    ):(
     <img src={coverFor(active)} alt={active.alt||active.title} onClick={closeFullscreen}/>
    )}
   </div>

   <div className="bcv-photos-fs-hud">
    <button type="button" className="bcv-fs-pill" onClick={closeFullscreen}>
     ← Back
    </button>
    <div className="bcv-fs-title">
     <strong>{active.title}</strong>
     {active.region&&<span>{active.region}{active.altitude?` · ${active.altitude}`:''}</span>}
    </div>
    <div className="bcv-fs-actions">
     <button type="button" className="bcv-fs-icon-btn" onClick={()=>stepPhoto(-1)} aria-label="Previous photo">‹</button>
     <button type="button" className="bcv-fs-icon-btn" onClick={()=>stepPhoto(1)} aria-label="Next photo">›</button>
     <button type="button" className={`bcv-fs-pill${showInfo?' is-active':''}`} onClick={()=>setShowInfo(s=>!s)} aria-pressed={showInfo}>
      ⓘ Info
     </button>
    </div>
   </div>

   {showInfo&&(
    <div className="bcv-photos-fs-info">
     <span className="bcv-ios-tag">{active.tag||'TRAIL'}</span>
     <p className="bcv-ios-desc">{active.detail||active.description||active.teaser}</p>
     {Array.isArray(active.route)&&active.route.length>0&&(
      <div className="bcv-ios-route">
       {active.route.map((stop,i)=><span key={stop}>{i>0?'→ ':''}{stop}</span>)}
      </div>
     )}
     {active.source&&<a className="bcv-ios-ext-link" href={active.source} target="_blank" rel="noreferrer">{active.sourceName||'Route guide'} ↗</a>}
    </div>
   )}
  </div>
 ):null;

 return (
  <AppChrome
   title="Photos"
   accent="var(--bcv-ios-blue)"
   onHome={onHome}
   closingStyle={closingStyle}
   fullscreen={fullscreenViewer}
   rightSlot={<span className="bcv-ios-count">{items.length} items</span>}
   sidebar={
    <>
     <div className="bcv-ios-side-brand">Photos</div>
     <div className="bcv-ios-side-group">
      <span className="bcv-ios-side-label">Apple Photos</span>
      <button type="button" className={tab==='all'?'is-active':''} onClick={()=>{setTab('all');setDetailIndex(null);setFullscreenOpen(false);}}>Library</button>
      <button type="button" className={tab==='lakes'?'is-active':''} onClick={()=>{setTab('lakes');setDetailIndex(null);setFullscreenOpen(false);}}>Alpine Lakes</button>
      <button type="button" className={tab==='camera'?'is-active':''} onClick={()=>{setTab('camera');setDetailIndex(null);setFullscreenOpen(false);}}>Trail Camera</button>
     </div>
    </>
   }
  >
   {active?(
    <div className={`bcv-photos-detail${detailClosing?' is-closing':''}`} key={`detail-${active.id||active._idx}`}>
     <button type="button" className="bcv-ios-pill-btn" onClick={closeDetail}>← All Photos</button>
     <div className="bcv-photos-detail-grid">
      <div className="bcv-photos-media" style={{backgroundImage:`url(${thumbnailCover(active)})`,backgroundSize:'contain',backgroundRepeat:'no-repeat',backgroundPosition:'center'}}>
       <button type="button" className="bcv-photos-media-trigger" onClick={()=>{setFullscreenClosing(false);setFullscreenOpen(true);setShowInfo(false);}} aria-label={`View ${active.title} full screen`}>
        {active.video?(
         <video src={active.video} poster={coverFor(active)} muted playsInline preload="metadata"/>
        ):(
         <img src={coverFor(active)} alt={active.alt||active.title}/>
        )}
       </button>
      </div>
      <div className="bcv-photos-meta">
       <span className="bcv-ios-tag">{active.tag||'TRAIL'}</span>
       <h4>{active.title}</h4>
       {active.region&&<p className="bcv-ios-sub">{active.region}{active.altitude?` · ${active.altitude}`:''}</p>}
       <p className="bcv-ios-desc">{active.detail||active.description||active.teaser}</p>
       {Array.isArray(active.route)&&active.route.length>0&&(
        <div className="bcv-ios-route">
         {active.route.map((stop,i)=><span key={stop}>{i>0?'→ ':''}{stop}</span>)}
        </div>
       )}
       {active.source&&<a className="bcv-ios-ext-link" href={active.source} target="_blank" rel="noreferrer">{active.sourceName||'Route guide'} ↗</a>}
      </div>
     </div>
    </div>
   ):(
    <div className="bcv-photos-grid" key={`grid-${tab}`}>
     {items.map((item,i)=>(
      <button
       key={item.id||item.title}
       type="button"
       style={{'--item-i':Math.min(i,11)}}
       className={`bcv-photo-tile${item._idx===selectedIndex?' is-selected':''}`}
       onClick={()=>{warmEntry(item);onSelectIndex(item._idx);setDetailClosing(false);setDetailIndex(item._idx);setFullscreenOpen(false);setShowInfo(false);}}
      >
       <img src={thumbnailCover(item)} alt={item.alt||item.title} loading={item._idx<6?'eager':'lazy'} decoding="async" width="256" height="200"/>
       {item.video&&(
        <span className="bcv-photo-badge">
         <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="1.5" y="3" width="13" height="10" rx="2.4" stroke="currentColor" strokeWidth="1.35"/>
          <path d="M6.6 5.65v4.7L10.7 8 6.6 5.65Z" fill="currentColor"/>
         </svg>
         <span>Film</span>
        </span>
       )}
       <span className="bcv-photo-cap">
        <strong>{item.title}</strong>
        <small>{item.region||item.tag}</small>
       </span>
      </button>
     ))}
    </div>
   )}
  </AppChrome>
 );
}

export default function BeyondIpadAppView(props){
 if(props.index===0)return <PhotosApp book={props.book} selectedIndex={props.trailIndex} onSelectIndex={props.setTrailIndex} onHome={props.onHome} closingStyle={props.closingStyle}/>;
 return <NativeIpadApps Shell={AppChrome} {...props}/>;
}
