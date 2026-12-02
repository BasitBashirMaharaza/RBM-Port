import {memo,useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {beyondBooks} from './beyondCvData.js';
import {warmCollections,warmBook,warmEntry} from './beyondMediaCache.js';
import {createBeyondBookSound} from './beyondBookSound.js';
import MoodCardPreview from './MoodCardPreview.jsx';
import ScrollWheel from './ScrollWheel.jsx';
import TrekkingCarousel from './ui/trekking-carousel.jsx';
import MusicFan from './ui/music-fan.jsx';
import MovieSphere from './ui/movie-sphere.jsx';
import SocialStackCard from './ui/social-stack-card.jsx';
import {lockDialogScroll} from './dialogScrollLock.js';
import './beyond-mood-board.css';
import './beyond-space.css';
import './ui/collection-compact.css';
import './beyond-space-mobile.css';
import NoteScene from './NoteScene.jsx';
import './beyond-stationery.css';

const notes=['Out in the open','The songs I return to','Stories worth keeping','A different kind of play','A little more of my world'];
const coverFor=(entry)=>entry.cover||`/beyond-cv/social/mood-${entry.id}.svg`;

function CategoryIcon({index}){
 const paths=[
  <><path d="m2 19 6.5-11 4.1 6 2.8-4L22 19H2Z"/><path d="M8.5 8 11 4l2.5 4"/></>,
  <><path d="M9 18V5l11-2v13"/><ellipse cx="6.5" cy="18" rx="2.5" ry="2"/><ellipse cx="17.5" cy="16" rx="2.5" ry="2"/></>,
  <><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M7 5l3 5m3-5 3 5"/><path d="m10 13 5 2.5-5 2.5v-5Z"/></>,
  <><path d="M7 9h10a5 5 0 0 1 4.8 4l.8 4a2 2 0 0 1-3.3 1.9L17 17H7l-2.3 1.9A2 2 0 0 1 1.4 17l.8-4A5 5 0 0 1 7 9Z"/><path d="M7 11v4m-2-2h4m8 0h.01m2 2h.01"/></>,
  <><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.9 7.6-3.8m-7.6 6 7.6 3.8"/></>
 ];
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[index]}</svg>;
}

function WrittenTitle(){
 const words=['Beyond','the','CV'];
 let letter=0;
 return <h2 id="beyond-cv-title" className="space-title" aria-label="Beyond the CV">{words.map((word,index)=><span className="space-title-word" aria-hidden="true" key={word}>{[...word].map((char)=> <span className="space-letter" style={{'--letter':letter++}} key={`${word}-${char}-${letter}`}>{char}</span>)}{index<words.length-1&&<span className="space-word-space">&nbsp;</span>}</span>)}<svg className="space-mobile-ink" viewBox="0 0 280 25" fill="none" aria-hidden="true"><path pathLength="1" d="M8 14C64 6 151 4 266 8C223 10 210 13 190 17L220 18"/></svg><svg className="space-mobile-rays" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m7 16 4-11m5 16 9-9m-5 16 8-2"/></svg></h2>;
}

function WorkspaceArrows({workspace,notes}){
 const [paths,setPaths]=useState([]);
 useEffect(()=>{
  const root=workspace.current;
  if(!root)return;
  let frame=0;
  const measure=()=>{
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{
    const title=root.querySelector('.space-title')?.getBoundingClientRect();
    const origin=root.getBoundingClientRect();
    if(!title)return;
    const phone=matchMedia('(max-width:700px)').matches;
    const routes=[
     {index:0,side:1,top:true},
     {index:1,side:-1,top:true},
     {index:2,side:1,top:false},
     {index:3,side:-1,top:false},
    ].map(({index,side,top})=>{
     const note=notes.current[index];
     if(!note)return null;
     const left=origin.left+note.offsetLeft,topEdge=origin.top+note.offsetTop;
     const card={left,top:topEdge,right:left+note.offsetWidth,bottom:topEdge+note.offsetHeight,width:note.offsetWidth,height:note.offsetHeight};
     if(phone){
      const startX=(side===1?card.left+card.width*.18:card.right-card.width*.18)-origin.left;
      const startY=(top?card.bottom+9:card.top-10)-origin.top;
      const endX=(top?(side===1?title.left-10:title.right+10):(side===1?card.left+card.width*.58:card.right-card.width*.58))-origin.left;
      const endY=(top?title.top+12:card.top-27)-origin.top;
      const controlY=top?startY+24:startY-14;
      const c2x=endX-side*17,c2y=endY+(top?-15:5),angle=Math.atan2(endY-c2y,endX-c2x),length=7;
      return {line:`M${startX} ${startY} C${startX-side*8} ${controlY} ${c2x} ${c2y} ${endX} ${endY}`,head:`M${endX-length*Math.cos(angle-.48)} ${endY-length*Math.sin(angle-.48)} L${endX} ${endY} L${endX-length*Math.cos(angle+.48)} ${endY-length*Math.sin(angle+.48)}`};
     }
     const endX=(side===1?title.left-15:title.right+15)-origin.left;
     const endY=(top?title.top+title.height*.27:title.bottom-18)-origin.top;
     const cardEdge=(side===1?card.right:card.left)-origin.left;
     const gap=Math.abs(endX-cardEdge);
     const startX=top?cardEdge+side*Math.min(48,gap*.22):(side===1?card.left+card.width*.82:card.right-card.width*.82)-origin.left;
     const startY=(top?card.bottom+8:card.top-31)-origin.top;
     const reach=Math.abs(endX-startX);
     const bend=top?Math.min(62,Math.max(32,reach*.28)):0;
     const c1x=startX+side*(top?Math.min(34,reach*.28):2),c1y=startY+(top?bend:-45);
     const c2x=endX-side*(top?Math.min(34,reach*.28):19),c2y=endY+(top?bend:13);
     const angle=Math.atan2(endY-c2y,endX-c2x),spread=.48,length=11;
     const headA=[endX-length*Math.cos(angle-spread),endY-length*Math.sin(angle-spread)];
     const headB=[endX-length*Math.cos(angle+spread),endY-length*Math.sin(angle+spread)];
     return {line:`M${startX} ${startY} C${c1x} ${c1y} ${c2x} ${c2y} ${endX} ${endY}`,head:`M${headA[0]} ${headA[1]} L${endX} ${endY} L${headB[0]} ${headB[1]}`};
    }).filter(Boolean);
    if(phone){const note=notes.current[4],x=note.offsetLeft+note.offsetWidth*.5,y=note.offsetTop-9;routes.push({line:`M${x-5} ${y}q-7-15 7-25`,head:`M${x-5} ${y-23}l7-2-1 8`})}
    setPaths(routes);
   });
  };
  const observer=new ResizeObserver(measure);
  observer.observe(root);
  observer.observe(root.querySelector('.space-title'));
  notes.current.forEach(node=>node&&observer.observe(node));
  document.fonts?.ready.then(measure);
  measure();
  return()=>{observer.disconnect();cancelAnimationFrame(frame)};
 },[workspace,notes]);
 return <svg className="space-workspace-arrows" viewBox={`0 0 ${workspace.current?.clientWidth||1} ${workspace.current?.clientHeight||1}`} preserveAspectRatio="none" aria-hidden="true">{paths.map((path,index)=><g key={index} style={{'--arrow-delay':[1410,1470,1570,1610,1670][index]+'ms'}}><path pathLength="1" d={path.line}/><path d={path.head}/></g>)}</svg>;
}

function CollectionOverlay({book,index,onClose,onEntry}){
 const dialog=useRef(null),wheel=useRef({delta:0,last:0,timer:0}),closeRef=useRef(onClose),[page,setPage]=useState(0);
 closeRef.current=onClose;
 const pageSize=6,total=Math.ceil(book.entries.length/pageSize);
 const entries=book.entries.slice(page*pageSize,(page+1)*pageSize);
 const turnWithWheel=(event)=>{
  if(total<2)return;
  const state=wheel.current,now=performance.now();
  state.delta+=event.deltaY;
  if(Math.abs(state.delta)<45)return;
  const turn=()=>{const direction=Math.sign(state.delta);state.delta=0;state.last=performance.now();state.timer=0;setPage(value=>Math.max(0,Math.min(total-1,value+direction)))};
  if(now-state.last>=280){clearTimeout(state.timer);turn()}
  else if(!state.timer)state.timer=window.setTimeout(turn,280-(now-state.last));
 };
 useEffect(()=>{
  const node=dialog.current;
  node.showModal();const releaseScroll=lockDialogScroll();
  node.querySelector('.space-collection-close')?.focus({preventScroll:true});
  const cancel=(event)=>{event.preventDefault();closeRef.current()};
  node.addEventListener('cancel',cancel);
  return()=>{clearTimeout(wheel.current.timer);node.removeEventListener('cancel',cancel);node.close();releaseScroll()};
 },[]);
 return createPortal(<dialog ref={dialog} className="space-collection" data-collection={book.id} style={{'--collection-color':book.color}} aria-labelledby="space-collection-title" onWheel={turnWithWheel} onClick={event=>{if(event.target===dialog.current)onClose()}}>
  <div className="space-collection-inner">
   <header className="space-collection-head"><button type="button" className="space-collection-close" onClick={onClose} aria-label="Close collection">×</button></header>
   <div className="space-collection-intro"><div><p>{book.kicker}</p><h2 id="space-collection-title">{book.title}</h2><span>{book.note}</span></div><strong aria-hidden="true"><CategoryIcon index={index}/></strong></div>
   <div className="space-collection-guide"><span>EXPLORE THE BOARD</span><span>{String(book.entries.length).padStart(2,'0')} PIECES IN THIS COLLECTION</span></div>
   <div className="space-entry-grid">{entries.map((entry,position)=><button className="space-entry" type="button" key={entry.id||entry.title} onClick={event=>onEntry(index,page*pageSize+position,event.currentTarget)}><span className="space-entry-image"><img src={coverFor(entry)} alt="" loading="lazy"/><i aria-hidden="true">↗︎</i></span><span className="space-entry-copy"><small>{entry.artist||entry.tag||entry.genre||entry.kind||book.kicker}</small><strong>{entry.title}</strong></span></button>)}</div>
   <footer className="space-collection-foot"><span>DRAG OR SCROLL TO TURN PAGES</span><div className="space-wheel-controls"><ScrollWheel page={page} total={total} label="Collection page wheel" onTurn={direction=>setPage(value=>Math.max(0,Math.min(total-1,value+direction)))}/><span aria-live="polite">{String(page+1).padStart(2,'0')} / {String(total).padStart(2,'0')}</span></div><span>SELECT A CARD TO LOOK CLOSER</span></footer>
  </div>
 </dialog>,document.body);
}

export default memo(function BeyondCvSection(){
 const root=useRef(null),workspace=useRef(null),noteRefs=useRef([]),sound=useRef(null),[visible,setVisible]=useState(false),[pageVisible,setPageVisible]=useState(()=>!document.hidden),[collection,setCollection]=useState(null),[preview,setPreview]=useState(null),[trailIndex,setTrailIndex]=useState(0),[gameIndex,setGameIndex]=useState(null),[musicIndex,setMusicIndex]=useState(0),[movieIndex,setMovieIndex]=useState(0);
 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){warmCollections(beyondBooks);observer.disconnect()}},{rootMargin:'2200px 0px'});observer.observe(root.current);return()=>observer.disconnect()},[]);
 useEffect(()=>{const effects=createBeyondBookSound();sound.current=effects;return()=>{effects.dispose();sound.current=null}},[]);
 useEffect(()=>{
  const node=root.current,title=node.querySelector('.space-title');
  const enter=new IntersectionObserver(([entry])=>{if(entry.isIntersecting)setVisible(true)},{threshold:.35,rootMargin:'0px 0px -8% 0px'});
  const leave=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)setVisible(false)},{threshold:0});
  enter.observe(title);leave.observe(node);return()=>{enter.disconnect();leave.disconnect()};
 },[]);
 useEffect(()=>{const change=()=>setPageVisible(!document.hidden);document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change)},[]);
 const openCollection=(index)=>{warmBook(beyondBooks[index]);if(index===3)setGameIndex(null);sound.current?.unlock();sound.current?.play('select');setCollection(index)};
 const openEntry=(index,entryIndex,node)=>{if(index===0)setTrailIndex(entryIndex);if(index===3)setGameIndex(entryIndex);if(index===1)setMusicIndex(entryIndex);if(index===2)setMovieIndex(entryIndex);const entry=beyondBooks[index].entries[entryIndex];warmEntry(entry);sound.current?.play('select');setPreview({collection:index,entry:entryIndex,src:(matchMedia('(max-width:700px)').matches?entry.artwork?.['640']:entry.artwork?.['2000'])||entry.poster||coverFor(entry),anchor:node.getBoundingClientRect().toJSON(),trigger:node});};
 return <section id="beyond-cv" ref={root} className={`space-cv${visible?' is-visible':''}`} aria-labelledby="beyond-cv-title" data-motion-paused={!pageVisible||collection!==null||!!preview?true:undefined}>
  <div className="space-grid" aria-hidden="true"/>
  <div className="space-workspace" ref={workspace}>
   <WorkspaceArrows workspace={workspace} notes={noteRefs}/>
   <div className="space-tools" aria-label="Collection shortcuts">{beyondBooks.map((book,index)=><button key={book.id} type="button" aria-label={`Explore ${book.title}`} aria-haspopup="dialog" aria-pressed={collection===index} onClick={()=>openCollection(index)}><CategoryIcon index={index}/><span className="space-tool-label" aria-hidden="true">{book.title}</span></button>)}</div>
   <div className="space-center-stage"><p className="space-overline"><span aria-hidden="true">↘︎</span> THE THINGS THAT NEVER FIT ON A CV</p><WrittenTitle/><p className="space-deck">A little look beyond the work: the places, music, stories and moments that stay with me.</p><button className="space-primary" type="button" onClick={()=>openCollection(0)}>EXPLORE MY WORLD <span aria-hidden="true">↗︎</span></button><span className="space-stage-caption">FIVE COLLECTIONS · COUNTLESS SMALL STORIES</span></div>
   {beyondBooks.map((book,index)=><button className={`space-note space-note-${index+1}`} ref={node=>{noteRefs.current[index]=node}} type="button" key={book.id} onPointerDown={()=>warmBook(book)} onFocus={()=>warmBook(book)} onClick={()=>openCollection(index)} style={{'--note-color':book.color}} aria-label={`Open ${book.title} collection`}><NoteScene index={index}/><span className="space-note-pin" aria-hidden="true"/><span className="space-note-content"><span className="space-note-glyph"><CategoryIcon index={index}/></span><span><strong>{book.title}</strong><small>{notes[index]}</small></span></span><svg className="space-mobile-note-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg></button>)}
   <div className="space-bottomline"><span>BASIT BASHIR / BEYOND THE CV</span><span>CLICK A NOTE TO EXPLORE <b aria-hidden="true">↗︎</b></span></div>
  </div>
  {collection===0?<TrekkingCarousel book={beyondBooks[0]} index={0} initialIndex={trailIndex} onIndexChange={setTrailIndex} onClose={()=>setCollection(null)} onEntry={openEntry} trigger={noteRefs.current[0]}/>:collection===1?<MusicFan book={beyondBooks[1]} initialIndex={musicIndex} onIndexChange={setMusicIndex} onClose={()=>setCollection(null)} onEntry={openEntry} trigger={noteRefs.current[1]}/>:collection===2?<MovieSphere book={beyondBooks[2]} initialIndex={movieIndex} onIndexChange={setMovieIndex} onClose={()=>setCollection(null)} onEntry={openEntry} trigger={noteRefs.current[2]}/>:collection===3?<TrekkingCarousel variant='gaming' book={beyondBooks[3]} index={3} initialIndex={gameIndex??0} initialExpanded={gameIndex!==null} onIndexChange={setGameIndex} onClose={()=>setCollection(null)} onEntry={openEntry} trigger={noteRefs.current[3]}/>:collection===4?<SocialStackCard book={beyondBooks[4]} onClose={()=>setCollection(null)} trigger={noteRefs.current[4]}/>:collection!==null&&<CollectionOverlay key={collection} book={beyondBooks[collection]} index={collection} onClose={()=>setCollection(null)} onEntry={openEntry}/>}
  {preview&&<MoodCardPreview key={`${preview.collection}-${preview.entry}`} book={beyondBooks[preview.collection]} entry={beyondBooks[preview.collection].entries[preview.entry]} src={preview.src} anchor={preview.anchor} trigger={preview.trigger} onClosed={()=>{setCollection(preview.collection);setPreview(null)}}/>}
 </section>;
});
