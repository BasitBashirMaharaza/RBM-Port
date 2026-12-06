import thumbnails from './ipad-thumbnails.json';
// Keep first-screen artwork decoded, with remaining small previews queued ahead of media.
const images=new Map(),media=new Map(),fetched=new Set(),queue=[];let running=0,warmed=false,previewsWarmed=false;
function pump(){while(running<3&&queue.length){const job=queue.shift();running++;Promise.resolve().then(job).catch(()=>{}).finally(()=>{running--;pump();});}}
export const mobileCover=entry=>entry?.artwork?.['640']||entry?.cover;
export const thumbnailCover=entry=>{const source=mobileCover(entry);return thumbnails[source]||source;};
export function warmImage(src,urgent=false){
 if(!src)return Promise.resolve();const cached=images.get(src);if(cached){if(urgent){if(cached.image)cached.image.fetchPriority='high';if(!cached.started){const index=queue.indexOf(cached.run);if(index>=0)queue.splice(index,1);cached.run();}}return cached.promise;}
 const record={started:false,image:null,run:null,promise:null};let resolve;record.promise=new Promise(done=>{resolve=done;});
 record.run=()=>{if(record.started)return record.promise;record.started=true;return new Promise(done=>{const image=new Image();record.image=image;image.decoding='async';image.fetchPriority=urgent?'high':'low';const finish=()=>{image.onload=image.onerror=null;resolve();done();};image.onload=()=>image.decode().catch(()=>{}).then(finish);image.onerror=()=>{images.delete(src);finish();};image.src=src;});};
 images.set(src,record);if(urgent)record.run();else{queue.push(record.run);pump();}return record.promise;
}
export function preparedMedia(src,kind='audio'){
 if(!src)return null;if(!media.has(src)){const node=document.createElement(kind);node.src=src;node.preload='auto';if(kind==='video'){node.playsInline=true;node.setAttribute('playsinline','');}media.set(src,node);node.load();}return media.get(src);
}
function fetchAsset(src){if(!src||fetched.has(src))return;fetched.add(src);queue.push(()=>fetch(src,{cache:'force-cache',priority:'low'}).then(response=>{if(!response.ok)fetched.delete(src);return response.ok?response.blob():null;}).catch(()=>fetched.delete(src)));pump();}
export function warmAppPreviews(books){if(previewsWarmed)return;previewsWarmed=true;for(const book of books){for(const entry of book.entries.slice(0,6))warmImage(thumbnailCover(entry));if(book.id==='cinema')warmImage(thumbnailCover(book.entries.at(-1)));}}
export function warmCollections(books){if(warmed)return;warmed=true;warmAppPreviews(books);for(const book of books)for(const entry of book.entries)fetchAsset(thumbnailCover(entry));const song=books.find(book=>book.id==='music')?.entries[0];if(song?.preview)fetchAsset(song.preview);}
export function warmBook(book){if(!book)return;book.entries.slice(0,6).forEach(entry=>warmImage(thumbnailCover(entry),true));book.entries.slice(6).forEach(entry=>warmImage(thumbnailCover(entry)));const first=book.entries[0];if(first?.preview)preparedMedia(first.preview,'audio');}
export function warmEntry(entry){if(!entry)return;warmImage(mobileCover(entry),true);if(entry.preview)preparedMedia(entry.preview,'audio');if(entry.video)preparedMedia(entry.video,'video');}
