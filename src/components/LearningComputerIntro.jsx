import {useEffect,useRef,useState} from 'react';
import {isLearningFramed} from './learningEntranceVisibility.js';
import './learning-computer-intro.css';

// Start loading before the section is framed, without starting its timeline.
let entranceModule;
const loadEntrance=()=>entranceModule||=(import('./learningComputerScene.js').catch(error=>{entranceModule=null;throw error}));

// Restrict the scroll hold to the actual opening; every exit path releases it.
function holdOpeningScroll(section,skip){
 const body=document.body,html=document.documentElement,overflow=body.style.overflow,gutter=html.style.scrollbarGutter;
 html.style.scrollbarGutter='stable';body.style.overflow='hidden';section.dataset.scrollLocked='true';
 const block=event=>{if(event.touches?.length>1)return;event.preventDefault()};
 const key=event=>{if(event.key==='Escape'){event.preventDefault();skip();return;}if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))event.preventDefault()};
 window.addEventListener('wheel',block,{passive:false,capture:true});window.addEventListener('touchmove',block,{passive:false,capture:true});window.addEventListener('keydown',key,true);
 let released=false;
 return()=>{if(released)return;released=true;window.removeEventListener('wheel',block,true);window.removeEventListener('touchmove',block,true);window.removeEventListener('keydown',key,true);body.style.overflow=overflow;html.style.scrollbarGutter=gutter;delete section.dataset.scrollLocked;};
}

export default function LearningComputerIntro({sectionRef,onComplete,onScreenFrame,onKeyboardOpen,onCameraSettled,keyboardView=false,standby=false}){
 const host=useRef(null),controller=useRef(null),standbyRef=useRef(standby),finishRef=useRef(onComplete),frameRef=useRef(onScreenFrame),keyboardRef=useRef(onKeyboardOpen),cameraRef=useRef(onCameraSettled),skipRef=useRef(()=>{}),[done,setDone]=useState(false);
 useEffect(()=>{controller.current?.setKeyboardView?.(keyboardView)},[keyboardView]);
 standbyRef.current=standby;
 useEffect(()=>{controller.current?.setStandby?.(standby)},[standby]);
 finishRef.current=onComplete;frameRef.current=onScreenFrame;keyboardRef.current=onKeyboardOpen;cameraRef.current=onCameraSettled;
 useEffect(()=>{
  let dispose,dead=false,started=false,completed=false,settle=0,watchdog=0,frame=0,skipRequested=false,releaseScroll=()=>{};
  const finish=()=>{if(dead||completed)return;completed=true;releaseScroll();setDone(true);finishRef.current();};
  const mobile=matchMedia('(max-width:600px)').matches;
  const preload=new IntersectionObserver(([entry])=>{if(mobile&&entry.isIntersecting){loadEntrance().catch(()=>{});preload.disconnect()}},{rootMargin:'100% 0px'});preload.observe(sectionRef.current);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  skipRef.current=()=>{if(dispose?.finish)dispose.finish();else if(mobile)skipRequested=true;else finish()};
  const begin=async()=>{
   settle=0;if(dead||started||completed||!isLearningFramed(sectionRef.current))return;
   started=true;if(!motion.matches)releaseScroll=holdOpeningScroll(sectionRef.current,()=>skipRef.current());
   // Phones retain their hardware while loading; preserve the existing desktop timeout.
   if(!mobile)watchdog=setTimeout(finish,12000);
   try{const {createComputerEntrance}=await (mobile?loadEntrance():import('./learningComputerScene.js'));clearTimeout(watchdog);if(!dead&&!completed&&host.current){dispose=createComputerEntrance(host.current,finish,{instant:motion.matches||skipRequested,onScreenFrame:value=>frameRef.current?.(value),onKeyboardOpen:value=>keyboardRef.current?.(value),onCameraSettled:value=>cameraRef.current?.(value)});controller.current=dispose;dispose.setStandby?.(standbyRef.current);}}
   catch(error){console.warn('Education computer opening could not start',error);finish();}
  };
  const check=()=>{
   frame=0;if(completed)return;if(started){if(!isLearningFramed(sectionRef.current)){releaseScroll();}return;}
   if(!isLearningFramed(sectionRef.current)){clearTimeout(settle);settle=0;return;}
   if(!settle)settle=setTimeout(begin,100);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(check);};
  const observer=new IntersectionObserver(schedule,{threshold:[0,.25,.5,.75,1]});observer.observe(sectionRef.current);
  const welcomeObserver=new MutationObserver(schedule);welcomeObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);document.addEventListener('visibilitychange',schedule);schedule();
  return()=>{controller.current=null;dead=true;releaseScroll();observer.disconnect();preload.disconnect();welcomeObserver.disconnect();clearTimeout(watchdog);clearTimeout(settle);cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);document.removeEventListener('visibilitychange',schedule);dispose?.();};
 },[sectionRef]);
 return <div className={"lg-computer-intro"+(done?" is-desktop":"")}><div className="lg-computer-canvas" ref={host} aria-hidden={done?undefined:true}/><span className="sr-only" role="status">Opening education and capabilities on a retro computer.</span>{!done&&<button type="button" className="lg-computer-skip" onClick={()=>skipRef.current()}>Skip intro ↗︎</button>}</div>;
}
