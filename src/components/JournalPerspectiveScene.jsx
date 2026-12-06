import {useEffect,useId,useRef,useState} from 'react';

const journalVisitors=[{x:199,y:546,h:12,dx:64,dy:-58,delay:0},{x:205,y:546,h:9,dx:60,dy:-56,delay:2},{x:278,y:545,h:12,dx:-15,dy:-58,delay:1},{x:283,y:545,h:13,dx:-19,dy:-55,delay:3}];
function VisitorShape({person}){const {x,y,h}=person;return <g transform={`translate(${x} ${y}) scale(${h/12})`}><circle cy="-10.8" r="1.5"/><path d="M-1.1-9.4H1.1L2.2-5.8 1.3-5.3.8-7V-3.7l.9 3.7H.4L-.2-3.2-1 0h-1.1l.8-4.2V-7l-.9 2-1-.5Z"/></g>;}
const journalCars=[{x:162,y:551,w:20,h:11,dx:62,dy:1,duration:34},{x:235,y:554,w:29,h:14,dx:72,dy:2,duration:40}];
function CarShape({car}){return <path d={`M${car.x-car.w*.53} ${car.y-car.h*.55}l${car.w*.21} -1 ${car.w*.11} -${car.h*.42}h${car.w*.36}l${car.w*.13} ${car.h*.42} ${car.w*.24} 2v${car.h*.36}l-${car.w*.15} 1 -.5 2h-${car.w*.15}l-.7 -2h-${car.w*.36}l-.6 2h-${car.w*.15}l-.6 -2 -${car.w*.12} -1Z`}/>;}
function LiveWalker({person}){return <g className="journal-walking-visitor" transform={`translate(${person.x} ${person.y})`}><g>
 <animateTransform attributeName="transform" type="translate" values={`0 0;${person.dx*.45} ${person.dy*.45};${person.dx} ${person.dy};${person.dx} ${person.dy}`} keyTimes="0;.45;.92;1" dur="20s" begin={person.delay+'s'} repeatCount="indefinite"/>
 <g><animateTransform attributeName="transform" type="scale" values={`${person.h/12};${person.h/12*.75};${person.h/12*.38};${person.h/12*.38}`} keyTimes="0;.45;.92;1" dur="20s" begin={person.delay+'s'} repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;1;0;0" keyTimes="0;.78;.91;.97;1" dur="20s" begin={person.delay+'s'} repeatCount="indefinite"/>
 <g fill="#e9e8e4" stroke="#e9e8e4" strokeWidth=".8" strokeLinecap="round"><circle cy="-10.8" r="1.2" stroke="none"/><path d="M-.9-9.2H.9L1.1-5H-1.1Z" stroke="none"/>
 <g transform="translate(0 -5)">{[-1,1].map((side)=><g key={side}><animateTransform attributeName="transform" type="rotate" values={`${side*19};${-side*19};${side*19}`} dur=".8s" repeatCount="indefinite"/><path d={`M${side*.45} 0v2.4l${side*.5} 2.5`} fill="none"/></g>)}</g>
 <g transform="translate(0 -8.5)">{[-1,1].map((side)=><g key={side}><animateTransform attributeName="transform" type="rotate" values={`${-side*15};${side*15};${-side*15}`} dur=".8s" repeatCount="indefinite"/><path d={`M${side*.9} 0l${side*.55} 2.2 .1 1.8`} fill="none"/></g>)}</g>
 </g></g></g></g>;}
export default function PerspectiveScene({wallpaper=false,active=true}) {
  const sceneRef=useRef(null),figureId=useId().replaceAll(':',''),[reduce,setReduce]=useState(()=>matchMedia('(prefers-reduced-motion:reduce)').matches);
  useEffect(()=>{const media=matchMedia('(prefers-reduced-motion:reduce)'),change=()=>setReduce(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
  useEffect(()=>{if(!wallpaper)return;const node=sceneRef.current;let visible=true;const sync=()=>{const paused=!active||!visible||document.hidden;node.dataset.paused=String(paused);node.querySelectorAll('svg').forEach(svg=>paused?svg.pauseAnimations():svg.unpauseAnimations());};const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});observer.observe(node);document.addEventListener('visibilitychange',sync);sync();return()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);};},[wallpaper,active]);
  return (
    <div ref={sceneRef} className={"journal-weather-study"+(wallpaper?" journal-wallpaper-scene":"")} role="img" aria-label="Hand-drawn architectural study with drifting clouds, a complete sun and birds flying toward it">
      <p className="weather-study-caption">A little sunshine. A wider perspective.</p>
      <svg className="weather-study-sky" viewBox="0 0 526 300" fill="none" aria-hidden="true">
        <g className="weather-sun" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="380" cy="137" r="35" />
          <g className="weather-sun-rays">
            {Array.from({length:12},(_,index)=>{const angle=index*Math.PI/6;return <line key={index} x1={380+Math.sin(angle)*47} y1={137-Math.cos(angle)*47} x2={380+Math.sin(angle)*61} y2={137-Math.cos(angle)*61}/>;})}
          </g>
        </g>
        <path className="weather-cloud weather-cloud-near" d="M278 177c-13-13-1-38 16-40 14-3 25 3 31 16 8-13 20-10 24 0 7-16 20-17 25-2 9-16 29-15 37 1 10 20-1 32-18 32h-91c-10 3-19 1-24-7Z" />
        <path className="weather-cloud weather-cloud-far" d="M35 220c-3-17 15-33 29-22l8 9c6-10 16-9 22-1 11-16 29-11 30 6 3 13-4 17-13 17H48c-7 3-11-2-13-9Z" />
        <path className="weather-cloud weather-cloud-middle" d="M172 87c-8-13 1-29 14-29 9 0 15 4 18 11 7-8 16-6 20 1 8-11 21-7 23 5 3 10-3 16-14 16h-43c-8 2-14 1-18-4Z" />
        <path className="weather-cloud weather-cloud-low" d="M345 251c-7-11 2-24 12-24 8 0 14 4 17 10 6-7 14-6 18 0 8-9 20-5 21 5 2 9-4 13-12 13h-41c-7 1-12 0-15-4Z" />
        <path className="weather-cloud weather-cloud-wisp" d="M66 125c-5-8 1-19 10-18 6 0 10 3 12 7 5-5 11-4 14 1 6-8 15-5 17 3 1 7-3 11-10 11H79c-6 1-10 0-13-4Z" />
        <g className="weather-birds" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          {[{x:86,y:187,delay:'0s',scale:1},{x:112,y:209,delay:'-6s',scale:.8},{x:62,y:219,delay:'-12s',scale:.65}].map((bird,index)=><g key={index} className="weather-bird-flight" style={{'--bird-delay':bird.delay}}><g transform={`translate(${bird.x} ${bird.y}) scale(${bird.scale})`}><path className="weather-bird-wing wing-left" d="M0 0Q-7-9-14-5"/><path className="weather-bird-wing wing-right" d="M0 0Q6-9 13-7"/></g></g>)}
        </g>
      </svg>
      <div className="weather-study-building" aria-hidden="true">
        <svg viewBox="0 300 526 288" fill="none">
          <defs><mask id={figureId+'-scene'} maskUnits="userSpaceOnUse" x="0" y="300" width="526" height="288"><rect x="0" y="300" width="526" height="288" fill="white"/><g fill="black">{journalVisitors.map((person,i)=><VisitorShape key={i} person={person}/>)}{journalCars.map((car,i)=><CarShape key={'car-'+i} car={car}/>)}</g></mask>{journalVisitors.map((person,i)=><clipPath id={figureId+'-person-'+i} key={i}><VisitorShape person={person}/></clipPath>)}{journalCars.map((car,i)=><clipPath id={figureId+'-car-'+i} key={i}><CarShape car={car}/></clipPath>)}</defs>
          <image href="/journal/architectural-reference.png" width="526" height="619" mask={!reduce?`url(#${figureId}-scene)`:undefined}/>
          {!reduce&&journalVisitors.map((person,i)=><LiveWalker key={i} person={person}/>)}
          {!reduce&&journalCars.map((car,i)=><g key={i} className="journal-driving-car"><animateTransform attributeName="transform" type="translate" values={`0 0;${car.dx} ${car.dy};${car.dx} ${car.dy}`} keyTimes="0;.95;1" dur={car.duration+'s'} repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;1;0;0" keyTimes="0;.1;.88;.97;1" dur={car.duration+'s'} repeatCount="indefinite"/><g clipPath={`url(#${figureId}-car-${i})`}><image href="/journal/architectural-reference.png" width="526" height="619"/></g></g>)}
        </svg>
        <svg className="weather-building-light" viewBox="0 0 526 288" fill="none">
          <path className="building-ink-trace" d="M27 242h471M150 230l44-25h131l48 25M235 135v-53q27-37 53 0v53M45 231v-91h74m291 91v-91h72" />
          <g className="building-window-light"><path d="M248 162v16m14-16v16m14-16v16M139 182v11m13-11v11m221-11v11m13-11v11" /></g>
        </svg>
      </div>
      <span className="weather-study-footnote">A pause between the pages.</span>
    </div>
  );
}

