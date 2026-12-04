import {createPortal} from 'react-dom';
import useRobotCarry from './useRobotCarry.js';
import RobotDisplayText from './RobotDisplayText.jsx';
import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import IntroPoster from '../IntroPoster.jsx';
import useHeroRobotMotion from './useHeroRobotMotion.js';
import RobotQuoteDialog from './RobotQuoteDialog.jsx';
import {createHeroRobotSound} from './heroRobotSound.js';
import {nextRobotThought} from './robotThoughts.js';
import './hero-companion.css';
import './robot-conversation.css';

export default function HeroCompanion(){
 const enteredAt=useRef(performance.now()),root=useRef(null),hand=useRef(null),canvas=useRef(null),engine=useRef(null),audio=useRef(null),interaction=useRef(null),greeted=useRef(false),previousQuote=useRef(null);
 const [ready,setReady]=useState(false),[conversation,setConversation]=useState(''),[videoRequest,setVideoRequest]=useState(0),[quote,setQuote]=useState(null),[buddyStage,setBuddyStage]=useState('calling');
 useEffect(()=>{
  let alive=true,scene,timer;
  const titleWindow=new Promise(resolve=>{timer=setTimeout(resolve,1100);});
  Promise.all([import('./heroRobotScene.js'),titleWindow]).then(async([{createHeroRobot}])=>{
   if(!alive)return;
   scene=await createHeroRobot(canvas.current);if(!alive){scene.dispose();return;}
   engine.current=scene;setReady(true);
  }).catch(()=>{if(alive)root.current.dataset.failed='true';});
  return()=>{alive=false;clearTimeout(timer);engine.current=null;scene?.dispose();};
 },[]);
 useEffect(()=>{
  const sound=createHeroRobotSound();audio.current=sound;
  const unlock=()=>sound.unlock();document.addEventListener('pointerdown',unlock,{passive:true});document.addEventListener('keydown',unlock);
  return()=>{audio.current=null;document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock);sound.dispose();};
 },[]);
 const pickedUp=useCallback(()=>setConversation(''),[]);
 useHeroRobotMotion({ready,root,hand,engine,audio,interaction,enteredAt});
 useRobotCarry({ready,root,hand,interaction,onPickUp:pickedUp});
 useLayoutEffect(()=>{
  if(!conversation)return;const align=()=>{const rect=root.current.getBoundingClientRect(),width=innerWidth<=600?208:228,left=Math.max(12-rect.left,Math.min((rect.width-width)/2,innerWidth-12-width-rect.left));root.current.style.setProperty('--robot-chat-left',left+'px');root.current.style.setProperty('--robot-chat-tail',Math.max(12,Math.min(width-20,rect.width/2-left))+'px');const bubble=root.current.querySelector('.hero-robot-chat');root.current.toggleAttribute('data-chat-below',rect.top-(bubble?.offsetHeight||200)-8<12);};align();window.addEventListener('resize',align);return()=>window.removeEventListener('resize',align);
 },[conversation]);
 const talk=()=>{if(quote||conversation==='buddy')return;const sound=audio.current,activated=sound?.unlock();if(activated?.then)activated.then(()=>sound?.play('click'));else sound?.play('click');if(!greeted.current){greeted.current=true;setConversation('hello');}else setConversation('options');};
 const dismiss=()=>{setConversation('');root.current?.querySelector('.intro-poster')?.focus({preventScroll:true});};
 useEffect(()=>{
  if(!conversation||quote)return;
  const outside=event=>{if(!root.current?.contains(event.target))setConversation('');};
  const escape=event=>{if(event.key==='Escape')setConversation('');};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
 },[conversation,quote]);
 const project=useCallback((value,surface)=>engine.current?.setProjection(value,surface),[]);
 const projectionFrame=useCallback(()=>engine.current?.getProjectionFrame(),[]);
 const showQuote=()=>setConversation('projecting');
 useEffect(()=>{
  if(conversation!=='projecting'||quote)return;
  let frame=0,alive=true;
  const present=()=>{if(!alive)return;if(interaction.current?.getState().phase!=='resting'){frame=requestAnimationFrame(present);return;}
   const rect=canvas.current.getBoundingClientRect(),text=nextRobotThought(previousQuote.current);previousQuote.current=text;
   setQuote({text,origin:engine.current?.getEyeOrigin()||{x:rect.left+rect.width*.5,y:rect.top+rect.height*.46}});
  };frame=requestAnimationFrame(present);
  return()=>{alive=false;cancelAnimationFrame(frame);};
 },[conversation,quote]);
 useEffect(()=>{
  if(conversation!=='buddy')return;
  let alive=true,frame=0,launched=false;const id=Symbol('robot-buddy'),started=performance.now();
  setBuddyStage('calling');
  const finish=()=>{if(!alive)return;engine.current?.setBuddyPose('');setConversation('');};
  const launch=()=>{
   if(!alive)return;
   if(performance.now()-started>10000){finish();return;}
   if(interaction.current?.getState().phase!=='resting'){frame=requestAnimationFrame(launch);return;}
   launched=true;engine.current?.setBuddyPose('welcoming');interaction.current?.attention();
   window.dispatchEvent(new CustomEvent('portfolio:robot-buddy',{detail:{id,getPoint:()=>engine.current?.getHandOrigin(),onStage:stage=>{
    if(!alive)return;setBuddyStage(stage);engine.current?.setBuddyPose(stage==='visiting'?'dancing':stage==='returning'?'goodbye':'welcoming');interaction.current?.attention();
   },onFinish:finish}}));
  };frame=requestAnimationFrame(launch);
  return()=>{alive=false;cancelAnimationFrame(frame);engine.current?.setBuddyPose('');if(launched)window.dispatchEvent(new CustomEvent('portfolio:robot-buddy-cancel',{detail:{id}}));};
 },[conversation==='buddy']);
 const bubble=conversation&&conversation!=='projecting'?<span className="hero-robot-chat" role={conversation==='hello'?'status':'group'} aria-label={conversation==='options'?'Choose a little adventure':undefined}>
  <button className="hero-chat-dismiss" type="button" aria-label="Dismiss robot chat" onClick={dismiss}>×</button>
  <span className="hero-chat-identity"><svg viewBox="0 0 36 28" fill="none" aria-hidden="true"><path d="M8 5V2h20v3M4 11H2v9h2m28-9h2v9h-2M9 5h18a5 5 0 0 1 5 5v12a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V10a5 5 0 0 1 5-5Z"/><rect x="9" y="11" width="18" height="9" rx="4"/><path d="M14 14v3m8-3v3"/></svg><small>YOUR LITTLE COMPANION</small></span>
  <span className="hero-chat-readout">
  {conversation==='buddy'?<><strong><RobotDisplayText key={buddyStage}>{buddyStage==='visiting'?'My favourite little buddy!':buddyStage==='returning'?'See you soon, little friend.':'Calling my buddy…'}</RobotDisplayText></strong><span role="status" aria-live="polite">{buddyStage==='visiting'?'Five seconds. Two very happy friends.':buddyStage==='returning'?'A little wave, until our next adventure.':'A tiny friend is on the way.'}</span></>:conversation==='hello'?<><strong><RobotDisplayText>Boop. Human detected.</RobotDisplayText></strong><span>I guard these letters. Mostly from myself.<br/>Tap again for a tiny adventure.</span></>:<><strong><RobotDisplayText>Choose your side quest.</RobotDisplayText></strong><span>A tiny cinema trip, a little wisdom, or a visit from my buddy?</span><div className="hero-chat-choices"><button type="button" onClick={()=>{setConversation('');setVideoRequest(value=>value+1);}}>Watch intro <i aria-hidden="true">↗</i></button><button type="button" onClick={showQuote}>A little quote <i aria-hidden="true">✧</i></button><button className="hero-call-buddy" type="button" onClick={()=>setConversation('buddy')}>Call my buddy <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 14c4 1 6-1 6-4 0-4 5-5 7-2l4-1-3 4c-1 6-7 9-13 6m6-4L5 6"/></svg></button></div></>}
  </span>
 </span>:null;
 return <div ref={root} className="hero-companion" data-ready={ready} data-phase="waiting" data-mood="curious" data-conversation={conversation}>
  <IntroPoster heroMode onHeroClick={talk} heroBubble={bubble} videoRequest={videoRequest} heroExpanded={Boolean(conversation)} character={<canvas ref={canvas} className="hero-robot-canvas" aria-hidden="true"/>}/>
  <svg className="hero-hold-progress" viewBox="0 0 76 76" fill="none" aria-hidden="true"><circle cx="38" cy="38" r="35" pathLength="1"/></svg>
  {createPortal(<span ref={hand} className="robot-carry-cursor" aria-hidden="true"><svg viewBox="0 0 32 36" fill="none"><defs><linearGradient id="robot-carry-glove" x1="5" y1="5" x2="27" y2="32" gradientUnits="userSpaceOnUse"><stop stopColor="#f4f6f8"/><stop offset="1" stopColor="#a8b4bf"/></linearGradient></defs><path d="M9 19V8a2 2 0 0 1 4 0v8V5a2 2 0 0 1 4 0v11V7a2 2 0 0 1 4 0v10v-6a2 2 0 0 1 4 0v12c0 6-3 9-9 9-4 0-6-2-8-5l-5-7c-2-3 1-6 4-3l2 2Z" fill="url(#robot-carry-glove)" stroke="#56636e" strokeWidth="1.2" strokeLinejoin="round"/><path d="M12 20v4m5-5v5m5-4v4" stroke="#7f8e9b" strokeLinecap="round"/></svg></span>,document.body)}
  {quote&&<RobotQuoteDialog quote={quote.text} origin={quote.origin} onProjection={project} getProjectionFrame={projectionFrame} onClose={()=>{setQuote(null);setConversation('options');requestAnimationFrame(()=>root.current?.querySelector('.intro-poster')?.focus({preventScroll:true}));}}/>}
 </div>;
}
