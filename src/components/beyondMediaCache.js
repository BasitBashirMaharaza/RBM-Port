// Mobile collection assets are warmed before a note is opened, with bounded work.
const images=new Map(),media=new Map(),fetched=new Map();
const queue=[];let running=0;
const phone=()=>matchMedia('(max-width:700px)').matches;
function pump(){while(running<3&&queue.length){const job=queue.shift();running++;job().catch(()=>{}).finally(()=>{running--;pump()})}}
export function warmImage(src,urgent=false){
 if(!src)return Promise.resolve();
 if(images.has(src))return images.get(src);
 const task=new Promise(resolve=>{const run=()=>new Promise(done=>{const image=new Image();image.decoding='async';image.fetchPriority=urgent?'high':'low';const finish=()=>{image.onload=null;image.onerror=null;resolve();done()};image.onload=()=>image.decode().catch(()=>{}).then(finish);image.onerror=()=>{images.delete(src);finish()};image.src=src;});if(urgent)run();else{queue.push(run);pump()}});
 images.set(src,task);return task;
}
export function mobileCover(entry){return entry.artwork?.['640']||entry.cover}
export function preparedMedia(src,kind='audio'){
 if(!src)return null;
 if(!media.has(src)){const node=document.createElement(kind);node.src=src;node.preload='auto';if(kind==='video'){node.playsInline=true;node.setAttribute('playsinline','')}media.set(src,node);node.load()}
 return media.get(src);
}
function fetchAsset(src){if(!src||fetched.has(src))return;const job=()=>fetch(src,{cache:'force-cache',priority:'low'}).then(r=>r.ok?r.arrayBuffer():null);fetched.set(src,true);queue.push(job);pump()}
function queueMedia(src,kind){if(!src||media.has(src))return;queue.push(async()=>{await fetch(src,{cache:'force-cache',priority:'low'}).then(r=>r.ok?r.arrayBuffer():null);return new Promise(resolve=>{const node=preparedMedia(src,kind);if(node.readyState>=2){resolve();return}const finish=()=>{clearTimeout(timer);node.removeEventListener('loadeddata',finish);node.removeEventListener('error',finish);resolve()};const timer=setTimeout(finish,8000);node.addEventListener('loadeddata',finish,{once:true});node.addEventListener('error',finish,{once:true})})});pump()}
let warmed=false;
export function warmCollections(books){
 if(!phone()||warmed)return;warmed=true;
 // Ready the first fan faces in every collection before filling the rest of the cache.
 for(const book of books){const first=book.id==='music'?[0,2,4]:[0,1,book.entries.length-1];for(const index of first){const entry=book.entries[index];if(entry)warmImage(mobileCover(entry))}}
 const song=books.find(b=>b.id==='music')?.entries[0],film=books.find(b=>b.id==='trails')?.entries.find(e=>e.video);if(song?.preview)queueMedia(song.preview,'audio');if(film?.video)queueMedia(film.video,'video');
 for(const book of books)for(const entry of book.entries){fetchAsset(mobileCover(entry));if(entry.poster)fetchAsset(entry.poster)}
 // Load playable media once and reuse those exact elements in the mobile previews.
 for(const book of books)for(const entry of book.entries){if(entry.preview)queueMedia(entry.preview,'audio');if(entry.video)queueMedia(entry.video,'video')}
}
export function warmBook(book){if(!phone())return;for(const entry of book.entries.slice(0,3)){warmImage(mobileCover(entry),true);if(entry.poster)warmImage(entry.poster)}for(const entry of book.entries)fetchAsset(mobileCover(entry));for(const entry of book.entries.slice(0,2)){if(entry.preview)preparedMedia(entry.preview,'audio');if(entry.video)preparedMedia(entry.video,'video')}}
export function warmEntry(entry){if(!phone())return;warmImage(entry.artwork?.['640']||entry.poster||entry.cover,true);if(entry.artwork?.['2000'])fetchAsset(entry.artwork['2000']);if(entry.preview)preparedMedia(entry.preview,'audio');if(entry.video)preparedMedia(entry.video,'video')}
