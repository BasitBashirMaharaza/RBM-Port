import {useEffect,useMemo,useRef,useState} from 'react';

const coverFor=entry=>entry?.cover||`/beyond-cv/social/mood-${entry?.id}.svg`;

function AppChrome({title,accent,onHome,rightSlot,sidebar,closingStyle,fullscreen,children}){
 return (
  <div className={`bcv-ios-app${closingStyle?' is-closing':''}${fullscreen?' has-fullscreen':''}`} style={{'--ios-accent':accent,...(closingStyle||{})}}>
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
    <div className="bcv-ios-scroll">{children}</div>
   </div>
   {fullscreen}
  </div>
 );
}

function PhotosApp({book,selectedIndex,onSelectIndex,onHome,closingStyle}){
 const [tab,setTab]=useState('all');
 const [detailIndex,setDetailIndex]=useState(null);
 const [fullscreenOpen,setFullscreenOpen]=useState(false);
 const [showInfo,setShowInfo]=useState(false);
 const items=useMemo(()=>book.entries.map((entry,idx)=>({...entry,_idx:idx})).filter(item=>{
  if(tab==='all')return true;
  if(tab==='lakes')return /lake|camp/i.test(item.tag||'');
  if(tab==='camera')return /camera|moment|film/i.test(item.tag||'');
  return true;
 }),[book.entries,tab]);

 const activePos=detailIndex!==null?items.findIndex(item=>item._idx===detailIndex):-1;
 const active=activePos>=0?items[activePos]:null;

 const stepPhoto=dir=>{
  if(!items.length||activePos<0)return;
  const next=items[(activePos+dir+items.length)%items.length];
  onSelectIndex(next._idx);
  setDetailIndex(next._idx);
 };

 const fullscreenViewer=active&&fullscreenOpen?(
  <div className="bcv-photos-fullscreen" role="dialog" aria-label={active.title}>
   <div className="bcv-photos-fs-media">
    {active.video?(
     <video key={active.video} src={active.video} poster={coverFor(active)} controls autoPlay playsInline preload="metadata"/>
    ):(
     <img src={coverFor(active)} alt={active.alt||active.title} onClick={()=>setFullscreenOpen(false)}/>
    )}
   </div>

   <div className="bcv-photos-fs-hud">
    <button type="button" className="bcv-fs-pill" onClick={()=>{setFullscreenOpen(false);setShowInfo(false);}}>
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
   accent="#3b82f6"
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
    <div className="bcv-photos-detail">
     <button type="button" className="bcv-ios-pill-btn" onClick={()=>{setDetailIndex(null);setFullscreenOpen(false);}}>← All Photos</button>
     <div className="bcv-photos-detail-grid">
      <div className="bcv-photos-media">
       <button type="button" className="bcv-photos-media-trigger" onClick={()=>{setFullscreenOpen(true);setShowInfo(false);}} aria-label={`View ${active.title} full screen`}>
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
    <div className="bcv-photos-grid">
     {items.map(item=>(
      <button
       key={item.id||item.title}
       type="button"
       className={`bcv-photo-tile${item._idx===selectedIndex?' is-selected':''}`}
       onClick={()=>{onSelectIndex(item._idx);setDetailIndex(item._idx);setFullscreenOpen(false);setShowInfo(false);}}
      >
       <img src={coverFor(item)} alt={item.alt||item.title} loading="lazy" decoding="async"/>
       {item.video&&<span className="bcv-photo-badge">▶ Film</span>}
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

function MusicApp({book,selectedIndex,onSelectIndex,onHome,closingStyle,volume=0.7}){
 const [playing,setPlaying]=useState(false);
 const [progress,setProgress]=useState(0);
 const audioRef=useRef(null);
 const tracks=book.entries;
 const current=tracks[selectedIndex]||tracks[0];

 useEffect(()=>{
  if(audioRef.current)audioRef.current.volume=volume;
 },[volume]);

 useEffect(()=>{
  const audio=audioRef.current;
  if(!audio)return;
  if(playing){
   audio.play().catch(()=>setPlaying(false));
  }else{
   audio.pause();
  }
 },[playing,selectedIndex]);

 useEffect(()=>()=>{
  audioRef.current?.pause();
 },[]);

 const selectTrack=idx=>{
  if(idx===selectedIndex){
   setPlaying(p=>!p);
  }else{
   onSelectIndex(idx);
   setProgress(0);
   setPlaying(true);
  }
 };

 const stepTrack=dir=>{
  const next=(selectedIndex+dir+tracks.length)%tracks.length;
  onSelectIndex(next);
  setProgress(0);
  setPlaying(true);
 };

 return (
  <AppChrome
   title="Music"
   accent="#fa243c"
   onHome={onHome}
   closingStyle={closingStyle}
   rightSlot={<span className="bcv-ios-count">{tracks.length} songs</span>}
   sidebar={
    <>
     <div className="bcv-ios-side-brand"><span className="bcv-music-dot"/>Music</div>
     <div className="bcv-ios-side-group">
      <span className="bcv-ios-side-label">Apple Music</span>
      <button type="button" className="is-active">On Repeat</button>
      <button type="button" onClick={()=>stepTrack(1)}>Shuffle Next</button>
     </div>
    </>
   }
  >
   <audio
    ref={audioRef}
    src={current.preview}
    preload="metadata"
    onTimeUpdate={e=>{
     const el=e.currentTarget;
     if(el.duration)setProgress((el.currentTime/el.duration)*100);
    }}
    onEnded={()=>stepTrack(1)}
   />

   <div className="bcv-music-hero">
    <img src={current.artwork?.['640']||coverFor(current)} alt={current.title}/>
    <div className="bcv-music-hero-meta">
     <span className="bcv-ios-tag">PERSONAL PLAYLIST · ON REPEAT</span>
     <h4>{current.title}</h4>
     <p>{current.artist}</p>
     <div className="bcv-music-actions">
      <button type="button" className="bcv-music-play-btn" onClick={()=>setPlaying(p=>!p)}>
       {playing?'⏸ Pause Preview':'▶ Play Preview'}
      </button>
      {current.url&&<a className="bcv-ios-ext-link" href={current.url} target="_blank" rel="noreferrer">Spotify ↗</a>}
      {current.youtubeMusic&&<a className="bcv-ios-ext-link" href={current.youtubeMusic} target="_blank" rel="noreferrer">YT Music ↗</a>}
     </div>
    </div>
   </div>

   <div className="bcv-music-list" role="list">
    {tracks.map((track,idx)=>{
     const active=idx===selectedIndex;
     return (
      <button key={track.title} type="button" className={`bcv-music-row${active?' is-active':''}`} onClick={()=>selectTrack(idx)}>
       <span className="bcv-music-num">{active&&playing?'ılı':String(idx+1).padStart(2,'0')}</span>
       <img src={coverFor(track)} alt="" loading="lazy" decoding="async"/>
       <span className="bcv-music-row-text">
        <strong>{track.title}</strong>
        <small>{track.artist}</small>
       </span>
       <span className="bcv-music-row-action">{active&&playing?'Playing':'Preview'}</span>
      </button>
     );
    })}
   </div>

   <div className="bcv-music-nowplaying">
    <img src={coverFor(current)} alt=""/>
    <div className="bcv-music-np-text">
     <strong>{current.title}</strong>
     <small>{current.artist}</small>
     <div className="bcv-music-progress"><span style={{width:`${progress}%`}}/></div>
    </div>
    <div className="bcv-music-np-btns">
     <button type="button" onClick={()=>stepTrack(-1)} aria-label="Previous song">⏮</button>
     <button type="button" onClick={()=>setPlaying(p=>!p)} aria-label={playing?'Pause':'Play'}>{playing?'⏸':'▶'}</button>
     <button type="button" onClick={()=>stepTrack(1)} aria-label="Next song">⏭</button>
    </div>
   </div>
  </AppChrome>
 );
}

function TvApp({book,selectedIndex,onSelectIndex,onHome,closingStyle}){
 const [filter,setFilter]=useState('all');
 const items=useMemo(()=>book.entries.map((entry,idx)=>({...entry,_idx:idx})).filter(item=>{
  if(filter==='all')return true;
  return (item.kind||'Film').toLowerCase()===filter;
 }),[book.entries,filter]);
 const active=book.entries[selectedIndex]||book.entries[0];

 return (
  <AppChrome
   title="TV"
   accent="#e5e7eb"
   onHome={onHome}
   closingStyle={closingStyle}
   rightSlot={
    <div className="bcv-ios-seg" role="tablist" aria-label="Cinema filter">
     {['all','film','series'].map(k=>(
      <button key={k} type="button" className={filter===k?'is-active':''} onClick={()=>setFilter(k)}>
       {k==='all'?'All':k==='film'?'Films':'Series'}
      </button>
     ))}
    </div>
   }
  >
   <div className="bcv-tv-spotlight">
    <img src={coverFor(active)} alt={active.artAlt||active.title}/>
    <div className="bcv-tv-spotlight-info">
     <span className="bcv-ios-tag">{active.kind||'Film'} · {active.year} · {active.genre}</span>
     <h4>{active.title}</h4>
     {active.credit&&<p className="bcv-ios-sub">{active.credit}</p>}
     <p className="bcv-ios-desc">{active.description}</p>
     {active.url&&<a className="bcv-tv-watch-btn" href={active.url} target="_blank" rel="noreferrer">Open Official Page ↗</a>}
    </div>
   </div>

   <div className="bcv-tv-shelf">
    {items.map(item=>(
     <button key={item.id||item.title} type="button" className={`bcv-tv-poster${item._idx===selectedIndex?' is-active':''}`} onClick={()=>onSelectIndex(item._idx)}>
      <img src={coverFor(item)} alt={item.artAlt||item.title} loading="lazy" decoding="async"/>
      <span>{item.title}</span>
      <small>{item.year}</small>
     </button>
    ))}
   </div>
  </AppChrome>
 );
}

function ArcadeApp({book,selectedIndex,onSelectIndex,onHome,closingStyle}){
 const [tab,setTab]=useState('all');
 const [detailIndex,setDetailIndex]=useState(null);
 const games=useMemo(()=>book.entries.map((entry,idx)=>({...entry,_idx:idx})).filter(item=>{
  if(tab==='all')return true;
  if(tab==='farcry')return /far cry/i.test(item.collection||item.title||'');
  return !/far cry/i.test(item.collection||item.title||'');
 }),[book.entries,tab]);
 const allGames=useMemo(()=>book.entries.map((entry,idx)=>({...entry,_idx:idx})),[book.entries]);
 const rowA=useMemo(()=>allGames.filter((_,i)=>i%2===0),[allGames]);
 const rowB=useMemo(()=>allGames.filter((_,i)=>i%2===1),[allGames]);
 const active=book.entries[selectedIndex]||book.entries[0];
 const detailGame=detailIndex!==null?book.entries[detailIndex]:null;

 const openGame=idx=>{
  onSelectIndex(idx);
  setDetailIndex(idx);
 };

 return (
  <AppChrome
   title="Arcade"
   accent="#ff453a"
   onHome={onHome}
   closingStyle={closingStyle}
   rightSlot={<span className="bcv-arcade-pill-brand"> Arcade</span>}
   sidebar={
    <>
     <div className="bcv-ios-side-brand"><span className="bcv-arcade-dot"/>Arcade</div>
     <div className="bcv-ios-side-group">
      <span className="bcv-ios-side-label">Apple Arcade</span>
      <button type="button" className={tab==='all'&&detailIndex===null?'is-active':''} onClick={()=>{setTab('all');setDetailIndex(null);}}>Discover</button>
      <button type="button" className={tab==='farcry'&&detailIndex===null?'is-active':''} onClick={()=>{setTab('farcry');setDetailIndex(null);}}>Far Cry</button>
      <button type="button" className={tab==='other'&&detailIndex===null?'is-active':''} onClick={()=>{setTab('other');setDetailIndex(null);}}>Originals</button>
     </div>
    </>
   }
  >
   {detailGame?(
    <div className="bcv-arcade-detail">
     <button type="button" className="bcv-ios-pill-btn" onClick={()=>setDetailIndex(null)}>← Arcade</button>
     <div className="bcv-arcade-detail-banner">
      <img src={coverFor(detailGame)} alt={detailGame.title}/>
     </div>
     <div className="bcv-arcade-detail-head">
      <img className="bcv-arcade-detail-icon" src={coverFor(detailGame)} alt=""/>
      <div className="bcv-arcade-detail-title">
       <span className="bcv-arcade-kicker"> ARCADE · {detailGame.collection||detailGame.genre}</span>
       <h4>{detailGame.title}</h4>
       <p>{detailGame.publisher}</p>
      </div>
      {detailGame.url&&<a className="bcv-arcade-get-btn" href={detailGame.url} target="_blank" rel="noreferrer">GET · Steam ↗</a>}
     </div>
     <div className="bcv-arcade-specs">
      <div><span>GENRE</span><strong>{detailGame.genre}</strong></div>
      <div><span>PUBLISHER</span><strong>{detailGame.publisher}</strong></div>
      <div><span>COLLECTION</span><strong>{detailGame.collection||'Original'}</strong></div>
     </div>
     <p className="bcv-ios-desc">{detailGame.description}</p>
    </div>
   ):(
    <>
     <div className="bcv-arcade-marquee" aria-label="Moving Apple Arcade game tiles">
      <div className="bcv-arcade-marquee-head">
       <span className="bcv-arcade-kicker"> ARCADE · FEATURED COLLECTION</span>
       <h4>Tap any moving tile to open</h4>
      </div>
      {[rowA,rowB].map((row,rIdx)=>(
       <div key={rIdx} className={`bcv-arcade-marquee-row${rIdx===1?' is-reverse':''}`}>
        <div className="bcv-arcade-marquee-track">
         {[...row,...row].map((game,i)=>(
          <button key={`${game.id||game.title}-${i}`} type="button" className={`bcv-arcade-tile${game._idx===selectedIndex?' is-active':''}`} onClick={()=>openGame(game._idx)}>
           <img src={coverFor(game)} alt={game.title} loading="lazy" decoding="async"/>
           <span className="bcv-arcade-tile-cap">
            <strong>{game.title}</strong>
            <small>{game.publisher}</small>
           </span>
          </button>
         ))}
        </div>
       </div>
      ))}
     </div>

     <div className="bcv-arcade-hero" style={{'--arcade-bg':`url(${coverFor(active)})`}}>
      <img src={coverFor(active)} alt={active.title}/>
      <div className="bcv-arcade-hero-info">
       <span className="bcv-arcade-kicker"> ARCADE · SPOTLIGHT</span>
       <h4>{active.title}</h4>
       <p className="bcv-ios-sub">{active.publisher} · {active.genre}</p>
       <p className="bcv-ios-desc">{active.description}</p>
       <div className="bcv-arcade-hero-actions">
        <button type="button" className="bcv-arcade-get-btn" onClick={()=>openGame(selectedIndex)}>Open Game</button>
       </div>
      </div>
     </div>

     <div className="bcv-arcade-section-head">
      <h5>Arcade Library</h5>
      <span>{games.length} titles</span>
     </div>

     <div className="bcv-arcade-grid">
      {games.map(game=>(
       <button key={game.id||game.title} type="button" className={`bcv-arcade-card${game._idx===selectedIndex?' is-active':''}`} onClick={()=>openGame(game._idx)}>
        <img src={coverFor(game)} alt={game.title} loading="lazy" decoding="async"/>
        <div className="bcv-arcade-card-text">
         <strong>{game.title}</strong>
         <small>{game.publisher} · {game.genre}</small>
        </div>
        <span className="bcv-arcade-open-chip">OPEN</span>
       </button>
      ))}
     </div>
    </>
   )}
  </AppChrome>
 );
}

function ContactsApp({book,onHome,closingStyle}){
 const profiles=book.entries;
 const [selected,setSelected]=useState(0);
 const [copied,setCopied]=useState(false);
 const active=profiles[selected]||profiles[0];

 const copyHandle=()=>{
  navigator.clipboard?.writeText(active.handle).catch(()=>{});
  setCopied(true);
  setTimeout(()=>setCopied(false),1600);
 };

 return (
  <AppChrome
   title="Contacts"
   accent="#a78bfa"
   onHome={onHome}
   closingStyle={closingStyle}
   sidebar={
    <>
     <div className="bcv-ios-side-brand">Socials</div>
     <div className="bcv-ios-side-group">
      <span className="bcv-ios-side-label">Profiles</span>
      {profiles.map((p,i)=>(
       <button key={p.id} type="button" className={selected===i?'is-active':''} onClick={()=>{setSelected(i);setCopied(false);}}>
        {p.title}
       </button>
      ))}
     </div>
    </>
   }
  >
   <div className="bcv-contact-card">
    <div className="bcv-contact-avatar" style={{'--c-accent':active.accent||'#a78bfa'}}>{active.title.slice(0,2).toUpperCase()}</div>
    <span className="bcv-ios-tag">{active.label}</span>
    <h4>{active.title}</h4>
    <p className="bcv-contact-handle">{active.handle}</p>
    <p className="bcv-ios-desc">{active.description}</p>
    <div className="bcv-contact-actions">
     {active.url&&<a className="bcv-contact-primary" href={active.url} target="_blank" rel="noreferrer">Open {active.title} ↗</a>}
     <button type="button" className="bcv-ios-pill-btn" onClick={copyHandle}>{copied?'Copied ✓':'Copy Handle'}</button>
    </div>
   </div>
  </AppChrome>
 );
}

export default function BeyondIpadAppView({
 index,
 book,
 trailIndex,setTrailIndex,
 musicIndex,setMusicIndex,
 movieIndex,setMovieIndex,
 gameIndex,setGameIndex,
 volume=0.7,
 closingStyle,
 onHome,
}){
 if(index===0)return <PhotosApp book={book} selectedIndex={trailIndex} onSelectIndex={setTrailIndex} onHome={onHome} closingStyle={closingStyle}/>;
 if(index===1)return <MusicApp book={book} selectedIndex={musicIndex} onSelectIndex={setMusicIndex} onHome={onHome} closingStyle={closingStyle} volume={volume}/>;
 if(index===2)return <TvApp book={book} selectedIndex={movieIndex} onSelectIndex={setMovieIndex} onHome={onHome} closingStyle={closingStyle}/>;
 if(index===3)return <ArcadeApp book={book} selectedIndex={gameIndex} onSelectIndex={setGameIndex} onHome={onHome} closingStyle={closingStyle}/>;
 return <ContactsApp book={book} onHome={onHome} closingStyle={closingStyle}/>;
}
