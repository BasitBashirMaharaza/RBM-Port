import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {createJournalSound} from './journalSound.js';
import {lockDialogScroll} from './dialogScrollLock.js';
import './mobile-experience-journal.css';
import './mobile-journal-centered.css';
import './mobile-journal-icons.css';

const duration=400;
const labels=['Care','Data','Growth'];
const chapterTitles=[['Pharmacy billing & POS','Inventory & reconciliation','Batch & expiry workflows'],['Python & data exploration','Models & evaluation','From data to decisions'],['Search visibility','Campaign signals','Visibility, measured']];
const compactLabels=[['Billing','Inventory','Expiry','Care'],['Python','Models','Insights','Practice'],['Search','Signals','Metrics','Strategy']];
const captions=[['Marg ERP 9+','Accurate digital records','Stock, handled with care'],['Explore, cleanse, understand','Scikit-Learn · NumPy · Pandas','A practical modelling workflow'],['SEO & organic reach','Web analytics','Connect the signals']];
const workflowNotes=[null,{title:'From raw data to evaluated models',text:'Python pipelines. Model benchmarking. Mentor-guided problem solving.',steps:['Explore & cleanse','Engineer features','Model & evaluate']},{title:'Visibility, measured',text:'SEO and multi-channel web analytics, connected through performance measurement.',steps:['Search visibility','Organic reach','Campaign signals']}];
const logoFor=(item,index)=>index===0?'/logos/dar-pharma.png':item.logo;
const shortCompany=(item,index)=>index===1?'NIELIT Srinagar':item.company;
const notesFor=(item,index)=>chapterTitles[index].map((title,n)=>({title,short:compactLabels[index][n],caption:captions[index][n],text:index===0?item.points[[1,2,0][n]]:item.points[n]||workflowNotes[index].text,steps:n===2?workflowNotes[index]?.steps:undefined,tone:n,tags:item.tags.slice(0,2)})).concat({short:compactLabels[index][3],title:['Community care','Mentored practice','Digital strategy'][index],caption:['Everyday care workflows','Project internship','Measured engagement'][index],text:item.summary,steps:item.tags,tone:3});

function Brand({item,index,frozen=false,onOpen}){
 const contents=<><span className='mj-brand-logo'><img src={logoFor(item,index)} alt={shortCompany(item,index)+' logo'} draggable='false' loading='eager' fetchPriority='high' decoding='async'/><span className='mj-brand-sheen' aria-hidden='true'/></span><span className='mj-brand-copy'><strong>{shortCompany(item,index)}</strong><small>{item.location}</small></span></>;
 return frozen?<div className='mj-brand' data-brand={index}>{contents}</div>:<button type='button' className='mj-brand' data-brand={index} onClick={event=>onOpen({item,index,note:{title:item.role,text:item.summary,steps:item.tags,overview:true},trigger:event.currentTarget,direct:event.detail===0})} aria-label={'Read about '+item.company}>{contents}</button>;
}

function Cover({back=false,frozen=false,onOpen}){
 return <div className={'mj-cover'+(back?' mj-back-cover':'')}>
  <span className='mj-cloth-lines' aria-hidden='true'/><span className='mj-owner'>BASIT BASHIR</span>
  {back?<><span className='mj-back-eyebrow'>Healthcare · Data · AI</span><h3>Curiosity,<br/><em>put to work.</em></h3><span className='mj-back-signoff'>Learning through doing.<small>KASHMIR · INDIA</small></span></>:<>
   <span className='mj-cover-note mj-cover-small'><i className='mj-pin' aria-hidden='true'/>Experience<br/>& field notes</span>
   <span className='mj-cover-note mj-cover-main'><i className='mj-pin' aria-hidden='true'/>From operations<br/>to <em>intelligence.</em></span>
   <span className='mj-cover-note mj-cover-list'><i className='mj-tape' aria-hidden='true'/>Healthcare operations<br/>Data science<br/>Digital growth</span>
   <span className='mj-cover-seal'>AI · DATA<br/>HEALTHCARE</span>
  </>}
  {!frozen&&<button type='button' className='mj-cover-open' onClick={onOpen} aria-label={back?'Reopen the experience journal':'Open the experience journal'}/>}
 </div>;
}

function Paper({item,index,frozen,onOpen,reveal='enter'}){
 const notes=notesFor(item,index);
 return <article className='mj-paper-content mj-centered-paper mj-icon-paper' data-reveal={reveal}>
  <header className='mj-chapter-heading'><h3>{item.label}</h3><span>{item.period} · {item.location.replace(' · India','')}</span></header>
  <div className='mj-composition'>
   <svg className='mj-note-links' viewBox='0 0 300 300' preserveAspectRatio='none' fill='none' aria-hidden='true'><path d='M124 135C94 133 81 114 72 91M176 135c30-2 43-21 52-44M122 176c-30 3-44 24-50 44M178 176c30 3 44 24 50 44'/><circle cx='72' cy='91' r='2'/><circle cx='228' cy='91' r='2'/><circle cx='72' cy='220' r='2'/><circle cx='228' cy='220' r='2'/></svg>
   <Brand item={item} index={index} frozen={frozen} onOpen={onOpen}/>
   {notes.map((note,n)=>{
    const content=<><i className={n===0?'mj-pin':n===2?'mj-paperclip':'mj-tape'} aria-hidden='true'/><span className='mj-note-symbol' aria-hidden='true'><NoteSymbol chapter={index} index={n}/></span><strong className='mj-note-short'>{note.short}</strong><span className='mj-note-arrow' aria-hidden='true'><JournalArrow/></span></>;
    return <div key={note.title} className={'mj-note-seat mj-seat-'+n}>{frozen?<div className={'mj-note mj-tone-'+n}>{content}</div>:<button type='button' className={'mj-note mj-tone-'+n} onClick={event=>onOpen({item,index,note,trigger:event.currentTarget,direct:event.detail===0})} aria-label={'Read note: '+note.title} aria-haspopup='dialog'>{content}</button>}</div>;
   })}
  </div>
  <footer className='mj-page-foot'><span>{String(index+1).padStart(2,'0')} / 04</span><span>{index===0?'The work behind the systems.':index===1?'Curiosity, put to work.':'Learn. Measure. Improve.'}</span></footer><span className='mj-page-corner' aria-hidden='true'/>
 </article>;
}

function NoteSymbol({chapter,index}){
 const paths=[
  [<><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M12 6v4m-2-2h4M9 13h6m-6 3h4"/></>,<><path d="m8 9 4-2 4 2-4 2-4-2Zm0 0v5l4 2 4-2V9m-4 2v5"/><path d="M4 10a8 8 0 0 1 14-5m0 0V2m0 3h-3M20 14a8 8 0 0 1-14 5m0 0v3m0-3h3"/></>,<><rect x="3" y="5" width="13" height="13" rx="2"/><path d="M7 3v4m5-4v4M3 10h13"/><circle cx="17" cy="17" r="5"/><path d="M17 14v3l2 1M7 13h2"/></>,<><path d="M12 12C3 7 6 1 10 4l2 2 2-2c4-3 7 3-2 8ZM3 17l5-3 5 1c2 0 2 3 0 3h-3m3 0 5-4c2-2 4 0 2 2l-7 6-6-2-4 1"/></>],
  [<><path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-14-2 16"/></>,<><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="m7 7 3 3m4 0 3-3M7 18l3-4m4 0 3 4"/></>,<><path d="M4 3v17h17M7 15l4-5 4 2 5-7"/><path d="M17 5h3v3"/></>,<><path d="m2 8 10-5 10 5-10 5L2 8Zm4 3v6c4 3 8 3 12 0v-6m4-3v8"/></>],
  [<><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></>,<><path d="M4 20V10h4v10m3 0V4h4v16m3 0v-7h4v7M2 20h21"/></>,<><circle cx="12" cy="12" r="9"/><path d="m8 16 2-6 6-2-2 6-6 2Z"/></>,<><path d="M3 10h5l11-5v14L8 14H3v-4Zm5 4 2 7H6l-2-7m18-6v8"/></>]
 ];
 return <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.35' strokeLinecap='round' strokeLinejoin='round' focusable='false'>{paths[chapter][index]}</svg>;
}

function JournalArrow(){return <svg className='mj-arrow-icon' viewBox='0 0 24 24' fill='none' aria-hidden='true'><path d='M5 19 19 5M6 5h13v13' stroke='currentColor' strokeWidth='1.65' strokeLinecap='round' strokeLinejoin='round'/></svg>}
function EndingPage({Scene,Signature}){return <article className='mj-paper-content mj-laptop-finale'><span className='mj-small-heading'>A moment of perspective</span><h3 className='mj-ending-title'>Care. <em>Curiosity.</em> Possibility.</h3><Scene/><div className='mj-ending-signature journal-mobile-signature'><Signature/></div><footer className='mj-page-foot'><span>04 / 04</span><span>Kashmir, India</span></footer><span className='mj-page-corner' aria-hidden='true'/></article>}

function NotePreview({selection,onClosed}){
 const dialog=useRef(null),close=useRef(()=>{}),titleId=useId();
 const {item,index,note,trigger}=selection;
 useLayoutEffect(()=>{
  const node=dialog.current,preference=matchMedia('(prefers-reduced-motion:reduce)');let alive=true,closing=false,motion;
  node.showModal();const release=lockDialogScroll();
  const origin=()=>{const a=trigger?.isConnected?trigger.getBoundingClientRect():selection.source,b=node.getBoundingClientRect();return `translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(.94)`};
  if(!preference.matches&&!selection.direct)motion=node.animate([{opacity:0,transform:origin()},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});
  close.current=(direct=false)=>{if(closing||!alive)return;closing=true;node.dataset.closing='true';if(preference.matches||direct){onClosed();return;}const style=getComputedStyle(node),from={opacity:style.opacity,transform:style.transform};motion?.cancel();motion=node.animate([from,{opacity:0,transform:origin()}],{duration:160,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});motion.finished.then(()=>{if(alive)onClosed()}).catch(()=>{});};
  const cancel=event=>{event.preventDefault();close.current(true)};
  const outside=event=>{const r=node.getBoundingClientRect();if(event.target===node&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))close.current()};
  const resize=()=>{motion?.cancel();if(closing)onClosed();};
  node.addEventListener('cancel',cancel);node.addEventListener('pointerdown',outside);window.addEventListener('resize',resize);node.querySelector('button').focus({preventScroll:true});
  return()=>{alive=false;motion?.cancel();node.removeEventListener('cancel',cancel);node.removeEventListener('pointerdown',outside);window.removeEventListener('resize',resize);node.close();release();if(trigger?.isConnected)trigger.focus({preventScroll:true})};
 },[]);
 return createPortal(<dialog ref={dialog} className={'mj-note-popup mj-tone-'+note.tone} aria-labelledby={titleId}>
  <button type='button' className='mj-popup-close' aria-label='Close journal note' onClick={event=>close.current(event.detail===0)}><span aria-hidden='true'>×</span></button>
  <div className='mj-popup-scroll'><header className='mj-popup-header'><img src={logoFor(item,index)} alt={shortCompany(item,index)+' logo'}/><span>{note.overview?item.period:'FIELD NOTE / '+String(index+1).padStart(2,'0')}</span></header>
   <h3 id={titleId}>{note.title}</h3><p className='mj-popup-company'>{item.company}{note.overview?' · '+item.location:''}</p><p className='mj-popup-body'>{note.text}</p>
   {note.tags&&<div className='mj-popup-tags'>{note.tags.map(tag=><span key={tag}><i aria-hidden='true'>✓</i>{tag}</span>)}</div>}
   {note.steps&&<ul className='mj-popup-details'>{note.steps.map(step=><li key={step}><span aria-hidden='true'>✓</span>{step}</li>)}</ul>}
   {!note.overview&&<span className='mj-popup-sign'>{['Care, in practice.','Curiosity, put to work.','Visibility, measured.'][index]}</span>}
  </div><span className='mj-popup-corner' aria-hidden='true'/>
 </dialog>,document.body);
}

export default function MobileExperienceJournal({items,BackCoverScene,EndingScene,Signature}){
 const [page,setPage]=useState(0),[reveal,setReveal]=useState(true),[turn,setTurn]=useState(null),[selection,setSelection]=useState(null),[visible,setVisible]=useState(false),[documentVisible,setDocumentVisible]=useState(()=>!document.hidden);
 const root=useRef(null),book=useRef(null),leaf=useRef(null),pageRef=useRef(0),transition=useRef(null),animation=useRef(null),gesture=useRef(null),release=useRef(null),scrubFrame=useRef(0),completionTimer=useRef(0),suppressUntil=useRef(0),sound=useRef(null),reduce=useRef(matchMedia('(prefers-reduced-motion:reduce)').matches);
 const last=items.length+2;
 const warmed=useRef(false);
 useEffect(()=>{
  if(warmed.current)return;warmed.current=true;
  // These local assets warm while the visitor reads the earlier sections.
  [...items.map(logoFor),'/portfolio_photo.webp','/journal/architectural-reference.png'].forEach(src=>{const image=new Image();image.decoding='async';image.fetchPriority=src.includes('architectural')?'low':'high';image.src=src;image.decode?.().catch(()=>{})});
  ['500 18px Caveat','400 20px Newsreader'].forEach(font=>document.fonts?.load(font).catch(()=>{}));
 },[items]);
 const play=kind=>{sound.current||=createJournalSound();sound.current.play(kind)};
 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.05});observer.observe(root.current);const preference=matchMedia('(prefers-reduced-motion:reduce)'),change=()=>{reduce.current=preference.matches;if(preference.matches&&transition.current)finish(true)};const hidden=()=>{setDocumentVisible(!document.hidden);root.current?.toggleAttribute('data-hidden',document.hidden);if(document.hidden&&transition.current)finish(true)};preference.addEventListener('change',change);document.addEventListener('visibilitychange',hidden);return()=>{observer.disconnect();preference.removeEventListener('change',change);document.removeEventListener('visibilitychange',hidden);clearTimeout(completionTimer.current);cancelAnimationFrame(scrubFrame.current);animation.current?.cancel();sound.current?.dispose()};},[]);
 function finish(complete){const current=transition.current;if(!current)return;transition.current=null;clearTimeout(completionTimer.current);release.current=null;if(suppressUntil.current===Infinity)suppressUntil.current=performance.now()+200;setReveal(complete&&!reduce.current);pageRef.current=complete?current.to:current.from;setPage(pageRef.current);setTurn(null);gesture.current=null;}
 function navigate(next,{manual=false,direct=false}={}){
  if(transition.current||next<0||next>last||next===pageRef.current||selection)return false;
  play(next===0||next===last?'close':pageRef.current===0||pageRef.current===last?'open':'turn');
  if((reduce.current||direct)&&!manual){setReveal(false);pageRef.current=next;setPage(next);return true;}
  setReveal(!reduce.current);const current={from:pageRef.current,to:next,forward:next>pageRef.current,manual};transition.current=current;setTurn(current);return true;
 }
 function applyScrub(){scrubFrame.current=0;if(animation.current&&gesture.current)animation.current.currentTime=gesture.current.progress*duration;}
 function scrub(progress){if(!gesture.current)return;gesture.current.progress=Math.max(0,Math.min(1,progress));if(!scrubFrame.current)scrubFrame.current=requestAnimationFrame(applyScrub);}
 function settle(complete){
  if(!transition.current)return;if(reduce.current){finish(complete);return;}
  const current=animation.current;if(!current){release.current=complete;return;}
  cancelAnimationFrame(scrubFrame.current);scrubFrame.current=0;applyScrub();
  const progress=Number(current.currentTime||0)/duration;
  if(complete&&progress>=.999||!complete&&progress<=.001){finish(complete);return;}
  current.playbackRate=complete?1.45:-1.7;current.play();current.finished.then(()=>finish(complete)).catch(()=>{});
  // Always release the lock if a mobile browser interrupts its animation timeline.
  clearTimeout(completionTimer.current);completionTimer.current=setTimeout(()=>finish(complete),duration*(complete?1-progress:progress)/Math.abs(current.playbackRate)+100);
 }
 useLayoutEffect(()=>{
  if(!turn||!leaf.current)return;
  if(reduce.current){if(!turn.manual)finish(true);return;}
  const frames=Array.from({length:5},(_,i)=>{const progress=i/4,bend=Math.sin(progress*Math.PI),angle=turn.forward?-166*progress:-166*(1-progress);return {offset:progress,transform:`rotateY(${angle}deg) skewY(${bend*(turn.forward?-.6:.6)}deg) scaleX(${1-bend*.012})`}});
  const current=leaf.current.animate(frames,{duration,easing:turn.manual?'linear':'cubic-bezier(.77,0,.175,1)',fill:'both'});animation.current=current;
  if(turn.manual){current.pause();current.currentTime=(gesture.current?.progress||0)*duration;if(release.current!==null){const complete=release.current;release.current=null;settle(complete)}}else{current.finished.then(()=>finish(true)).catch(()=>{});completionTimer.current=setTimeout(()=>finish(true),duration+120)}
  return()=>{clearTimeout(completionTimer.current);cancelAnimationFrame(scrubFrame.current);scrubFrame.current=0;current.cancel();if(animation.current===current)animation.current=null;};
 },[turn]);
 const pointerDown=event=>{if(!event.isPrimary||event.button!==0||transition.current||selection||event.target.closest('.mj-bookmarks'))return;gesture.current={id:event.pointerId,x:event.clientX,y:event.clientY,width:book.current.clientWidth,started:false,progress:0};};
 const pointerMove=event=>{const g=gesture.current;if(!g||event.pointerId!==g.id)return;const dx=event.clientX-g.x,dy=event.clientY-g.y;if(!g.started){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){gesture.current=null;return;}if(Math.abs(dx)<10)return;const next=pageRef.current+(dx<0?1:-1);if(next<0||next>last){gesture.current=null;return;}event.currentTarget.setPointerCapture(event.pointerId);if(!navigate(next,{manual:true})){gesture.current=null;return;}g.started=true;g.direction=dx<0?-1:1;suppressUntil.current=Infinity;}event.preventDefault();scrub(dx*g.direction/Math.max(100,g.width*.65));};
 const pointerEnd=event=>{if(event.type==='lostpointercapture'&&event.target!==event.currentTarget)return;const g=gesture.current;if(!g||event.pointerId!==g.id)return;if(g.started){settle(event.type!=='pointercancel'&&g.progress>.23);suppressUntil.current=performance.now()+200;}gesture.current=null;if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);};
 const openNote=value=>{if(transition.current||performance.now()<suppressUntil.current)return;play('note');setSelection({...value,source:value.trigger.getBoundingClientRect(),direct:!!value.direct});};
 const view=(number,frozen=false,incoming=false)=>number===0?<Cover frozen={frozen} onOpen={()=>navigate(1)}/>:number===last?<div className='mj-back-laptop' data-frozen={frozen?true:undefined}><BackCoverScene/>{!frozen&&<button type='button' className='mj-cover-open' onClick={()=>navigate(last-1)} aria-label='Reopen the experience journal'/>}</div>:number===last-1?<EndingPage Scene={EndingScene} Signature={Signature}/>:<Paper key={'chapter-'+number} item={items[number-1]} index={number-1} frozen={frozen} onOpen={openNote} reveal={incoming?'pending':frozen||!reveal?'static':'enter'}/>;
 const base=turn?(turn.forward?turn.to:turn.from):page;
 return <div className='mj-journal' ref={root} role='region' tabIndex={0} aria-label='Mobile experience journal' aria-describedby='mj-turn-instructions' aria-keyshortcuts='ArrowLeft ArrowRight' data-page={page} data-active={visible&&documentVisible&&!turn&&!selection?true:undefined} data-turning={!!turn} data-sound='silent' onKeyDown={event=>{if(event.target.closest('.mj-bookmarks,.mj-note'))return;if(event.key==='ArrowRight'){event.preventDefault();navigate(pageRef.current+1,{direct:true})}if(event.key==='ArrowLeft'){event.preventDefault();navigate(pageRef.current-1,{direct:true})}}}>
  <div className='mj-stage'><div className='mj-book' ref={book} aria-busy={!!turn} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd} onClickCapture={event=>{if(event.target.closest('.mj-bookmarks'))return;if(performance.now()<suppressUntil.current){event.preventDefault();event.stopPropagation()}}}>
   <div className='mj-page-block' aria-hidden='true'/><div className='mj-base-page' inert={!!turn||!!selection}>{view(base)}</div>
   <nav className='mj-bookmarks' aria-label='Journal bookmarks'>{items.map((item,index)=><button key={item.role} type='button' className={'mj-bookmark mj-bookmark-'+index} aria-label={'Bookmark: '+item.label} aria-current={page===index+1?'page':undefined} disabled={!!turn} onClick={event=>navigate(index+1,{direct:event.detail===0})}>{labels[index]}</button>)}</nav>
   {turn&&<div ref={leaf} className='mj-turn-leaf' aria-hidden='true' inert><div className='mj-leaf-front'>{view(turn.forward?turn.from:turn.to,true,!turn.forward)}</div><div className='mj-leaf-back'/></div>}
  </div></div>
  <nav className='mj-navigation' aria-label='Experience pages' aria-live='polite'><span key={page} className='mj-page-label' data-instant={!reveal?true:undefined}>{page===0?'Cover':page===last?'Back cover':page===last-1?'Reflection':labels[page-1]}</span><span className='mj-page-divider' aria-hidden='true'/><span className='mj-page-count' aria-label={'Page '+(page+1)+' of '+(last+1)}>{String(page+1).padStart(2,'0')} / {String(last+1).padStart(2,'0')}</span></nav>
  <span id='mj-turn-instructions' className='sr-only'>Swipe left or right to turn pages, or use the left and right arrow keys.</span>
  <div className='mj-open-slot'>{page===0&&!turn&&<button type='button' className='mj-open-journal' onClick={event=>navigate(1,{direct:event.detail===0})}><span className='mj-open-label'>Open journal <i aria-hidden='true'><JournalArrow/></i></span></button>}</div>
  {selection&&<NotePreview selection={selection} onClosed={()=>setSelection(null)}/>}
 </div>;
}
