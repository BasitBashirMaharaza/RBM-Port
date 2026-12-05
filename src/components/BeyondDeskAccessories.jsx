import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createCalmingKeysSound} from './calmingKeysSound.js';

const WEATHER_URL='https://api.open-meteo.com/v1/forecast?latitude=33.73&longitude=75.15&current=temperature_2m,weather_code&timezone=Asia%2FKolkata';
const weatherName=code=>code===0?'Clear':code<=3?'Cloudy':code<=48?'Fog':code<=67?'Rain':code<=77?'Snow':code<=82?'Showers':code<=86?'Snow showers':'Thunderstorms';
const digits=value=>String(value).padStart(2,'0');

function DeskClock(){
 const [now,setNow]=useState(()=>new Date()),[expanded,setExpanded]=useState(false),[minutes,setMinutes]=useState(1),[deadline,setDeadline]=useState(null),[remaining,setRemaining]=useState(60),[alarm,setAlarm]=useState(false),[weather,setWeather]=useState(null),[weatherError,setWeatherError]=useState(false);
 const root=useRef(null),audio=useRef(null),tones=useRef([]),finished=useRef(false),running=deadline!==null;
 const silence=()=>{tones.current.forEach(node=>{try{node.stop();}catch{}});tones.current=[];setAlarm(false);};
 const unlockAudio=()=>{try{const Engine=window.AudioContext||window.webkitAudioContext;if(Engine){audio.current??=new Engine();audio.current.resume().catch(()=>{});}}catch{}};
 const ring=()=>{if(document.documentElement.dataset.sound==='off')return;const ctx=audio.current;if(!ctx||ctx.state!=='running')return;[0,.22,.48,1,1.22,1.48].forEach((delay,i)=>{const oscillator=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+delay;oscillator.type='sine';oscillator.frequency.value=[659.25,830.61,987.77][i%3];gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.055,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+.35);oscillator.connect(gain).connect(ctx.destination);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();tones.current=tones.current.filter(n=>n!==oscillator);};tones.current.push(oscillator);oscillator.start(start);oscillator.stop(start+.4);});};
 const tick=()=>setNow(new Date());
 useEffect(()=>{const timer=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick);tones.current.forEach(n=>{try{n.stop();}catch{}});audio.current?.close().catch(()=>{});};},[]);
 useEffect(()=>{if(deadline===null)return;const left=Math.max(0,Math.ceil((deadline-now.getTime())/1000));setRemaining(left);if(left===0&&!finished.current){finished.current=true;setDeadline(null);setAlarm(true);ring();}},[now,deadline]);
 useEffect(()=>{let disposed=false,refresh;const abort=new AbortController();const load=async()=>{try{const cached=JSON.parse(localStorage.getItem('bcv-weather-anantnag')||'null');if(cached&&Date.now()-cached.at<900000&&Number.isFinite(cached.value?.temperature_2m)){setWeather(cached.value);return;}}catch{}try{const response=await fetch(WEATHER_URL,{signal:abort.signal});if(!response.ok)throw Error('Weather unavailable');const data=await response.json();if(!Number.isFinite(data.current?.temperature_2m)||!Number.isFinite(data.current?.weather_code))throw Error('Invalid weather');if(!disposed){setWeather(data.current);setWeatherError(false);try{localStorage.setItem('bcv-weather-anantnag',JSON.stringify({at:Date.now(),value:data.current}));}catch{}}}catch(error){if(!disposed&&error.name!=='AbortError')setWeatherError(true);}};const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){load();refresh=setInterval(load,900000);observer.disconnect();}},{rootMargin:'700px'});observer.observe(root.current);return()=>{disposed=true;abort.abort();clearInterval(refresh);observer.disconnect();};},[]);
 const start=()=>{silence();unlockAudio();finished.current=false;const seconds=remaining>0?remaining:minutes*60;setRemaining(seconds);setDeadline(Date.now()+seconds*1000);};
 const reset=()=>{silence();setDeadline(null);finished.current=false;setRemaining(minutes*60);};
 const change=value=>{const next=Math.max(1,Math.min(20,Number(value)||1));setMinutes(next);if(!running)setRemaining(next*60);silence();};
 return <div ref={root} className="bcv-desk-clock" data-expanded={expanded} data-alarm={alarm}>
  <div className="bcv-clock-face">
   <span className="bcv-clock-metal" aria-hidden="true"/>
   {!expanded?<><button className="bcv-clock-glass bcv-clock-display-button" type="button" aria-label="Desk clock: time and weather"><span className="bcv-clock-eyebrow">LOCAL TIME</span><span className="bcv-clock-time">{now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false})}<small>{digits(now.getSeconds())}</small></span><span className="bcv-clock-date">{now.toLocaleDateString([],{weekday:'short',day:'numeric',month:'short'})}</span><span className="bcv-clock-weather">{weather?`${Math.round(weather.temperature_2m)}° · ${weatherName(weather.weather_code)}`:weatherError?'Weather unavailable':'Checking weather…'}<small>Anantnag</small></span></button><button className="bcv-clock-timer-shortcut" data-active={running||alarm} type="button" aria-label="Open focus timer" aria-controls="bcv-clock-controls" aria-expanded={false} title="Focus timer" onClick={()=>setExpanded(true)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="14" r="7.5"/><path d="M9 2h6m-3 0v4m6.8 1.3 1.4-1.4M12 10v4l2.5 1.5"/></svg></button></>:
   <div className="bcv-clock-glass"><div id="bcv-clock-controls" className="bcv-clock-controls"><div><strong>FOCUS TIMER</strong><button type="button" aria-label="Close clock controls" onClick={()=>setExpanded(false)}>‹</button></div><output aria-label="Time remaining">{digits(Math.floor(remaining/60))}:{digits(remaining%60)}</output><label><span>MINUTES</span><input aria-label="Timer minutes" type="number" min="1" max="20" step="1" value={minutes} disabled={running} onChange={e=>change(e.target.value)}/><span>1–20</span></label><div className="bcv-clock-actions">{running?<button type="button" onClick={()=>{setRemaining(Math.max(0,Math.ceil((deadline-Date.now())/1000)));setDeadline(null);}}>Pause</button>:<button type="button" onClick={start}>{remaining===0||remaining===minutes*60?'Start':'Resume'}</button>}<button type="button" onClick={reset}>Reset</button>{alarm&&<button type="button" onClick={silence}>Stop alarm</button>}</div></div></div>}
  </div>
  <a className="bcv-weather-credit" href="https://open-meteo.com/" target="_blank" rel="noreferrer" aria-label="Weather information by Open-Meteo">Open-Meteo</a>
  <span className="sr-only" role="status">{alarm?'Focus timer complete. Time for a little pause.':''}</span>
 </div>;
}

export function GlassesArt({className=''}){return <svg className={className} viewBox="0 0 420 170" fill="none" aria-hidden="true"><defs><linearGradient id="bcv-lens" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c7e4e9" stopOpacity=".12"/><stop offset=".4" stopColor="#758bd9" stopOpacity=".32"/><stop offset=".5" stopColor="#c2b2fa" stopOpacity=".1"/><stop offset=".8" stopColor="#8189d4" stopOpacity=".3"/><stop offset="1" stopColor="#b4ddd3" stopOpacity=".08"/></linearGradient><linearGradient id="bcv-frame" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#d8d4b8"/><stop offset=".5" stopColor="#6e746c"/><stop offset="1" stopColor="#c3c1aa"/></linearGradient></defs><path d="m34 68 11-39q3-7 13-5l108 21M386 68l-11-39q-3-7-13-5L254 45" stroke="#252e28" strokeWidth="9" strokeLinecap="round"/><path d="m34 68 11-39q3-7 13-5l108 21M386 68l-11-39q-3-7-13-5L254 45" stroke="url(#bcv-frame)" strokeWidth="3"/><path d="M32 66q67-24 146 0l-8 67q-2 14-20 15l-88-2q-22-1-24-18ZM242 66q67-24 146 0l-6 62q-2 18-24 18l-88 2q-18-1-20-15Z" fill="url(#bcv-lens)" stroke="url(#bcv-frame)" strokeWidth="4"/><path d="M179 77q30-18 62 0M14 65l21 2m350 0 21-2" stroke="url(#bcv-frame)" strokeWidth="5" strokeLinecap="round"/><path d="m55 80 57-9M264 80l57-9" stroke="#fff" strokeOpacity=".28" strokeWidth="2"/><path d="m186 91 5 16m38-16-5 16" stroke="#ddd8c7" strokeOpacity=".6" strokeWidth="7" strokeLinecap="round"/></svg>}

const calmKeyNames=['Soft bell','Warm bowl','Quiet rain','Wooden note','Air chime'];
function StressKeys(){
 const sound=useRef(null),[pressed,setPressed]=useState([]);
 useEffect(()=>{const engine=createCalmingKeysSound();sound.current=engine;const reset=()=>setPressed([]);window.addEventListener('blur',reset);document.addEventListener('visibilitychange',reset);return()=>{engine.dispose();sound.current=null;window.removeEventListener('blur',reset);document.removeEventListener('visibilitychange',reset);};},[]);
 const press=index=>{setPressed(old=>old.includes(index)?old:[...old,index]);sound.current?.play(index);},release=index=>setPressed(old=>old.filter(i=>i!==index));
 return <div className="bcv-stress-keys" role="group" aria-label="Five calming mechanical keys" data-pressed={pressed.join(',')}>
  {calmKeyNames.map((name,index)=><button key={name} type="button" className="bcv-calm-key" data-key={index} data-sound="silent" aria-label={`Play ${name.toLowerCase()}, key ${index+1}`} aria-pressed={pressed.includes(index)} style={{'--bcv-key-index':index,transform:`var(--bcv-key-${index}-matrix)`}} onPointerDown={e=>{if(e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);press(index);}} onPointerUp={e=>{release(index);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}} onPointerCancel={()=>release(index)} onLostPointerCapture={()=>release(index)} onKeyDown={e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();press(index);}}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release(index);}}} onBlur={()=>release(index)}><span aria-hidden="true">{index+1}</span></button>)}
 </div>;
}

export default function BeyondDeskAccessories({onWear,onRemove,glassesState}){
 const [open,setOpen]=useState(false);const caseRef=useRef(null);
 const wear=()=>{if(glassesState!=='idle')return;const rect=caseRef.current.querySelector('.bcv-case-glasses').getBoundingClientRect();onWear(rect);};
 useEffect(()=>{if(glassesState==='taking-off')setOpen(true);},[glassesState]);
 return <><div className="bcv-desk-objects"><DeskClock/><div ref={caseRef} className="bcv-specs-case" data-open={open} data-glasses={glassesState}>
  <div className="bcv-case-base" aria-hidden="true"><span className="bcv-case-lining"/></div>
  <button className="bcv-case-glasses" aria-label="Put on blue-light glasses" type="button" disabled={!open||glassesState!=='idle'} onClick={wear}><GlassesArt/></button>
  {open&&(glassesState==='wearing'||glassesState==='putting-on')&&<div className="bcv-case-return"><button type="button" className="bcv-case-remove" onClick={onRemove}>Remove glasses</button></div>}
  <button className="bcv-case-lid" type="button" aria-label={open?'Close glasses case':'Open glasses case'} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><span className="bcv-case-stitch"/><span className="bcv-case-emblem" aria-hidden="true">BB</span><span className="bcv-case-piping" aria-hidden="true"/></button>
  <span className="bcv-case-hint">{open?'Put on the glasses':'Open the case'}</span>
 </div><StressKeys/></div></>;
}

export function GlassesExperience({sectionRef,state,setState,origin,warm,setWarm}){
 const flight=useRef(null),animation=useRef(null),run=useRef(0);
 useLayoutEffect(()=>{if(state!=='putting-on'&&state!=='taking-off')return;const current=++run.current,node=flight.current,section=sectionRef.current;if(!node||!section||!origin)return;const rect=section.getBoundingClientRect(),target=node.getBoundingClientRect(),from=`translate(${origin.left+origin.width/2-(target.left+target.width/2)}px,${origin.top+origin.height/2-(target.top+target.height/2)}px) scale(${origin.width/target.width}) rotate(-5deg)`;const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const frames=state==='putting-on'?[{transform:from,opacity:1},{transform:'translate(0,0) scale(1)',opacity:1,offset:.65},{transform:'translate(0,0) scale(1.15)',opacity:0}]:[{transform:'translate(0,0) scale(1.15)',opacity:0},{transform:'translate(0,0) scale(1)',opacity:1,offset:.2},{transform:from,opacity:1}];
  const anim=node.animate(frames,{duration:reduced?1:760,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'});animation.current=anim;
  const warmth=setTimeout(()=>setWarm(state==='putting-on'),reduced?0:state==='putting-on'?350:80);
  anim.finished.then(()=>{if(run.current===current){setWarm(state==='putting-on');setState(state==='putting-on'?'wearing':'idle');}}).catch(()=>{});
  return()=>{run.current++;clearTimeout(warmth);anim.cancel();};
 },[state,origin,sectionRef,setState,setWarm]);
 return <><div className="bcv-warm-view" data-active={warm} aria-hidden="true"/>{(state==='putting-on'||state==='taking-off')&&<div ref={flight} className="bcv-glasses-flight"><GlassesArt/></div>}<span className="sr-only" role="status">{state==='wearing'?'Glasses on. Warm light enabled for Beyond the CV.':state==='idle'?'Glasses in their case.':''}</span></>;
}
