import {useEffect,useRef,useState} from 'react';
import {AnimatePresence,motion} from 'motion/react';
import {beyondBooks} from './beyondCvData.js';
import {thumbnailCover} from './beyondMediaCache.js';

export default function IpadSmartStack({onOpen}){
 const [page,setPage]=useState(0),root=useRef(null),lastWheel=useRef(0);
 const slides=[{title:'Beyond the CV',caption:'A little more of my world.',label:'BASIT’S IPAD',count:'8 APPS'},...beyondBooks.map((book,index)=>({title:book.title,caption:book.caption,label:book.kicker,count:`${book.entries.length} ${index===0?'MOMENTS':index===1?'SONGS':index===2?'TITLES':index===3?'GAMES':'PROFILES'}`,cover:thumbnailCover(book.entries[0]),index}))];
 const step=direction=>setPage(p=>(p+direction+slides.length)%slides.length);
 useEffect(()=>{const node=root.current;const wheel=event=>{event.preventDefault();if(Math.abs(event.deltaY)<8||performance.now()-lastWheel.current<450)return;lastWheel.current=performance.now();setPage(p=>(p+(event.deltaY>0?1:-1)+6)%6);};node.addEventListener('wheel',wheel,{passive:false});return()=>node.removeEventListener('wheel',wheel);},[]);
 const slide=slides[page];
 return <aside ref={root} className="bcv-smart-stack" aria-label="Smart Stack" tabIndex={0} onKeyDown={e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();step(e.key==='ArrowDown'?1:-1);}}}>
  <span className="bcv-stack-under" aria-hidden="true"/>
  <div className="bcv-stack-window"><AnimatePresence initial={false} mode="popLayout"><motion.div drag="y" dragConstraints={{top:0,bottom:0}} dragElastic={.18} onDragEnd={(_,info)=>{if(Math.abs(info.offset.y)>24||Math.abs(info.velocity.y)>250)step(info.offset.y<0?1:-1);}} className="bcv-stack-page" key={page} initial={{opacity:0,y:22}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-22}} transition={{duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:.26,ease:[.23,1,.32,1]}}>
   {slide.cover&&<img className="bcv-stack-art" src={slide.cover} alt=""/>}<div className="bcv-stack-shade"/>
   <div className="bcv-widget-kicker"><span>{slide.label}</span><span>{slide.count}</span></div><h3>{slide.title}</h3><p>{slide.caption}</p>
   {page===0?<span className="bcv-stack-hint">Swipe or scroll to explore</span>:<button type="button" className="bcv-stack-open" onClick={e=>onOpen(slide.index===4?4:slide.index,e.currentTarget)}>Explore {slide.index===0?'trails':slide.title.toLowerCase()} ↗</button>}
  </motion.div></AnimatePresence></div>
  <div className="bcv-stack-dots" role="group" aria-label="Choose a widget">{slides.map((s,i)=><button key={s.title} aria-label={`Show ${s.title} widget`} aria-pressed={i===page} onClick={()=>setPage(i)}><span/></button>)}</div>
  <span className="sr-only" aria-live="polite">{slide.title}</span>
 </aside>;
}
