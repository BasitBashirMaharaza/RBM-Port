import {useRef} from 'react';

export default function ScrollWheel({page,total,onTurn,label}){
 const start=useRef(null);
 const turn=(direction)=>{if(total>1)onTurn(direction)};
 const down=(event)=>{
  start.current={y:event.clientY,moved:false};
  event.currentTarget.setPointerCapture(event.pointerId);
 };
 const move=(event)=>{
  if(!start.current)return;
  const delta=event.clientY-start.current.y;
  start.current.moved ||= Math.abs(delta)>5;
  event.currentTarget.style.setProperty('--wheel-drag',`${Math.max(-7,Math.min(7,delta*.28))}px`);
 };
 const up=(event)=>{
  if(!start.current)return;
  const delta=event.clientY-start.current.y;
  const moved=start.current.moved;
  start.current=null;
  event.currentTarget.style.removeProperty('--wheel-drag');
  if(Math.abs(delta)>16)turn(Math.sign(delta));
  else if(!moved){const bounds=event.currentTarget.getBoundingClientRect();turn(event.clientY>bounds.top+bounds.height/2?1:-1)}
 };
 const key=(event)=>{
  if(['ArrowDown','PageDown','ArrowRight'].includes(event.key)){event.preventDefault();turn(1)}
  if(['ArrowUp','PageUp','ArrowLeft'].includes(event.key)){event.preventDefault();turn(-1)}
 };
 return <div className="space-scroll-wheel" role="slider" tabIndex={total>1?0:-1} aria-label={label} aria-valuemin={1} aria-valuemax={total} aria-valuenow={page+1} aria-valuetext={`Page ${page+1} of ${total}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={event=>{start.current=null;event.currentTarget.style.removeProperty('--wheel-drag')}} onKeyDown={key} style={{'--page-progress':total>1?page/(total-1):0}}><span className="space-wheel-thumb" aria-hidden="true"><i/><i/><i/></span></div>;
}
