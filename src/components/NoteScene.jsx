import {useId} from 'react';

export default function NoteScene({index}){
 const key=useId().replace(/:/g,'');
 const haze=key+'-haze',sky=key+'-sky';
 return <svg className={'space-note-scene scene-'+index} viewBox='0 0 400 240' preserveAspectRatio='xMidYMid slice' aria-hidden='true'>
  <defs><linearGradient id={sky} x2='0' y2='1'><stop stopColor='var(--scene-sky)'/><stop offset='1' stopColor='var(--scene-earth)'/></linearGradient><radialGradient id={haze}><stop stopColor='var(--scene-light)' stopOpacity='.65'/><stop offset='1' stopColor='var(--scene-light)' stopOpacity='0'/></radialGradient></defs>
  <rect width='400' height='240' fill={'url(#'+sky+')'}/>
  {index===0&&<>
   <circle cx='304' cy='40' r='92' fill={'url(#'+haze+')'}/>
   <path d='M95 142 154 71l35 33 57-72 26 33 45-54 36 55 47-33v207H80Z' fill='var(--scene-far)'/>
   <path d='m223 63 23-31 13 17-12-4-9 15-3-8Zm65-18 29-34 22 34-20-12-12 13-2-12Z' fill='var(--scene-snow)' opacity='.8'/>
   <path d='m92 173 93-66 39 26 54-53 38 42 37-34 47 45v107H75Z' fill='var(--scene-mid)'/>
   <path d='M71 208c105-82 159-29 205-66 44-35 78-12 124-38v136H71Z' fill='var(--scene-near)'/>
   <g className='scene-mist' fill='var(--scene-light)' opacity='.22'><path d='M90 139c84-30 158-6 255-33-22 31-120 38-255 33Z'/><path d='M151 179c50-26 129-7 223-29-37 27-105 39-223 29Z'/></g>
   <g fill='var(--scene-pine)'>{[[324,79,1],[351,101,.85],[376,58,1.35],[300,124,.7],[273,145,.5]].map(([x,y,k],i)=><g key={i} transform={`translate(${x} ${y}) scale(${k})`}><path d='m0 0-12 23h6l-14 20h11l-16 24H25L9 43h11L6 23h6Z'/><path d='M-2 55h4v27h-4Z'/></g>)}</g>
   <path d='m268 214 24-34 29 34Z' fill='#c2a368'/><path d='m292 180 9 34h-20Z' fill='#e2c78b'/><path d='m292 185 4 29h-9Z' fill='#695b36'/><path d='M251 220h83' stroke='var(--scene-light)' strokeOpacity='.3'/>
  </>}
  {index===1&&<>
   <path className='scene-ribbon' d='M0 205c87-73 139 44 236-9s130-33 175-46v90H0Z' fill='var(--scene-mid)' opacity='.65'/>
   <path d='M0 223c117-57 156 23 278-17s88-17 122-17v51H0Z' fill='var(--scene-near)' opacity='.65'/>
   <g className='scene-record' transform='translate(335 66)'><circle r='81' fill='var(--scene-pine)'/>{Array.from({length:13},(_,i)=><circle key={i} r={25+i*4} fill='none' stroke='var(--scene-light)' strokeWidth='.8' opacity='.25'/>)}<circle r='22' fill='var(--scene-mid)'/><circle r='3' fill='var(--scene-light)'/><path d='M-77-14 76 17M-74-20 79 10' stroke='var(--scene-snow)' strokeWidth='7' opacity='.1'/></g>
   <g className='scene-sound' fill='none' stroke='var(--scene-light)' opacity='.4'>{[0,9,18].map(n=><path key={n} d={`M104 ${88+n}c30-40 39 26 68-1s25 20 55-7 30 7 53-3`}/>)}</g>
  </>}
  {index===2&&<>
   <path d='M218 0h182v240H197c35-73-8-160 21-240Z' fill='var(--scene-near)' opacity='.65'/>
   <g fill='none' stroke='var(--scene-mid)' strokeWidth='13' opacity='.65'><path d='M230-10c20 53 98 36 166 99'/><path d='M253-15c34 50 75 40 147 74'/></g>
   <path className='scene-projector-light' d='m333 211-175-35v64l175-15Z' fill='var(--scene-light)' opacity='.22'/>
   <g transform='translate(326 183)' fill='var(--scene-pine)' stroke='var(--scene-light)' strokeWidth='1.5'><circle cx='-3' cy='-7' r='16'/><circle cx='31' cy='-7' r='16'/><rect x='-13' y='11' width='56' height='28' rx='3'/><path d='m-13 17-15-5v23l15-5M6 39l-8 18m23-18 8 18'/> <g fill='none'>{[-3,31].map(x=><g key={x}><circle cx={x} cy='-7' r='11'/><path d={`M${x-8}-7h16m-8-8v16`}/></g>)}</g></g>
   <path d='M202-7c28 44 89 31 198 101M215-22c27 43 90 31 197 103' fill='none' stroke='var(--scene-light)' strokeOpacity='.34' strokeWidth='2'/>
   <path d='M204-6c30 43 89 31 198 101' fill='none' stroke='var(--scene-light)' strokeOpacity='.5' strokeWidth='4' strokeDasharray='3 8'/>
  </>}
  {index===3&&<>
   <circle cx='306' cy='53' r='91' fill={'url(#'+haze+')'}/>
   <g fill='var(--scene-light)' opacity='.33'><path d='M192 46c12-15 27-10 32-4 8-22 35-13 39-1 15-5 25 2 31 9H184Z'/><path d='M272 64c11-16 27-7 31-3 7-16 29-9 32 0 18-9 31 3 36 10H264Z'/></g>
   <path d='m80 180 72-67 47 27 63-64 66 48 43-31 29 27v120H80Z' fill='var(--scene-far)'/>
   <path d='m114 209 85-72 65 28 56-68 80 30v113H90Z' fill='var(--scene-mid)'/>
   <path d='M160 240c50-38 100-24 140-55s67-12 100-23v78Z' fill='var(--scene-near)'/>
   <g fill='var(--scene-pine)'><path d='M316 113V79h8v34h13V70h9v43h13V83h8v40h-56Z'/><path d='M337 75c0-15 9-15 9 0h-3c0-9-3-9-3 0Zm0-6h9V53h-9Z'/><path d='M341 53V38l16 4-16 5Z'/></g>
   <g className='scene-fireflies' fill='var(--scene-light)'>{[[254,193],[317,166],[365,208],[334,133],[289,220],[386,154]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r='2'/><path d={`M${x-3} ${y}h6m-3-3v6`} stroke='var(--scene-light)' opacity='.5'/></g>)}</g>
  </>}
  {index===4&&<>
   <path className='scene-ribbon' d='M2 186c84-72 111 46 215-10s124 51 183-40v104H0Z' fill='var(--scene-mid)' opacity='.5'/>
   <g transform='rotate(-15 261 124)' fill='none' stroke='var(--scene-light)' strokeWidth='1' opacity='.5'><ellipse cx='261' cy='124' rx='125' ry='56'/><ellipse cx='261' cy='124' rx='99' ry='78' transform='rotate(25 261 124)'/></g>
   <g className='scene-connections' fill='var(--scene-light)'><circle cx='143' cy='170' r='4'/><circle cx='337' cy='64' r='4'/><circle cx='362' cy='145' r='4'/></g>
  </>}
 </svg>;
}
