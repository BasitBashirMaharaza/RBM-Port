import * as THREE from 'three';
import {createWorkspaceAccessories} from './workspaceAccessoriesScene.js';
import {learningKeyRows as keyRows} from './learningKeyboardLayout.js';
import {computerSound,stopLearningSound,computerStressSound} from './learningSound.js';
import {isLearningFramed} from './learningEntranceVisibility.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const quart=t=>t<.5?8*t**4:1-(-2*t+2)**4/2;

// Procedural CRT, keyboard and mouse: no external model/download dependency.
// Reference choreography: assembly → hold → CRT power → boot → screen dolly → handoff.
export function createComputerEntrance(host,onComplete,{onScreenFrame,onKeyboardOpen,onCameraSettled,instant=false}={}){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,host.clientWidth>600?2:1.5));renderer.shadowMap.enabled=host.clientWidth>600;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 host.append(renderer.domElement);host.dataset.phase='load';
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,200),root=new THREE.Group();scene.add(root);
 const hemi=new THREE.HemisphereLight(0xe8eef5,0x383129,2);scene.add(hemi);
 const key=new THREE.DirectionalLight(0xfff2dc,3.5);key.position.set(-7,12,12);scene.add(key);key.castShadow=host.clientWidth>600;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:10,bottom:-8,near:.5,far:42});key.shadow.bias=-.0003;key.shadow.normalBias=.035;key.shadow.intensity=.35;
 const rim=new THREE.DirectionalLight(0xb7cbea,2);rim.position.set(8,4,-5);scene.add(rim);
 const shell=new THREE.MeshStandardMaterial({color:0xc8c6b8,roughness:.48,metalness:.08});
 const edge=new THREE.MeshStandardMaterial({color:0x8b8c81,roughness:.65});
 const bezel=new THREE.MeshStandardMaterial({color:0x343734,roughness:.4});
 const black=new THREE.MeshStandardMaterial({color:0x111917,roughness:.22});
 const keycap=new THREE.MeshStandardMaterial({color:0xd9d8cc,roughness:.52});
 const toys=[],pulses=new Map();let toyFrame=0,hoverFrame=0,hoverPoint=null,toyPresses=0;
 const parts=[],resources=new Set([shell,edge,bezel,black,keycap,key.shadow]);
 function box(parent,w,h,d,r,mat,x,y,z){const geo=new RoundedBoxGeometry(w,h,d,3,r);resources.add(geo);const mesh=new THREE.Mesh(geo,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
 function part(start,from){const group=new THREE.Group();root.add(group);parts.push({group,start,from:new THREE.Vector3(...from)});return group;}
 const housing=part(.03,[0,6,-5]);
 box(housing,4.5,4.7,2.35,.17,shell,0,2.7,0);
 box(housing,4.16,4.1,.8,.25,edge,0,2.72,-1.37);
 box(housing,4.22,.18,2.28,.06,edge,0,.3,.04);
 // A real paper note on the right wall, with just its curled lip visible head-on.
 const thoughtCanvas=document.createElement('canvas');thoughtCanvas.width=1200;thoughtCanvas.height=1440;
 const thoughtInk=thoughtCanvas.getContext('2d');
 // Rich paper, generous lettering and saturated printed accents stay readable in either theme.
 thoughtInk.fillStyle='#f8edcf';thoughtInk.beginPath();thoughtInk.roundRect(18,18,1164,1404,72);thoughtInk.fill();
 thoughtInk.strokeStyle='#dcb47b';thoughtInk.lineWidth=5;thoughtInk.stroke();
 thoughtInk.fillStyle='#254b40';thoughtInk.beginPath();thoughtInk.roundRect(80,85,580,95,46);thoughtInk.fill();thoughtInk.fillStyle='#fff4d9';thoughtInk.font='600 36px Arial';thoughtInk.fillText('A SMALL REMINDER',125,147);
 thoughtInk.save();thoughtInk.translate(995,195);thoughtInk.rotate(.15);thoughtInk.fillStyle='#ec8465';thoughtInk.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?112:134;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?thoughtInk.lineTo(x,y):thoughtInk.moveTo(x,y);}thoughtInk.closePath();thoughtInk.fill();thoughtInk.font='88px "Segoe UI Emoji"';thoughtInk.textAlign='center';thoughtInk.fillText('☀️',0,30);thoughtInk.restore();
 thoughtInk.fillStyle='#193c32';thoughtInk.font='bold 112px Georgia';
 ['Stay curious.','Make useful','things.'].forEach((line,i)=>thoughtInk.fillText(line,90,400+i*143));
 thoughtInk.fillStyle='#b64b40';thoughtInk.font='italic bold 98px Georgia';thoughtInk.fillText('Leave a little room',90,900);thoughtInk.fillText('for wonder.',90,1022);
 thoughtInk.strokeStyle='#537fac';thoughtInk.lineWidth=14;thoughtInk.lineCap='round';thoughtInk.beginPath();thoughtInk.moveTo(95,1085);thoughtInk.bezierCurveTo(350,1068,650,1090,890,1075);thoughtInk.stroke();
 thoughtInk.font='90px "Segoe UI Emoji"';thoughtInk.fillText('🌿',975,1110);thoughtInk.fillText('✨',930,1290);
 thoughtInk.fillStyle='#345245';thoughtInk.font='600 38px Arial';thoughtInk.fillText('A THOUGHT I KEEP CLOSE',90,1240);thoughtInk.font='italic 40px Georgia';thoughtInk.fillText('curiosity • care • a little joy',90,1310);
 // Small lifted corner, drawn into the texture as well as the curved paper mesh.
 const fold=thoughtInk.createLinearGradient(1090,20,1170,120);fold.addColorStop(0,'#dcbf91');fold.addColorStop(1,'#fff7e6');thoughtInk.fillStyle=fold;thoughtInk.beginPath();thoughtInk.moveTo(1070,20);thoughtInk.lineTo(1180,130);thoughtInk.lineTo(1070,105);thoughtInk.closePath();thoughtInk.fill();
 const thoughtTexture=new THREE.CanvasTexture(thoughtCanvas);thoughtTexture.colorSpace=THREE.SRGBColorSpace;thoughtTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());resources.add(thoughtTexture);
 const thoughtMaterial=new THREE.MeshBasicMaterial({map:thoughtTexture,transparent:true,alphaTest:.1,toneMapped:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});resources.add(thoughtMaterial);
 const thoughtGeometry=new THREE.PlaneGeometry(1.6,1.92,24,24);resources.add(thoughtGeometry);const noteVertices=thoughtGeometry.attributes.position;for(let i=0;i<noteVertices.count;i++){const x=noteVertices.getX(i),y=noteVertices.getY(i);noteVertices.setZ(i,.045*Math.pow(Math.max(0,(x+.2)/1),5)*Math.pow(Math.max(0,(y+.2)/1.16),3));}thoughtGeometry.computeVertexNormals();
 const sideThought=new THREE.Mesh(thoughtGeometry,thoughtMaterial);sideThought.rotation.y=Math.PI/2;sideThought.position.set(2.265,3.48,.22);sideThought.visible=false;sideThought.name='personal-side-note';housing.add(sideThought);
 // A flush enamel ornament marks the thought tucked onto the monitor's side.
 const peek=new THREE.Group();peek.name='monitor-enamel-ornament';peek.visible=false;housing.add(peek);
 const ornamentGold=new THREE.MeshPhysicalMaterial({color:'#c5a465',metalness:.85,roughness:.23,clearcoat:.4});resources.add(ornamentGold);
 const enamelBlue=new THREE.MeshPhysicalMaterial({color:'#6099b0',metalness:.12,roughness:.21,clearcoat:1,clearcoatRoughness:.12}),enamelSage=new THREE.MeshPhysicalMaterial({color:'#7eaa8b',metalness:.1,roughness:.24,clearcoat:1,clearcoatRoughness:.12}),enamelSun=new THREE.MeshPhysicalMaterial({color:'#e3ab65',metalness:.2,roughness:.22,clearcoat:.8});[enamelBlue,enamelSage,enamelSun].forEach(m=>resources.add(m));
 const vinePoints=[[2.08,3.39,1.197],[2.09,3.53,1.197],[2.055,3.67,1.197],[2.095,3.83,1.197],[2.08,3.98,1.197]].map(p=>new THREE.Vector3(...p));const vineGeometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vinePoints),48,.008,10,false);resources.add(vineGeometry);peek.add(new THREE.Mesh(vineGeometry,ornamentGold));
 const leafShape=new THREE.Shape();leafShape.moveTo(0,-.075);leafShape.bezierCurveTo(-.066,-.025,-.055,.055,0,.084);leafShape.bezierCurveTo(.055,.055,.066,-.025,0,-.075);const leafGeometry=new THREE.ExtrudeGeometry(leafShape,{depth:.009,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:3,curveSegments:16});resources.add(leafGeometry);
 for(const [x,y,angle,material]of[[2.025,3.52,.78,enamelBlue],[2.145,3.65,-.76,enamelSage],[2.023,3.79,.75,enamelBlue]]){const leaf=new THREE.Group();leaf.position.set(x,y,1.205);leaf.rotation.z=angle;const rim=new THREE.Mesh(leafGeometry,ornamentGold);rim.scale.set(1.18,1.12,1);leaf.add(rim);const face=new THREE.Mesh(leafGeometry,material);face.position.z=.006;leaf.add(face);peek.add(leaf);}
 const sunGeometry=new THREE.SphereGeometry(.052,28,16);resources.add(sunGeometry);const sun=new THREE.Mesh(sunGeometry,enamelSun);sun.scale.z=.25;sun.position.set(2.08,4.015,1.213);peek.add(sun);
 const haloGeometry=new THREE.TorusGeometry(.061,.007,10,48);resources.add(haloGeometry);const halo=new THREE.Mesh(haloGeometry,ornamentGold);halo.position.copy(sun.position);peek.add(halo);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,rayGeometry=new THREE.SphereGeometry(.008,10,8);resources.add(rayGeometry);const ray=new THREE.Mesh(rayGeometry,ornamentGold);ray.position.set(2.08+Math.cos(a)*.082,4.015+Math.sin(a)*.082,1.213);peek.add(ray);}
 for(let i=0;i<8;i++)box(housing,.014,1.25,.027,.007,edge,2.254,3.55,-.48-i*.072);
 const face=part(.3,[0,0,7]);
 box(face,3.95,3.4,.17,.2,edge,0,3.15,1.2);
 box(face,3.56,3,.16,.25,bezel,0,3.2,1.3);
 box(face,3.5,2.94,.12,.12,black,0,3.2,1.4);
 const screenWidth=3.42,screenHeight=2.86,screenCenter=new THREE.Vector3(0,3.2,1.477);
 const textureCanvas=document.createElement('canvas');textureCanvas.width=1200;textureCanvas.height=960;
 const ctx=textureCanvas.getContext('2d');const texture=new THREE.CanvasTexture(textureCanvas);texture.colorSpace=THREE.SRGBColorSpace;resources.add(texture);
 const screenMaterial=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:0,toneMapped:false});resources.add(screenMaterial);
 const screenGeo=new THREE.PlaneGeometry(screenWidth,screenHeight);resources.add(screenGeo);
 const screen=new THREE.Mesh(screenGeo,screenMaterial);screen.position.copy(screenCenter);face.add(screen);
 const beamMat=new THREE.MeshBasicMaterial({color:0xb5d7df,transparent:true,opacity:0,toneMapped:false});resources.add(beamMat);
 const beam=new THREE.Mesh(screenGeo,beamMat);beam.position.set(0,3.2,1.485);face.add(beam);
 const controls=part(.48,[-5,0,4]);
 for(let i=0;i<12;i++)box(controls,.055,.55,.05,.01,bezel,-1.75+i*.075,1,1.21);
 box(controls,.77,.14,.07,.025,bezel,.58,1.02,1.22);
 box(controls,.16,.16,.09,.025,keycap,1.55,1,1.24);
 const ledMat=new THREE.MeshBasicMaterial({color:0x8df5a6});resources.add(ledMat);box(controls,.055,.055,.04,.01,ledMat,1.3,1,1.26);
 const keyboard=part(.6,[0,-3,8]);
 const keyboardShell=new THREE.MeshStandardMaterial({color:0x4c5d51,roughness:.32,metalness:.24});
 const keyboardRim=new THREE.MeshStandardMaterial({color:0x8b9a89,roughness:.4,metalness:.22});
 const keyboardWell=new THREE.MeshStandardMaterial({color:0x27392e,roughness:.65});
 const ivoryKey=new THREE.MeshStandardMaterial({color:0xe6e8dc,roughness:.35,metalness:.04});
 const sageKey=new THREE.MeshStandardMaterial({color:0xa7bba5,roughness:.4,metalness:.05});
 const escapeKey=new THREE.MeshStandardMaterial({color:0xc8b9a7,roughness:.42});
 [keyboardShell,keyboardRim,keyboardWell,ivoryKey,sageKey,escapeKey].forEach(material=>resources.add(material));
 box(keyboard,4.65,.27,1.65,.1,keyboardShell,0,.19,3.08);
 box(keyboard,4.58,.07,1.6,.05,keyboardRim,0,.075,3.08);
 box(keyboard,4.4,.05,1.44,.055,keyboardWell,0,.315,3.05);
 const unit=.285;
 keyRows.forEach((row,rowIndex)=>{let x=-15*unit/2;row.forEach(([label,units,code])=>{const width=units*unit-.035,key=box(keyboard,width,.16,.22,.035,code==='Escape'?escapeKey:units>1&&code!=='Space'?sageKey:ivoryKey,x+units*unit/2,.38,2.48+rowIndex*.285);toys.push({kind:'key',label,code,width,object:key,body:key,restY:key.position.y});x+=units*unit})});
 // One top-face legend atlas stays attached to the physical keys during camera motion.
 const keys=toys.filter(toy=>toy.kind==='key'),atlas=document.createElement('canvas');atlas.width=1024;atlas.height=512;const ink=atlas.getContext('2d');ink.textAlign='center';ink.textBaseline='middle';ink.fillStyle='#28352a';
 keys.forEach((toy,i)=>{const compensation=toy.width*.78/.145/2,size=Math.min(36,112*compensation/(toy.label.length*.58));ink.save();ink.translate((i%8)*128+64,Math.floor(i/8)*64+32);ink.scale(1/compensation,1);ink.font=`600 ${size}px Manrope,Arial,sans-serif`;ink.fillText(toy.label,0,0);ink.restore()});
 const legendTexture=new THREE.CanvasTexture(atlas);legendTexture.colorSpace=THREE.SRGBColorSpace;legendTexture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const legendGeometry=new THREE.PlaneGeometry(1,1),cells=new Float32Array(keys.length*2);
 keys.forEach((toy,i)=>{cells[i*2]=i%8;cells[i*2+1]=7-Math.floor(i/8)});
 legendGeometry.setAttribute('atlasCell',new THREE.InstancedBufferAttribute(cells,2));
 const legendMaterial=new THREE.MeshBasicMaterial({map:legendTexture,transparent:true,alphaTest:.08,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 legendMaterial.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 atlasCell;').replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv=(vMapUv+atlasCell)/vec2(8.,8.);\n#endif');};legendMaterial.customProgramCacheKey=()=> 'education-qwerty-top-legends';
 const legends=new THREE.InstancedMesh(legendGeometry,legendMaterial,keys.length);legends.instanceMatrix.setUsage(THREE.DynamicDrawUsage);legends.frustumCulled=false;keyboard.add(legends);resources.add(legendTexture);resources.add(legendGeometry);resources.add(legendMaterial);
 const legendPose=new THREE.Object3D();
 function updateKeyLabels(toy){if(toy.legendIndex===undefined)return;const p=toy.object.position;legendPose.position.set(p.x,p.y+.083,p.z);legendPose.rotation.set(-Math.PI/2,0,0);legendPose.scale.set(toy.width*.78,.145,1);legendPose.updateMatrix();legends.setMatrixAt(toy.legendIndex,legendPose.matrix);legends.instanceMatrix.needsUpdate=true;}
 keys.forEach((toy,i)=>{toy.legendIndex=i;updateKeyLabels(toy)});
 host.dataset.keyboardLayout='QWERTY';host.dataset.keyboardLabels='top-only';
 const mouse=part(.76,[6,0,4]);box(mouse,.65,.3,1.03,.14,shell,3.02,.25,3.12);
 // Shallow, shell-matched buttons remain distinct without raised keycap blocks.
 for(const [button,x,side]of[['left',2.87,-1],['right',3.17,1]]){
  const paddle=box(mouse,.258,.026,.33,.012,shell,x,.402,2.9);
  toys.push({kind:'mouse',button,side,object:paddle,body:paddle,restY:paddle.position.y});
 }
 box(mouse,.014,.008,.34,.003,edge,3.02,.403,2.9);
 box(mouse,.53,.008,.012,.003,edge,3.02,.403,3.077);
 const cordGeo=new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3([new THREE.Vector3(3, .2,2.65),new THREE.Vector3(3.6,.12,1.7),new THREE.Vector3(2.9,.12,.3),new THREE.Vector3(1.6,.2,-.7)]).getPoints(40));resources.add(cordGeo);
 const cordMat=new THREE.LineBasicMaterial({color:0x5b5c55});resources.add(cordMat);mouse.add(new THREE.Line(cordGeo,cordMat));
 // A soft contact shadow grounds the machine without an expensive shadow pass.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d'),gradient=sc.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'#0009');gradient.addColorStop(1,'#0000');sc.fillStyle=gradient;sc.fillRect(0,0,128,128);
 const shadowMap=new THREE.CanvasTexture(shadowCanvas),shadowGeo=new THREE.PlaneGeometry(10,8),shadowMat=new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false});[shadowMap,shadowGeo,shadowMat].forEach(r=>resources.add(r));const shadow=new THREE.Mesh(shadowGeo,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.01,1.4);scene.add(shadow);
 // Capture the actual desktop files, typography and positions for the screen handoff. Layout is read only when the texture changes.
 const introduction=host.closest('#education').querySelector('.ld-desktop');
 let screenDisposed=false;
 function drawScreen(){
  if(screenDisposed||!introduction)return;
  const section=host.closest('#education'),style=getComputedStyle(section),rect=introduction.getBoundingClientRect();
  const textElements=[...introduction.querySelectorAll('*')].filter(el=>el.getBoundingClientRect().width);
  const bounds=textElements.map(el=>el.getBoundingClientRect());
  const left=Math.min(rect.left,...bounds.map(r=>r.left)),top=Math.min(rect.top,...bounds.map(r=>r.top));
  const right=Math.max(rect.right,...bounds.map(r=>r.right)),bottom=Math.max(rect.bottom,...bounds.map(r=>r.bottom));
  ctx.fillStyle=style.getPropertyValue('--lg-bg');
  // Canvas cannot resolve var() nested in color-mix; use the browser's resolved surface.
  ctx.fillStyle=getComputedStyle(introduction).backgroundColor;ctx.fillRect(0,0,1200,960);
  if(wallpaperImage.complete&&wallpaperImage.naturalWidth){const ratio=Math.max(1200/wallpaperImage.naturalWidth,960/wallpaperImage.naturalHeight),iw=wallpaperImage.naturalWidth*ratio,ih=wallpaperImage.naturalHeight*ratio;ctx.drawImage(wallpaperImage,(1200-iw)/2,(960-ih)/2,iw,ih);ctx.fillStyle=document.documentElement.dataset.theme==='light'?'#dce5d512':'#10292026';ctx.fillRect(0,0,1200,960);}
  const scale=Math.min(1000/(right-left),800/(bottom-top));
  ctx.save();ctx.translate((1200-(right-left)*scale)/2,(960-(bottom-top)*scale)/2);ctx.scale(scale,scale);ctx.translate(-left,-top);
  for(const bar of introduction.querySelectorAll('.ld-desktop-menubar,.ld-desktop-taskbar')){
   const box=bar.getBoundingClientRect();ctx.fillStyle=getComputedStyle(bar).backgroundColor;ctx.fillRect(box.left,box.top,box.width,box.height);
  }
  for(const file of introduction.querySelectorAll('.ld-desktop-file')){
   const folder=file.querySelector('.ld-folder-icon'),paper=file.querySelector('.ld-document-icon');
   if(folder){const box=folder.getBoundingClientRect();ctx.save();ctx.translate(box.left,box.top);ctx.scale(box.width/80,box.height/64);ctx.fillStyle=getComputedStyle(file).getPropertyValue('--file-color')||'#b3c596';ctx.beginPath();ctx.moveTo(7,16);ctx.lineTo(7,53);ctx.quadraticCurveTo(7,58,12,58);ctx.lineTo(68,58);ctx.quadraticCurveTo(73,58,73,53);ctx.lineTo(73,22);ctx.quadraticCurveTo(73,16,67,16);ctx.lineTo(38,16);ctx.lineTo(31,9);ctx.lineTo(13,9);ctx.quadraticCurveTo(7,9,7,16);ctx.fill();ctx.fillStyle='#ffffff2b';ctx.fillRect(8,25,64,31);ctx.restore();}
   if(paper){const box=paper.getBoundingClientRect();ctx.fillStyle='#edf0e4';ctx.beginPath();ctx.roundRect(box.left,box.top,box.width,box.height,3);ctx.fill();}
  }
  for(const image of introduction.querySelectorAll('img')){
   if(!image.complete||!image.naturalWidth)continue;const box=image.getBoundingClientRect(),ratio=Math.min(box.width/image.naturalWidth,box.height/image.naturalHeight),w=image.naturalWidth*ratio,h=image.naturalHeight*ratio;ctx.drawImage(image,box.left+(box.width-w)/2,box.top+(box.height-h)/2,w,h);
  }
  const walker=document.createTreeWalker(introduction,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   const node=walker.currentNode,parent=node.parentElement;
   if(!node.textContent.trim()||parent.closest('svg'))continue;
   const font=getComputedStyle(parent);ctx.font=`${font.fontStyle} ${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;ctx.fillStyle=font.color;ctx.textBaseline='alphabetic';
   const ascent=ctx.measureText('Hg').fontBoundingBoxAscent||parseFloat(font.fontSize)*.8;
   for(const word of node.textContent.matchAll(/\S+/g)){
    const range=document.createRange();range.setStart(node,word.index);range.setEnd(node,word.index+word[0].length);const box=range.getBoundingClientRect();
    if(box.width)ctx.fillText(word[0],box.left,box.top+ascent);
   }
  }
  ctx.restore();texture.needsUpdate=true;host.dataset.screen='live-introduction';
 }
 const wallpaperImage=new Image();wallpaperImage.addEventListener('load',drawScreen);
 const syncWallpaper=()=>{if(!wallpaperImage.src.endsWith('/education/wall.jpg'))wallpaperImage.src='/education/wall.jpg';else drawScreen();};syncWallpaper();
 const photo=introduction?.querySelector('img');photo?.addEventListener('load',drawScreen);
 const themeObserver=new MutationObserver(syncWallpaper);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 document.fonts.ready.then(()=>{if(!screenDisposed)drawScreen();});drawScreen();
 let sideNoteActive=false,sideNoteBlend=0,sideNoteFrame=0,sideNoteMotion=null;
 let keyboardActive=false,keyboardBlend=0,notebookActive=false,notebookBlend=0,cameraFrame=0,cameraMotion=null;
 let width=1,height=1,frame=0,elapsed=instant?7.82:0,last=0,disposed=false,visible=false,completed=false,previousPhase='load';
 const section=host.closest('#education');let accessoryFrame=0,accessoryLast=0,accessoryEnabled=true;
 const makeAccessories=()=>createWorkspaceAccessories({scene,renderer,resources,onChange:state=>{section.dispatchEvent(new CustomEvent('workspace:state',{detail:state}));if(completed)publishAccessories();}});
 let accessories=host.clientWidth>600?makeAccessories():null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function publishAccessories(){
  if(!completed||!accessories||width<=600)return;scene.updateMatrixWorld(true);const layout={};
  const offsets={plant:[0,.85,0],water:[0,.35,0],lamp:[.16,2.3,0],tea:[0,.35,0],notebook:[0,.12,.2],pencil:[0,0,0],smile:[0,0,0],rbm:[0,0,0]};
  for(const[id,offset]of Object.entries(offsets)){const point=(id==='lamp'?accessories.getLampPoint():accessories.items[id].localToWorld(new THREE.Vector3(...offset))).project(camera);if(!Number.isFinite(point.x)||!Number.isFinite(point.y))return;layout[id]={x:(point.x*.5+.5)*width,y:(-.5*point.y+.5)*height};}
  const hinge=accessories.getHingePoint().project(camera);layout.lampHinge={x:(hinge.x*.5+.5)*width,y:(-.5*hinge.y+.5)*height};
  const ends=accessories.getStemPoints().map(p=>p.project(camera)).map(p=>({x:(p.x*.5+.5)*width,y:(-.5*p.y+.5)*height}));const dx=ends[1].x-ends[0].x,dy=ends[1].y-ends[0].y;layout.lampStem={x:(ends[0].x+ends[1].x)/2,y:(ends[0].y+ends[1].y)/2,length:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)*180/Math.PI+90};
  const corners=accessories.getBookCorners().map(p=>p.project(camera)).map(p=>({x:(p.x*.5+.5)*width,y:(-.5*p.y+.5)*height}));
  const [p0,p1,p2,p3]=corners,dx1=p1.x-p2.x,dx2=p3.x-p2.x,dx3=p0.x-p1.x+p2.x-p3.x,dy1=p1.y-p2.y,dy2=p3.y-p2.y,dy3=p0.y-p1.y+p2.y-p3.y,den=dx1*dy2-dx2*dy1;
  const g=Math.abs(den)<1e-8?0:(dx3*dy2-dx2*dy3)/den,h=Math.abs(den)<1e-8?0:(dx1*dy3-dx3*dy1)/den,a=p1.x-p0.x+g*p1.x,b=p3.x-p0.x+h*p3.x,d=p1.y-p0.y+g*p1.y,e=p3.y-p0.y+h*p3.y;
  layout.bookFrame={matrix:`matrix3d(${[a/900,d/900,0,g/900,b/600,e/600,0,h/600,0,0,1,0,p0.x,p0.y,0,1].join(',')})`};
  section.dispatchEvent(new CustomEvent('workspace:layout',{detail:layout}));
 }
 function syncSceneLights(){
  const b=accessories?.getLampBrightness?.()??0;
  hemi.intensity=2*(1-b*.96);
  key.intensity=3.5*(1-b*.97);
  rim.intensity=2*(1-b*.96);
 }
 function animateAccessories(now){
  accessoryFrame=0;if(disposed||!completed||document.hidden||!accessories||width<=600||!accessoryEnabled||keyboardActive)return;
  const rect=section.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return;
  if(!accessoryLast||now-accessoryLast>=32){accessoryLast=now;accessories?.update(now,reduced.matches);syncSceneLights();if(notebookBlend>0){pose(1);applyNotebookCamera();}if(accessories.isLayoutMoving())publishAccessories();renderer.render(scene,camera);}
  if(!reduced.matches&&(!notebookActive||accessories.isLayoutMoving()))accessoryFrame=requestAnimationFrame(animateAccessories);
 }
 function wakeAccessories(){if(completed&&!disposed&&!accessoryFrame){accessoryLast=0;accessoryFrame=requestAnimationFrame(animateAccessories);}}
 let jugDragOrigin=null,jugHovering=false,monitorRestoreFrame=0;
 const accessoryCommand=event=>{if(event.detail.action==='enabled'){accessoryEnabled=event.detail.value;accessories?.setVisible(accessoryEnabled&&!keyboardActive&&width>600);if(!accessoryEnabled){cancelAnimationFrame(accessoryFrame);accessoryFrame=0;}else wakeAccessories();return;}if(event.detail.action==='jug-start')jugDragOrigin=accessories?.getJugPoint();if(event.detail.action==='jug-drag'&&jugDragOrigin){const point=jugDragOrigin.clone().project(camera);point.x+=event.detail.dx/width*2;point.y-=event.detail.dy/height*2;point.unproject(camera);accessories?.command('jug-drag',{point});
  if(Math.hypot(event.detail.dx,event.detail.dy)>15){const {spout,body,target}=accessories.getPourPoints();spout.project(camera);body.project(camera);target.project(camera);const distance=Math.min(Math.hypot((spout.x-target.x)*width/2,(spout.y-target.y)*height/2),Math.hypot((body.x-target.x)*width/2,(body.y-target.y)*height/2)),radius=Math.max(44,Math.min(70,width*.045))+(jugHovering?16:0),overPlant=distance<=radius;if(overPlant!==jugHovering){jugHovering=overPlant;accessories.command('jug-hover',{overPlant});section.dispatchEvent(new CustomEvent('workspace:water-hover',{detail:{pouring:overPlant}}));}}
 }else accessories?.command(event.detail.action,event.detail);if(event.detail.action==='jug-start'){jugDragOrigin=accessories?.getJugPoint();jugHovering=false;}if(event.detail.action==='jug-drop'){jugDragOrigin=null;jugHovering=false;section.dispatchEvent(new CustomEvent('workspace:water-hover',{detail:{pouring:false}}));}if(event.detail.action==='book-open')setNotebookView(Boolean(event.detail.open));if(event.detail.action==='height'||event.detail.action==='arm')publishAccessories();wakeAccessories();};
 section.addEventListener('workspace:command',accessoryCommand);

 const resize=()=>{width=host.clientWidth;height=host.clientHeight;renderer.setSize(width,height,false);camera.aspect=width/height;renderer.shadowMap.enabled=width>600;key.castShadow=width>600;if(width>600&&!accessories)accessories=makeAccessories();accessories?.layout(width);accessories?.setVisible(completed&&accessoryEnabled&&!keyboardActive&&width>600);sideThought.visible=peek.visible=completed&&width>600;host.dataset.sideNoteVisible=String(sideThought.visible);keyboard.scale.x=width<=600?.77:1;mouse.scale.set(width<=600?.67:1,1,1);if(completed){keyboard.position.x=width<=600?-.16:0;mouse.position.x=width<=600?.10:0;}toys.forEach(toy=>{toy.bounds=null});camera.updateProjectionMatrix();drawScreen();if(completed){pose(1);applyKeyboardCamera();accessories?.update(performance.now(),reduced.matches);applyNotebookCamera();renderer.render(scene,camera);if(!keyboardActive)publishScreen();}};const ro=new ResizeObserver(resize);ro.observe(host);resize();
 const syncFraming=()=>{const nextVisible=isLearningFramed(host.closest('#education'));if(nextVisible!==visible){visible=nextVisible;last=0;}if(completed)wakeAccessories();if(!visible){stopLearningSound();cancelAnimationFrame(frame);frame=0;}else wake();};
 let framingFrame=0;
 const scheduleFraming=()=>{if(!framingFrame)framingFrame=requestAnimationFrame(()=>{framingFrame=0;syncFraming();});};
 const io=new IntersectionObserver(scheduleFraming,{threshold:[0,.25,.5,.75,1]});io.observe(host);window.addEventListener('scroll',scheduleFraming,{passive:true});window.addEventListener('resize',scheduleFraming);syncFraming();
 const visibility=syncFraming;document.addEventListener('visibilitychange',visibility);
 function wake(){if(!disposed&&!completed&&!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick);}
 function frontDistance(){const distance=Math.max(12.3,2.5+(width<=600?2.1:3.65)/(Math.tan(Math.PI/12)*camera.aspect));return width<=600?distance*1.08:Math.max(distance*1.14,2.5+7.2/(Math.tan(Math.PI/12)*camera.aspect));}
 function pose(zoom){
  const az=(.57*(1-smooth(clamp(elapsed/3.9)))+.12)*(1-zoom),elevation=(.42+.1*Math.sin(clamp(elapsed/3.9)*Math.PI))*(1-zoom);
  const target=new THREE.Vector3(width<=600?.12:0,2.2+zoom*(width<=600?-.25:.2),1.1+zoom*.2);
  const desktopDistance=frontDistance();
  const distance=Math.max(21,15/camera.aspect)*(1-zoom)+desktopDistance*zoom;
  camera.position.set(target.x+Math.sin(az)*Math.cos(elevation)*distance,target.y+Math.sin(elevation)*distance,target.z+Math.cos(az)*Math.cos(elevation)*distance);camera.lookAt(target);camera.updateMatrixWorld();applySideNoteCamera();
 }
 // Move the existing camera, never replace the computer with a second keyboard UI.
 function applyKeyboardCamera(){
  if(keyboardBlend===0)return;
  const t=keyboardBlend,target=new THREE.Vector3(width<=600?.12:0,width<=600?1.95:2.4,1.3).lerp(new THREE.Vector3(width<=600?.54:.42,.25,2.12),t);
  const distanceFromComputer=frontDistance();
  const overheadDistance=Math.max(8.5,3.35/(Math.tan(Math.PI/12)*camera.aspect));
  const distance=THREE.MathUtils.lerp(distanceFromComputer,overheadDistance,t),elevation=t*(Math.PI/2-.001);
  camera.position.set(target.x,target.y+Math.sin(elevation)*distance,target.z+Math.cos(elevation)*distance);
  camera.lookAt(target);camera.updateMatrixWorld();
 }
 function applyNotebookCamera(){
  if(!accessories||notebookBlend===0)return;
  const t=notebookBlend,book=accessories.getNotebookCamera(),target=book.target.clone().add(new THREE.Vector3(.08,0,0));
  const distance=Math.max((book.height/2+.36)/Math.tan(Math.PI/12),(book.width/2+.48)/(Math.tan(Math.PI/12)*camera.aspect));
  const eye=target.clone().add(new THREE.Vector3(0,distance,.001));camera.position.lerp(eye,t);camera.lookAt(new THREE.Vector3(0,2.4,1.3).lerp(target,t));camera.updateMatrixWorld();
 }
 function applySideNoteCamera(){
  if(!sideNoteBlend)return;
  const t=sideNoteBlend,focus=new THREE.Vector3(0,2.4,1.3).lerp(new THREE.Vector3(.8,2.8,.3),t),distance=frontDistance();
  const eye=new THREE.Vector3(.76,.10,.65).normalize().multiplyScalar(distance*.94).add(new THREE.Vector3(.8,2.8,.3));
  camera.position.lerp(eye,t);camera.lookAt(focus);camera.updateMatrixWorld();
 }
 function publishSideNote(){
  if(!completed)return;scene.updateMatrixWorld(true);const project=p=>{p.project(camera);return{x:(p.x*.5+.5)*width,y:(-.5*p.y+.5)*height}},point=project(new THREE.Vector3(2.08,3.72,1.21).applyMatrix4(housing.matrixWorld));
  section.style.setProperty('--side-note-x',point.x+'px');section.style.setProperty('--side-note-y',point.y+'px');
  if(!sideNoteActive&&!sideNoteBlend)return;
  const stage=section.querySelector('.ld-computer-stage');if(!stage)return;const w=stage.offsetWidth,h=stage.offsetHeight;
  const [p0,p1,p2,p3]=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y])=>project(new THREE.Vector3(x*screenWidth/2,screenCenter.y+y*screenHeight/2,screenCenter.z)));
  const dx1=p1.x-p2.x,dx2=p3.x-p2.x,dx3=p0.x-p1.x+p2.x-p3.x,dy1=p1.y-p2.y,dy2=p3.y-p2.y,dy3=p0.y-p1.y+p2.y-p3.y,den=dx1*dy2-dx2*dy1;
  const g=Math.abs(den)<1e-8?0:(dx3*dy2-dx2*dy3)/den,k=Math.abs(den)<1e-8?0:(dx1*dy3-dx3*dy1)/den;
  section.style.setProperty('--side-monitor-matrix',`matrix3d(${[(p1.x-p0.x+g*p1.x)/w,(p1.y-p0.y+g*p1.y)/w,0,g/w,(p3.x-p0.x+k*p3.x)/h,(p3.y-p0.y+k*p3.y)/h,0,k/h,0,0,1,0,p0.x,p0.y,0,1].join(',')})`);
 }
 function setSideNote(value){
  if(width<=600||!completed||keyboardActive||notebookActive||sideNoteActive===value)return;
  sideNoteActive=value;section.dataset.sideNoteCamera='true';section.dataset.sideNote=String(value);section.dispatchEvent(new CustomEvent('workspace:side-note-state',{detail:{active:value}}));hideLiveMonitor();cancelAnimationFrame(sideNoteFrame);
  sideNoteMotion={from:sideNoteBlend,to:value?1:0,at:performance.now()};host.dataset.cameraView=value?'to-side-note':'to-computer';
  const run=now=>{if(disposed)return;const progress=reduced.matches?1:clamp((now-sideNoteMotion.at)/1000);sideNoteBlend=THREE.MathUtils.lerp(sideNoteMotion.from,sideNoteMotion.to,quart(progress));accessories?.setDeskBlend(sideNoteBlend);pose(1);renderer.render(scene,camera);publishSideNote();
   if(progress<1){sideNoteFrame=requestAnimationFrame(run);return;}sideNoteFrame=0;sideNoteMotion=null;host.dataset.cameraView=value?'side-note':'computer';if(!value){delete section.dataset.sideNoteCamera;publishScreen();section.querySelector('.ld-computer-stage')?.style.removeProperty('visibility');section.querySelector('.ld-side-note-peek')?.focus({preventScroll:true});}}
  sideNoteFrame=requestAnimationFrame(run);
 }
 const dismissSideNote=event=>{if(!sideNoteActive||event.target.closest?.('.ld-side-note-peek'))return;event.preventDefault();event.stopPropagation();setSideNote(false);};document.addEventListener('click',dismissSideNote,true);
 const sideNoteCommand=event=>setSideNote(Boolean(event.detail?.active));section.addEventListener('workspace:side-note',sideNoteCommand);
 const sideNoteEscape=event=>{if(event.key==='Escape'&&sideNoteActive){event.preventDefault();event.stopPropagation();setSideNote(false);}};document.addEventListener('keydown',sideNoteEscape,true);
 function hideLiveMonitor(){cancelAnimationFrame(monitorRestoreFrame);monitorRestoreFrame=0;const stage=section.querySelector('.ld-computer-stage');if(stage)stage.style.visibility='hidden';}
 function restoreLiveMonitor(){
  cancelAnimationFrame(monitorRestoreFrame);
  monitorRestoreFrame=requestAnimationFrame(()=>{monitorRestoreFrame=0;if(disposed||notebookActive||notebookBlend>0)return;pose(1);applyKeyboardCamera();camera.updateMatrixWorld();publishScreen();
   monitorRestoreFrame=requestAnimationFrame(()=>{monitorRestoreFrame=0;if(disposed||notebookActive||notebookBlend>0)return;const stage=section.querySelector('.ld-computer-stage');if(stage)stage.style.visibility='';section.dispatchEvent(new CustomEvent('workspace:notebook-view',{detail:{active:false}}));});
  });
 }
 function setNotebookView(value){
  if(!completed||notebookActive===value)return;
  if(width<=600){notebookActive=false;notebookBlend=0;cancelAnimationFrame(cameraFrame);cameraFrame=0;cameraMotion=null;section.querySelector('.ld-computer-stage')?.style.removeProperty('visibility');section.dispatchEvent(new CustomEvent('workspace:notebook-view',{detail:{active:false}}));pose(1);renderer.render(scene,camera);publishScreen();return;}
  notebookActive=value;renderer.domElement.tabIndex=value?-1:0;cancelAnimationFrame(cameraFrame);cameraFrame=0;
  hideLiveMonitor();section.dispatchEvent(new CustomEvent('workspace:notebook-view',{detail:{active:true}}));host.dataset.cameraView=value?'to-notebook':'to-computer';
  if(reduced.matches){notebookBlend=value?1:0;accessories?.update(performance.now()+2,true);pose(1);applyNotebookCamera();renderer.render(scene,camera);publishAccessories();if(!value){publishScreen();restoreLiveMonitor();}host.dataset.cameraView=value?'notebook':'computer';return;}
  cameraMotion={kind:'notebook',from:notebookBlend,to:value?1:0,at:performance.now(),duration:850};cameraFrame=requestAnimationFrame(cameraTick);
 }
 function cameraTick(now){
  cameraFrame=0;if(disposed||!cameraMotion)return;
  const progress=clamp((now-cameraMotion.at)/cameraMotion.duration);
  if(cameraMotion.kind==='notebook')notebookBlend=THREE.MathUtils.lerp(cameraMotion.from,cameraMotion.to,smooth(progress));else keyboardBlend=THREE.MathUtils.lerp(cameraMotion.from,cameraMotion.to,smooth(progress));
  pose(1);applyKeyboardCamera();applyNotebookCamera();renderer.render(scene,camera);publishAccessories();
  if(progress<1&&!document.hidden)cameraFrame=requestAnimationFrame(cameraTick);
  else{const wasNotebook=cameraMotion.kind==='notebook';cameraMotion=null;host.dataset.cameraView=notebookActive?'notebook':keyboardActive?'keyboard':'computer';if(!keyboardActive&&!notebookActive)publishScreen();if(wasNotebook&&!notebookActive)restoreLiveMonitor();onCameraSettled?.(keyboardActive);}
 }
 function setKeyboardView(value,direct=false){
  if(disposed||!completed||keyboardActive===value)return;
  keyboardActive=value;accessories?.setVisible(accessoryEnabled&&!value&&width>600);if(value){cancelAnimationFrame(accessoryFrame);accessoryFrame=0;}else wakeAccessories();host.dataset.cameraView=value?'to-keyboard':'to-computer';
  cancelAnimationFrame(cameraFrame);cameraFrame=0;
  if(direct||matchMedia('(prefers-reduced-motion:reduce)').matches){keyboardBlend=value?1:0;cameraMotion=null;pose(1);applyKeyboardCamera();renderer.render(scene,camera);host.dataset.cameraView=value?'keyboard':'computer';if(!value)publishScreen();onCameraSettled?.(value);return;}
  cameraMotion={from:keyboardBlend,to:value?1:0,at:performance.now(),duration:720};
  cameraFrame=requestAnimationFrame(cameraTick);
 }
 function publishScreen(){
  publishSideNote();publishAccessories();if(!onScreenFrame||notebookBlend>0||sideNoteBlend>0)return;
  const project=(x,y,z)=>{const p=new THREE.Vector3(x,y,z).project(camera);return{x:(p.x*.5+.5)*width,y:(-.5*p.y+.5)*height}};
  const a=project(-screenWidth/2,screenCenter.y+screenHeight/2,screenCenter.z),b=project(screenWidth/2,screenCenter.y-screenHeight/2,screenCenter.z),powerPoint=project(1.55,1,1.3),ledPoint=project(1.3,1,1.26);
  if(![a.x,a.y,b.x,b.y,powerPoint.x,powerPoint.y,ledPoint.x,ledPoint.y].every(Number.isFinite))return;
  onScreenFrame({left:a.x,top:a.y,width:b.x-a.x,height:b.y-a.y,powerX:powerPoint.x-a.x,powerY:powerPoint.y-a.y,ledX:ledPoint.x-a.x,ledY:ledPoint.y-a.y});
 }
 const raycaster=new THREE.Raycaster(),intersection=new THREE.Vector3();
 const toyAt=event=>{
  if(!completed||sideNoteActive||sideNoteBlend>0||notebookActive||notebookBlend>0)return null;const r=renderer.domElement.getBoundingClientRect();raycaster.setFromCamera(new THREE.Vector2((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1),camera);
  let result=null,closest=Infinity;for(const toy of toys){toy.bounds||=new THREE.Box3().setFromObject(toy.body).expandByScalar(toy.kind==='mouse'?.008:.025);const hit=raycaster.ray.intersectBox(toy.bounds,intersection);if(hit){const d=hit.distanceToSquared(raycaster.ray.origin);if(d<closest){closest=d;result=toy}}}return result;
 };
 const resetToys=()=>{cancelAnimationFrame(toyFrame);toyFrame=0;for(const[toy,pulse]of pulses){toy.object.position.y=toy.restY;toy.object.rotation.z=0;updateKeyLabels(toy);toy.body.material=pulse.material;pulse.glow.dispose();}pulses.clear()};
 const toyTick=now=>{
  toyFrame=0;if(disposed||document.hidden){resetToys();return;}
  for(const[toy,pulse]of pulses){const progress=Math.min(1,(now-pulse.at)/280),press=progress<.22?progress/.22:Math.exp(-(progress-.22)*6)*Math.cos((progress-.22)*8);toy.object.position.y=toy.restY-Math.max(-.006,press)*(toy.kind==='key'?.055:.012);updateKeyLabels(toy);if(toy.kind==='mouse')toy.object.rotation.z=press*.012*pulse.side;if(progress>=1){toy.object.position.y=toy.restY;toy.object.rotation.z=0;updateKeyLabels(toy);toy.body.material=pulse.material;pulse.glow.dispose();pulses.delete(toy)}}
  renderer.render(scene,camera);if(pulses.size)toyFrame=requestAnimationFrame(toyTick);
 };
 const pressToy=(toy,side=1)=>{
  if(!toy||!completed)return;computerStressSound(toy.kind,side,toy.label);toyPresses++;host.dataset.toyPresses=String(toyPresses);host.dataset.lastToy=toy.kind;if(toy.button)host.dataset.lastMouseButton=toy.button;if(toy.label)host.dataset.lastKey=toy.label;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let pulse=pulses.get(toy);if(!pulse){const material=toy.body.material,glow=material.clone();glow.color.lerp(new THREE.Color(0xb7dfa4),.28);toy.body.material=glow;pulse={material,glow,at:0,side};pulses.set(toy,pulse)}pulse.at=performance.now();pulse.side=side;
  if(!toyFrame)toyFrame=requestAnimationFrame(toyTick);
 };
 const openKeyboard=(direct=false)=>{if(keyboardActive)return;setKeyboardView(true,direct);onKeyboardOpen?.(true)};
 const toyPointer=event=>{if(event.button!==0&&event.button!==2)return;const toy=toyAt(event);if(!toy||(event.button===2&&toy.kind!=='mouse'))return;renderer.domElement.focus({preventScroll:true});pressToy(toy,toy.side||1);if(toy.kind==='key')openKeyboard()};
 const toyHover=event=>{if(event.pointerType!=='mouse'||!completed)return;hoverPoint=event;if(!hoverFrame)hoverFrame=requestAnimationFrame(()=>{hoverFrame=0;renderer.domElement.style.cursor=toyAt(hoverPoint)?'pointer':'default'})};
 const toyContext=event=>{if(toyAt(event)?.kind==='mouse')event.preventDefault()};
 const toyKeyboard=event=>{
  if(!completed||event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.key==='Escape'&&keyboardActive){event.preventDefault();event.stopPropagation();setKeyboardView(false,true);onKeyboardOpen?.(false);return;}
  const code=event.code==='NumpadEnter'?'Enter':event.code,toy=keys.find(item=>item.code===code);
  if(!toy)return;event.preventDefault();if(!event.repeat)pressToy(toy);openKeyboard(true);
 };
 const toyVisibility=()=>{if(document.hidden){cancelAnimationFrame(accessoryFrame);accessoryFrame=0;resetToys();cancelAnimationFrame(cameraFrame);cameraFrame=0;if(cameraMotion){keyboardBlend=keyboardActive?1:0;notebookBlend=notebookActive?1:0;cameraMotion=null;pose(1);applyKeyboardCamera();applyNotebookCamera();renderer.render(scene,camera);host.dataset.cameraView=keyboardActive?'keyboard':'computer';if(!keyboardActive)publishScreen();onCameraSettled?.(keyboardActive);}}};
 renderer.domElement.dataset.sound='silent';renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('role','button');renderer.domElement.setAttribute('aria-label','Open the keyboard top view by clicking a key or pressing Enter. Click either of the two mouse buttons to press it.');
 renderer.domElement.addEventListener('pointerdown',toyPointer);renderer.domElement.addEventListener('pointermove',toyHover,{passive:true});renderer.domElement.addEventListener('contextmenu',toyContext);renderer.domElement.addEventListener('keydown',toyKeyboard);document.addEventListener('visibilitychange',toyVisibility);document.addEventListener('visibilitychange',wakeAccessories);
 function tick(now){
  frame=0;if(disposed||!visible||document.hidden)return;
  elapsed+=last?Math.min((now-last)/1000,width<=600?.08:.05)*2:0;last=now;
  const load=clamp(elapsed/3.9),power=clamp((elapsed-4.5)/.62),boot=smooth((elapsed-5.12)/.45),zoom=quart(clamp((elapsed-5.87)/1.5));
  const phase=elapsed<3.9?'load':elapsed<4.5?'hold':elapsed<5.12?'power':elapsed<5.87?'boot':elapsed<7.37?'zoom':'desktop';host.dataset.phase=phase;if(phase!==previousPhase){computerSound(phase);previousPhase=phase;}
  parts.forEach(({group,start,from})=>{const t=clamp((load-start)/.22),e=1-(1-t)**3;group.position.copy(from).multiplyScalar(1-e);if(width<=600){if(group===keyboard)group.position.x-=.16*e;if(group===mouse)group.position.x+=.10*e;}group.visible=t>0;});
  pose(zoom);
  beam.visible=phase==='power';beamMat.opacity=power>0?1:0;beam.scale.set(Math.min(1,power/.22),.008+.992*smooth((power-.22)/.7),1);
  screenMaterial.opacity=boot;shadowMat.opacity=1-zoom*.65;
  renderer.render(scene,camera);
  if(elapsed>=7.82&&!completed){completed=true;sideThought.visible=peek.visible=width>600;host.dataset.sideNoteVisible=String(sideThought.visible);accessories?.setVisible(accessoryEnabled&&width>600);accessories?.update(performance.now(),reduced.matches);renderer.render(scene,camera);publishScreen();onComplete();wakeAccessories();return;}wake();
 }
 wake();
 const dispose=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(sideNoteFrame);section.removeEventListener('workspace:side-note',sideNoteCommand);document.removeEventListener('keydown',sideNoteEscape,true);document.removeEventListener('click',dismissSideNote,true);delete section.dataset.sideNote;delete section.dataset.sideNoteCamera;cancelAnimationFrame(monitorRestoreFrame);const liveStage=section.querySelector('.ld-computer-stage');if(liveStage)liveStage.style.visibility='';cancelAnimationFrame(accessoryFrame);section.removeEventListener('workspace:command',accessoryCommand);accessories?.dispose();cancelAnimationFrame(cameraFrame);resetToys();cancelAnimationFrame(hoverFrame);renderer.domElement.removeEventListener('pointerdown',toyPointer);renderer.domElement.removeEventListener('pointermove',toyHover);renderer.domElement.removeEventListener('contextmenu',toyContext);renderer.domElement.removeEventListener('keydown',toyKeyboard);document.removeEventListener('visibilitychange',toyVisibility);document.removeEventListener('visibilitychange',wakeAccessories);stopLearningSound();cancelAnimationFrame(frame);cancelAnimationFrame(framingFrame);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('scroll',scheduleFraming);window.removeEventListener('resize',scheduleFraming);screenDisposed=true;themeObserver.disconnect();photo?.removeEventListener('load',drawScreen);wallpaperImage.removeEventListener('load',drawScreen);resources.forEach(r=>r.dispose());renderer.dispose();renderer.domElement.remove();};
 dispose.setKeyboardView=setKeyboardView;
 dispose.setStandby=value=>{ledMat.color.set(value?0xff6d68:0x8df5a6);host.dataset.led=value?'red':'green';if(completed&&!disposed)renderer.render(scene,camera)};
 dispose.finish=()=>{if(disposed||completed)return;elapsed=7.82;last=0;cancelAnimationFrame(frame);frame=0;visible=true;tick(performance.now());};
 return dispose;
}

