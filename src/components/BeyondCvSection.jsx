import {memo,useEffect,useRef,useState} from 'react';
import {beyondBooks} from './beyondCvData.js';
import {warmCollections,warmBook,warmEntry} from './beyondMediaCache.js';
import {createBeyondBookSound} from './beyondBookSound.js';
import MoodCardPreview from './MoodCardPreview.jsx';
import TrekkingCarousel from './ui/trekking-carousel.jsx';
import MusicFan from './ui/music-fan.jsx';
import MovieSphere from './ui/movie-sphere.jsx';
import SocialStackCard from './ui/social-stack-card.jsx';
import './beyond-mood-board.css';
import './beyond-space.css';
import './ui/collection-compact.css';
import './beyond-space-mobile.css';
import './beyond-stationery.css';
import './beyond-direct.css';
import './music-turntable.css';
const coverFor=entry=>entry.cover||`/beyond-cv/social/mood-${entry.id}.svg`;
function WrittenTitle(){
 const words=['Beyond','the','CV'];
 let letter=0;
 return <h2 id="beyond-cv-title" className="space-title" aria-label="Beyond the CV">{words.map((word,index)=><span className="space-title-word" aria-hidden="true" key={word}>{[...word].map((char)=> <span className="space-letter" style={{'--letter':letter++}} key={`${word}-${char}-${letter}`}>{char}</span>)}{index<words.length-1&&<span className="space-word-space">&nbsp;</span>}</span>)}<svg className="space-mobile-ink" viewBox="0 0 280 25" fill="none" aria-hidden="true"><path pathLength="1" d="M8 14C64 6 151 4 266 8C223 10 210 13 190 17L220 18"/></svg><svg className="space-mobile-rays" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m7 16 4-11m5 16 9-9m-5 16 8-2"/></svg></h2>;
}

export default memo(function BeyondCvSection(){
 const root=useRef(null),noteRefs=useRef([]),sound=useRef(null),[visible,setVisible]=useState(false),[inView,setInView]=useState(false),[pageVisible,setPageVisible]=useState(()=>!document.hidden),[collection,setCollection]=useState(null),[preview,setPreview]=useState(null),[trailIndex,setTrailIndex]=useState(0),[gameIndex,setGameIndex]=useState(0),[musicIndex,setMusicIndex]=useState(0),[movieIndex,setMovieIndex]=useState(beyondBooks[2].entries.length-1);
 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){warmCollections(beyondBooks);observer.disconnect()}},{rootMargin:'2200px 0px'});observer.observe(root.current);return()=>observer.disconnect()},[]);
 useEffect(()=>{const effects=createBeyondBookSound();sound.current=effects;return()=>{effects.dispose();sound.current=null}},[]);
 useEffect(()=>{const node=root.current,observer=new IntersectionObserver(([entry])=>{setInView(entry.isIntersecting);if(entry.isIntersecting)setVisible(true)},{threshold:.12});observer.observe(node);return()=>observer.disconnect()},[]);
 useEffect(()=>{const change=()=>setPageVisible(!document.hidden);document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change)},[]);
 const openCollection=index=>{warmBook(beyondBooks[index]);sound.current?.unlock();sound.current?.play('select');setCollection(index)};
 const openEntry=(index,entryIndex,node)=>{if(index===0)setTrailIndex(entryIndex);if(index===3)setGameIndex(entryIndex);if(index===1)setMusicIndex(entryIndex);if(index===2)setMovieIndex(entryIndex);const entry=beyondBooks[index].entries[entryIndex];warmEntry(entry);sound.current?.play('select');setPreview({collection:index,entry:entryIndex,src:(matchMedia('(max-width:700px)').matches?entry.artwork?.['640']:entry.artwork?.['2000'])||entry.poster||coverFor(entry),anchor:node.getBoundingClientRect().toJSON(),trigger:node});};
 const openCompact=(index,entryIndex,node)=>{if(index===0)setTrailIndex(entryIndex);if(index===1)setMusicIndex(entryIndex);if(index===2)setMovieIndex(entryIndex);if(index===3)setGameIndex(entryIndex);noteRefs.current[index]=node;openCollection(index)};
 const active=pageVisible&&inView&&collection===null&&!preview;
 return <section id="beyond-cv" ref={root} className={`space-cv direct-cv${visible?' is-visible':''}`} aria-labelledby="beyond-cv-title" data-motion-paused={!active?true:undefined}>
  <div className="space-grid" aria-hidden="true"/>
  <div className="space-workspace direct-workspace">
   <div className="space-center-stage"><p className="space-overline">THE THINGS THAT NEVER FIT ON A CV</p><WrittenTitle/><p className="space-deck">A little look beyond the work: the places, music, stories and moments that stay with me.</p></div>
   {beyondBooks.map((book,index)=><article key={book.id} className={'direct-collection direct-'+book.id} style={{'--collection-order':index}} aria-label={book.title} onPointerDown={()=>warmBook(book)} onFocus={()=>warmBook(book)}>
    <header className="direct-collection-heading"><span aria-hidden="true">{index===4?'':String(index+1).padStart(2,'0')}</span><h3><button type="button" ref={n=>{if(!noteRefs.current[index])noteRefs.current[index]=n}} onClick={e=>{noteRefs.current[index]=e.currentTarget;openCollection(index)}} aria-label={`Open ${book.title} collection`}>{book.title}</button></h3></header>
    <div className="direct-scene">
     {index===0?<TrekkingCarousel inline active={active} book={book} initialIndex={trailIndex} onIndexChange={value=>{setTrailIndex(value);warmEntry(book.entries[value])}} onEntry={openCompact}/>:index===1?<MusicFan inline active={active} book={book} initialIndex={musicIndex} onIndexChange={value=>{setMusicIndex(value);warmEntry(book.entries[value])}} onEntry={openCompact}/>:index===2?<MovieSphere inline active={active} book={book} initialIndex={movieIndex} onIndexChange={setMovieIndex} onEntry={openCompact}/>:index===3?<TrekkingCarousel inline active={active} variant="gaming" initialExpanded book={book} index={3} initialIndex={gameIndex} onIndexChange={setGameIndex} onEntry={openCompact}/>:<SocialStackCard inline book={book}/>}
    </div>
    {index===4&&<p className="direct-social-handle">@the_living_path</p>}
   </article>)}
   <div className="space-bottomline"><span>BASIT BASHIR / BEYOND THE CV</span><span>A LITTLE MORE OF MY WORLD</span></div>
  </div>
  {collection===0?<TrekkingCarousel book={beyondBooks[0]} initialIndex={trailIndex} onIndexChange={setTrailIndex} onClose={()=>setCollection(null)} onEntry={openEntry} trigger={noteRefs.current[0]}/>:collection===1?<MusicFan book={beyondBooks[1]} initialIndex={musicIndex} onIndexChange={setMusicIndex} onClose={()=>setCollection(null)} onEntry={openEntry} trigger={noteRefs.current[1]}/>:collection===2?<MovieSphere book={beyondBooks[2]} initialIndex={movieIndex} onIndexChange={setMovieIndex} onClose={()=>setCollection(null)} onEntry={openEntry} trigger={noteRefs.current[2]}/>:collection===3?<TrekkingCarousel variant="gaming" initialExpanded book={beyondBooks[3]} index={3} initialIndex={gameIndex} onIndexChange={setGameIndex} onClose={()=>setCollection(null)} onEntry={openEntry} trigger={noteRefs.current[3]}/>:collection===4?<SocialStackCard book={beyondBooks[4]} onClose={()=>setCollection(null)} trigger={noteRefs.current[4]}/>:null}
  {preview&&<MoodCardPreview key={`${preview.collection}-${preview.entry}`} book={beyondBooks[preview.collection]} entry={beyondBooks[preview.collection].entries[preview.entry]} src={preview.src} anchor={preview.anchor} trigger={preview.trigger} onClosed={()=>{setCollection(preview.collection);setPreview(null)}}/>}
 </section>;
});
