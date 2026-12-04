// The supplied recording is used only after the final sip returns an empty cup.
export function createEmptyTeaSound(){
 let context,buffer,pending,disposed=false,source;const abort=new AbortController();
 const bytes=fetch('/sounds/tea-finished.mp3',{signal:abort.signal}).then(r=>{if(!r.ok)throw Error('Tea audio unavailable');return r.arrayBuffer();}).catch(()=>null);
 const stop=()=>{if(source){try{source.stop();}catch{}source.disconnect();source=null;}};
 const enabled=()=>!disposed&&!document.hidden&&document.documentElement.dataset.sound!=='off';
 const prepare=()=>{if(!enabled())return;try{const Engine=window.AudioContext||window.webkitAudioContext;if(!Engine)return;context??=new Engine({latencyHint:'interactive'});context.resume().catch(()=>{});pending??=bytes.then(data=>data&&!disposed?context.decodeAudioData(data.slice(0)):null).then(data=>{if(!disposed)buffer=data;}).catch(()=>{});}catch{}};
 const play=()=>{if(!enabled()||!buffer||context?.state!=='running')return;stop();source=context.createBufferSource();source.buffer=buffer;const gain=context.createGain();gain.gain.value=.65;source.connect(gain).connect(context.destination);const playing=source;source.onended=()=>{playing.disconnect();gain.disconnect();if(source===playing)source=null;};source.start();};
 const visibility=()=>{if(document.hidden)stop();},muted=()=>{if(document.documentElement.dataset.sound==='off')stop();};
 document.addEventListener('visibilitychange',visibility);const observer=new MutationObserver(muted);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-sound']});
 return{prepare,play,stop,dispose:()=>{disposed=true;abort.abort();stop();observer.disconnect();document.removeEventListener('visibilitychange',visibility);context?.close().catch(()=>{});}};
}
