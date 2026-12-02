import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import ScrollWheel from './ScrollWheel.jsx';
import {preparedMedia} from './beyondMediaCache.js';
import CollectionImageViewer from './CollectionImageViewer.jsx';
import {lockDialogScroll} from './dialogScrollLock.js';

export default function MoodCardPreview({book,entry,src,anchor,trigger,onClosed}){
 const mobile=matchMedia('(max-width:700px)').matches,audioHost=useRef(null),videoHost=useRef(null);
 const root=useRef(null),audio=useRef(null),video=useRef(null),closeRef=useRef(()=>{}),wheel=useRef({delta:0,last:0,timer:0}),id=useId(),[playing,setPlaying]=useState(false),[error,setError]=useState(''),[page,setPage]=useState(0),[imageView,setImageView]=useState(null);
 useLayoutEffect(()=>{
  const node=root.current,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches||trigger?.matches(':focus-visible');
  let disposed=false,closing=false,motion=null;const fades=[];
  const width=Math.min(760,innerWidth-24);let height=Math.min(540,(window.visualViewport?.height||innerHeight)-24);
  const left=(innerWidth-width)/2;let top=(innerHeight-height)/2;
  Object.assign(node.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  node.showModal();const releaseScroll=lockDialogScroll();
  const fitCompactPreview=()=>{
   if(entry.video)return;
   node.style.height='auto';
   height=Math.min(node.offsetHeight,(window.visualViewport?.height||innerHeight)-24);top=(innerHeight-height)/2;
   Object.assign(node.style,{height:height+'px',top:top+'px'});
  };
  fitCompactPreview();
  const origin=rect=>`translate(${rect.left+rect.width/2-left-width/2}px,${rect.top+rect.height/2-top-height/2}px) scale(${rect.width/width},${rect.height/height})`;
  const image=node.querySelector('.mood-preview-flight-art');
  if(!reduce){
   motion=node.animate([{transform:origin(anchor)},{transform:'none'}],{duration:360,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});
   fades.push(image.animate([{opacity:1},{opacity:0}],{duration:180,delay:80,fill:'both'}));
   for(const child of node.children)if(child!==image&&child.tagName!=='AUDIO')fades.push(child.animate([{opacity:0},{opacity:1}],{duration:200,delay:100,fill:'both'}));
  }
  const close=(immediate=false)=>{
   if(closing||disposed)return;closing=true;node.dataset.closing='true';audio.current?.pause();video.current?.pause();
   if(immediate||reduce){onClosed();return;}
   const current=getComputedStyle(node).transform;const imageOpacity=getComputedStyle(image).opacity;const childOpacity=new Map([...node.children].map(c=>[c,getComputedStyle(c).opacity]));motion?.cancel();fades.forEach(a=>a.cancel());
   const destination=trigger?.isConnected?trigger.getBoundingClientRect():anchor;
   image.style.opacity=imageOpacity;fades.push(image.animate([{opacity:imageOpacity},{opacity:1}],{duration:100,fill:'both'}));
   for(const child of node.children)if(child!==image&&child.tagName!=='AUDIO')fades.push(child.animate([{opacity:childOpacity.get(child)},{opacity:0}],{duration:100,fill:'both'}));
   motion=node.animate([{transform:current,opacity:1},{transform:origin(destination),opacity:1}],{duration:280,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});
   motion.finished.then(()=>{if(!disposed)onClosed()}).catch(()=>{});
  };
  closeRef.current=close;
  const outside=event=>{const r=node.getBoundingClientRect();if(event.target===node&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))close()};
  const cancel=event=>{event.preventDefault();close(true)};
  // Native video fullscreen and its exit both resize the viewport. Keep the
  // preview mounted so the browser never loses the playing media element.
  const resize=()=>{
   if(document.fullscreenElement||video.current?.webkitDisplayingFullscreen)return;
   const nextWidth=Math.min(760,innerWidth-24),nextHeight=Math.min(540,(window.visualViewport?.height||innerHeight)-24);
   Object.assign(node.style,{left:(innerWidth-nextWidth)/2+'px',top:(innerHeight-nextHeight)/2+'px',width:nextWidth+'px',height:nextHeight+'px'});
   fitCompactPreview();
  };
  node.addEventListener('pointerdown',outside);node.addEventListener('cancel',cancel);window.addEventListener('resize',resize);
  node.querySelector('button')?.focus({preventScroll:true});
  return()=>{disposed=true;clearTimeout(wheel.current.timer);motion?.cancel();fades.forEach(a=>a.cancel());node.removeEventListener('pointerdown',outside);node.removeEventListener('cancel',cancel);window.removeEventListener('resize',resize);audio.current?.pause();video.current?.pause();node.close();releaseScroll();trigger?.focus({preventScroll:true})};
 },[]);
 useEffect(()=>{
  if(!mobile)return;
  const sound=entry.preview?preparedMedia(entry.preview,'audio'):null,movie=entry.video?preparedMedia(entry.video,'video'):null;
  const onPlay=()=>setPlaying(true),onPause=()=>setPlaying(false),onError=()=>{setPlaying(false);setError('Preview unavailable. Try the streaming links.')};
  if(sound&&audioHost.current){audio.current=sound;audioHost.current.appendChild(sound);sound.addEventListener('play',onPlay);sound.addEventListener('pause',onPause);sound.addEventListener('ended',onPause);sound.addEventListener('error',onError)}
  if(movie&&videoHost.current){video.current=movie;movie.controls=true;movie.poster=src;movie.setAttribute('aria-label',entry.title);videoHost.current.appendChild(movie)}
  return()=>{if(sound){sound.pause();sound.currentTime=0;sound.removeEventListener('play',onPlay);sound.removeEventListener('pause',onPause);sound.removeEventListener('ended',onPause);sound.removeEventListener('error',onError);sound.remove();audio.current=null}if(movie){movie.pause();movie.currentTime=0;movie.remove();video.current=null}};
 },[mobile,entry.preview,entry.video,entry.title,src]);
 useEffect(()=>{const hide=()=>{if(document.hidden)audio.current?.pause()};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[]);
 const play=async()=>{const node=audio.current;if(!node)return;setError('');if(!node.paused){node.pause();return}try{if(node.error)node.load();await node.play()}catch(cause){if(cause.name!=='AbortError')setError('Preview unavailable. Try the streaming links.')}};
 const facts=[['Artist',entry.artist],['Profile',entry.handle],['Released',entry.year],['Format',entry.kind],['Genre',entry.genre],['Creator',entry.credit],['Publisher',entry.publisher],['Location',entry.region],['Elevation',entry.altitude],['Terrain',entry.terrain]].filter(([,value])=>value);
 const labels={trails:'A NOTE FROM THE TRAIL',music:'ON THE RECORD',cinema:'THE STORY',games:'INSIDE THE WORLD',social:'BEHIND THE PROFILE'};
 const musicDetail=entry.artist?`${entry.title} — ${entry.artist}. A pick from my personal soundtrack, ready for a quick listen here or the full track on Spotify and YouTube Music.`:null;
 const paragraphs=[entry.teaser||entry.description||entry.caption||musicDetail||book.note,entry.teaser?entry.description:null,entry.detail].filter(Boolean);
 const chunk=matchMedia('(max-height:650px)').matches?90:200;
 const pages=paragraphs.flatMap(text=>text.match(new RegExp('.{1,'+chunk+'}(?:\\s|$)','g'))||[text]);
 if(entry.route)pages.push(entry.route.join(' →︎ '));
 const turnWithWheel=(event)=>{
  if(pages.length<2)return;
  const state=wheel.current,now=performance.now();
  state.delta+=event.deltaY;
  if(Math.abs(state.delta)<45)return;
  const turn=()=>{const direction=Math.sign(state.delta);state.delta=0;state.last=performance.now();state.timer=0;setPage(value=>Math.max(0,Math.min(pages.length-1,value+direction)))};
  if(now-state.last>=280){clearTimeout(state.timer);turn()}
  else if(!state.timer)state.timer=window.setTimeout(turn,280-(now-state.last));
 };
 return <>{createPortal(<dialog ref={root} className={'mood-card-preview mood-stage-preview mood-preview-'+book.id+(playing?' is-playing':'')+(entry.video?' has-trail-video':'')} role='dialog' aria-modal='true' aria-labelledby={id} style={{'--preview-color':entry.accent||book.color}} onWheel={turnWithWheel}>
  <img className='mood-preview-flight-art' src={src} alt='' aria-hidden='true'/>
  <header><button type='button' aria-label='Close card preview' onClick={()=>closeRef.current()}>×</button></header>
  <div className='mood-card-preview-summary'>{entry.video?<div className='mood-trail-video' ref={videoHost}><h3 id={id}>{entry.title}</h3>{!mobile&&<video ref={video} src={entry.video} poster={src} controls playsInline preload='metadata' aria-label={entry.title}/>}</div>:<><div className='mood-card-preview-art'>{book.id==='music'&&<><svg className='mobile-vinyl-arm' viewBox='0 0 100 100' fill='none' aria-hidden='true'><circle cx='84' cy='17' r='6'/><path d='M84 17v31L69 69'/><path d='m66 66 8 6-5 7-8-6Z'/></svg><span className='mobile-vinyl-speed' aria-hidden='true'>33⅓</span><span className='mobile-vinyl-led' aria-hidden='true'/></>}<img src={src} alt={entry.alt||entry.artAlt||entry.title}/><button type='button' className='mood-art-fullscreen' aria-label={'View '+entry.title+' image full screen'} onClick={event=>setImageView({origin:event.currentTarget.getBoundingClientRect().toJSON(),trigger:event.currentTarget,direct:event.detail===0})}></button>{entry.preview&&<button type='button' aria-label={(playing?'Pause ':'Preview ')+entry.title} onClick={play}>{playing?'Ⅱ':'▷'}</button>}</div><div><span>{entry.tag||entry.label||entry.collection||'A PERSONAL PICK'}</span><h3 id={id}>{entry.title}</h3>{entry.subtitle&&<small>{entry.subtitle}</small>}<dl className='mood-preview-facts'>{facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div></>}</div>
  <div className='mood-card-preview-body'><span className='mood-preview-detail-label'>{labels[book.id]}</span><p key={page}>{pages[page]}</p>{pages.length>1&&<nav aria-label='Preview details'><ScrollWheel page={page} total={pages.length} label='Detail page wheel' onTurn={direction=>setPage(value=>Math.max(0,Math.min(pages.length-1,value+direction)))}/><span aria-live='polite'>{String(page+1).padStart(2,'0')} / {String(pages.length).padStart(2,'0')}</span></nav>}</div>
  <footer>{entry.url&&<a href={entry.url} target='_blank' rel='noreferrer'>{book.id==='music'?'Spotify':book.id==='games'?'Explore game':book.id==='social'?'Visit '+entry.title:'Explore title'} <span aria-hidden='true'>↗︎</span></a>}{entry.youtubeMusic&&<a href={entry.youtubeMusic} target='_blank' rel='noreferrer'>YouTube Music <span aria-hidden='true'>↗︎</span></a>}{entry.source&&<a href={entry.source} target='_blank' rel='noreferrer'>{entry.sourceName||'Route information'} <span aria-hidden='true'>↗︎</span></a>}</footer>
  {error&&<p className='mood-preview-error' role='alert'>{error}</p>}
  {entry.preview&&(mobile?<span hidden ref={audioHost}/>:<audio ref={audio} src={entry.preview} preload='none' onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>{setPlaying(false);setError('Preview unavailable. Try the streaming links.')}}/>)}
 </dialog>,document.body)}{imageView&&<CollectionImageViewer src={entry.artwork?.['2000']||src} alt={entry.alt||entry.artAlt||entry.title} {...imageView} onClosed={()=>setImageView(null)}/>}</>;
}
