import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {chaptersFor,readingFor} from './learningChapters.js';
import {overviewFor} from './learningOverview.js';

export default function LearningReader({file}){
 const chapters=useMemo(()=>chaptersFor(file),[file]),[index,setIndex]=useState(0),[step,setStep]=useState(0),[original,setOriginal]=useState(false),article=useRef(null),nav=useRef(null),sections=useRef([]),savedScroll=useRef(0),pending=useRef(null);
 const record=file.record,visual=overviewFor(file);
 const jump=(next,instant)=>{const node=article.current,target=sections.current[next];if(node&&target){node.scrollTo({top:target.offsetTop-14,behavior:instant||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});pending.current=null;}};
 useLayoutEffect(()=>{if(original)return;if(pending.current)jump(pending.current.index,pending.current.instant);else if(article.current)article.current.scrollTop=savedScroll.current;},[original]);
 useEffect(()=>{if(original)return;const node=article.current;let frame=0;const update=()=>{frame=0;const threshold=node.scrollTop+node.clientHeight*.22;let active=0;sections.current.forEach((section,i)=>{if(section&&section.offsetTop<=threshold)active=i;});if(node.scrollTop+node.clientHeight>=node.scrollHeight-2)active=chapters.length-1;setIndex(active);};const scroll=()=>{if(!frame)frame=requestAnimationFrame(update);};node.addEventListener('scroll',scroll,{passive:true});return()=>{node.removeEventListener('scroll',scroll);cancelAnimationFrame(frame);};},[original,chapters]);
 const choose=(next,event)=>{const instant=event?.detail===0||event?.type==='keydown';setIndex(next);pending.current={index:next,instant};if(original)setOriginal(false);else jump(next,instant);};
 const keys=event=>{const directions={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1};let next;if(event.key in directions)next=(index+directions[event.key]+chapters.length)%chapters.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=chapters.length-1;else return;event.preventDefault();choose(next,event);nav.current.querySelectorAll('button')[next]?.focus({preventScroll:true});};
 const certificate=value=>{if(value&&article.current)savedScroll.current=article.current.scrollTop;setOriginal(value);};
 const overview=file.id==='gcet'?'The foundations of computer science connect how information is represented, how programs are built and how systems work.':record?.description||'A collection of concepts, tools and practical workflows. Scroll through the notes to see how the ideas connect.';
 return <div className="lr-reader" onKeyDown={event=>{if(event.key==='Escape'&&original){event.stopPropagation();certificate(false);}}}>
  <aside className="lr-sidebar">
   <div className="lr-institution">{record?.logo?<img src={record.logo} alt=""/>:<span className="lr-folder-mark" aria-hidden="true">▱</span>}<span>{record?.institution||'CAPABILITY NOTES'}</span></div>
   <h3>{file.title}</h3>{record?.subtitle&&<p className="lr-subtitle">{record.subtitle}</p>}<small className="lr-period">{record?.period||'A WORKING COLLECTION'}</small>
   <nav aria-label="Learning topics" ref={nav} onKeyDown={keys}><span className="lr-eyebrow">EXPLORE {file.kind==='folder'?'THE FOLDER':'THE COURSE'}</span>{chapters.map((item,i)=><button key={item.nav} type="button" aria-controls={'lr-topic-'+file.id+'-'+i} aria-current={!original&&index===i?'location':undefined} onClick={event=>choose(i,event)}><small>{String(i+1).padStart(2,'0')}</small><span>{item.nav}</span></button>)}</nav>
   {record?.certificate?<button className="lr-certificate-link" type="button" onClick={()=>certificate(true)}><img src={record.certificate} alt="" loading="eager"/><span>View certificate ↗</span></button>:<p className="lr-record-note">{record?.location||'Ideas, tools and practical workflows.'}</p>}
  </aside>
  <div className="lr-reading-column">
   <div className="lr-mobile-nav"><label>Topic<select aria-label="Jump to learning topic" value={index} onChange={event=>choose(Number(event.target.value),{detail:0})}>{chapters.map((item,i)=><option key={item.nav} value={i}>{String(i+1).padStart(2,'0')} · {item.nav}</option>)}</select></label>{record?.certificate&&<button type="button" onClick={()=>certificate(!original)}>{original?'Read topics':'Certificate'}</button>}</div>
   {original?<article ref={article} className="lr-original" aria-label="Original certificate"><header><button type="button" onClick={()=>certificate(false)}>← Back to topics</button><span>{record.period}</span></header><img src={record.certificate} alt={file.title+' original certificate'}/>{record.credential&&<small>{record.credential}</small>}</article>:<article ref={article} className="lr-article lr-longform" tabIndex={0} aria-label={file.title+' topics'}>
    <header className="lr-chapter-heading lr-overview"><span className="lr-eyebrow">{file.kind==='folder'?'CAPABILITY NOTES':'LEARNING NOTES'} / OVERVIEW</span><h4>From understanding to application.</h4><p>{overview}</p></header>
    <div className="lr-workflow" data-file-overview={file.id} style={{'--lr-overview-accent':visual.accent}} role="group" aria-label={file.title+' overview'}>{visual.labels.map((label,i)=><button type="button" key={label} aria-pressed={step===i} onClick={()=>setStep(i)}><span className="lr-workflow-art"><img src={visual.src} alt="" width="2160" height="720" decoding="async" style={{transform:`translate(${-i*100/3}%,-50%)`}}/></span><span>{label}</span>{i<2&&<b aria-hidden="true">⤏</b>}</button>)}</div>
    <p className="lr-step-explanation" role="status">{visual.details[step]}</p><p className="lr-scroll-cue">Scroll to explore the topics <span aria-hidden="true">↓</span></p>
    {chapters.map((chapter,i)=><section ref={node=>sections.current[i]=node} key={chapter.nav} id={'lr-topic-'+file.id+'-'+i} className="lr-topic-section" aria-labelledby={'lr-topic-heading-'+file.id+'-'+i}>
     <span className="lr-eyebrow">{String(i+1).padStart(2,'0')} / {file.kind==='folder'?'WORKING NOTES':'FOUNDATIONS'}</span><h4 id={'lr-topic-heading-'+file.id+'-'+i}>{chapter.nav}</h4><p className="lr-topic-intro">{chapter.intro}</p><div className="lr-topic-body">{readingFor(chapter).map(text=><p key={text}>{text}</p>)}</div>
     {file.record?.certificate&&<div className="lr-text-comparisons">{chapter.pairs.map(([title,text])=><div key={title}><h5>{title}</h5><p>{text}</p></div>)}</div>}
    </section>)}
    <p className="lr-page-end">{chapters.length} topics · {record?.institution||file.title}</p>
   </article>}
  </div>
 </div>;
}
