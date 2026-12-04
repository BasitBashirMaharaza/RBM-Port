import {useCallback,useEffect,useRef,useState} from 'react';
import LearningComputerIntro from './LearningComputerIntro.jsx';
import LearningDesktop from './LearningDesktop.jsx';
import WorkspaceAccessories from './WorkspaceAccessories.jsx';
import {unlockLearningSound,disposeLearningSound,preloadComputerSamples} from './learningSound.js';
import './learning-desktop.css';
import './learning-mobile.css';

export default function LearningGallery(props){
 const root=useRef(null),readyRef=useRef(false),[ready,setReady]=useState(false),[visible,setVisible]=useState(false),[screen,setScreen]=useState(null),[cycle,setCycle]=useState(0),[fileFocus,setFileFocus]=useState({active:false,direct:false}),[standby,setStandby]=useState(false),[keyboardView,setKeyboardView]=useState(false),[keyboardReturning,setKeyboardReturning]=useState(false),[notebookView,setNotebookView]=useState(false);
 const openKeyboard=useCallback(value=>{setKeyboardView(value);setKeyboardReturning(false)},[]);
 const updateScreen=useCallback(value=>{setScreen(value)},[]);
 useEffect(()=>{if(visible)preloadComputerSamples()},[visible]);
 useEffect(()=>{const section=root.current,view=event=>setNotebookView(event.detail.active);section.addEventListener('workspace:notebook-view',view);return()=>section.removeEventListener('workspace:notebook-view',view);},[]);
 readyRef.current=ready;
 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>{setVisible(entry.isIntersecting);if(!entry.isIntersecting&&readyRef.current){setKeyboardView(false);setKeyboardReturning(false)}},{threshold:[0,.1]});observer.observe(root.current);return()=>{observer.disconnect();disposeLearningSound()}},[]);
 return <section id='education' ref={root} className='learning-gallery-section learning-desktop-section' data-entrance={ready?'done':'booting'} data-notebook-view={notebookView?true:undefined} data-keyboard-view={keyboardView||keyboardReturning?true:undefined} data-reading={fileFocus.active&&ready?true:undefined} data-in-view={visible?true:undefined} aria-labelledby='learning-gallery-title' onPointerDownCapture={unlockLearningSound} onKeyDownCapture={unlockLearningSound}>
  <h2 id='learning-gallery-title' className='sr-only'>Education & capabilities</h2><span id='toolkit' className='ld-deep-link' aria-hidden='true'/>
  <div className={'ld-hardware-scene'+(fileFocus.active&&ready&&!keyboardView&&!keyboardReturning?' is-reading-file':'')+(fileFocus.direct?' is-direct':'')} style={screen?{'--hardware-origin-x':screen.left+screen.width/2+'px','--hardware-origin-y':screen.top+screen.height/2+'px','--hardware-zoom':Math.max(1,Math.min(2.2,root.current.clientWidth*.80/screen.width,root.current.clientHeight*.62/screen.height)),'--hardware-shift-x':root.current.clientWidth/2-screen.left-screen.width/2+'px','--hardware-shift-y':root.current.clientHeight*.46-screen.top-screen.height/2-(root.current.querySelector('.ld-hardware-scene')?.offsetTop||0)+'px'}:undefined}>
  <LearningComputerIntro key={cycle} sectionRef={root} standby={standby} keyboardView={keyboardView} onKeyboardOpen={openKeyboard} onCameraSettled={()=>setKeyboardReturning(false)} onScreenFrame={updateScreen} onComplete={()=>setReady(true)}/>
  <div className={'ld-computer-stage'+(screen?' is-physical':'')} style={screen?{left:screen.left,top:screen.top,width:screen.width,height:screen.height,'--physical-power-x':screen.powerX+'px','--physical-power-y':screen.powerY+'px','--physical-led-x':screen.ledX+'px','--physical-led-y':screen.ledY+'px'}:undefined} inert={!ready||keyboardView||keyboardReturning||notebookView}><LearningDesktop {...props} ready={ready} visible={visible} physical={!!screen} onFileFocus={setFileFocus} onStandbyChange={setStandby}/></div>
  <WorkspaceAccessories sectionRef={root} active={ready&&!keyboardView&&!keyboardReturning&&!fileFocus.active}/>
  </div>
  <div className='ld-section-header' inert={keyboardView||keyboardReturning||notebookView}><span>EDUCATION & CAPABILITIES</span><div><span>A desktop of things learned.</span><button type='button' className='ld-replay-intro' onClick={()=>{setReady(false);setScreen(null);setCycle(value=>value+1)}} aria-label='Replay computer opening'>↺ <span>Replay opening</span></button></div></div>
  <p className='ld-section-hint'><span className='ld-mouse-hint'>Click a file · Click a key for the keyboard view</span><span className='ld-touch-hint'>Tap a file or a keyboard key</span></p>
  {keyboardView&&<button type='button' className='ld-keyboard-return' onClick={()=>{root.current.querySelector('.lg-computer-canvas canvas')?.focus({preventScroll:true});setKeyboardReturning(true);setKeyboardView(false)}}>←︎ Back to computer</button>}
 </section>;
}
