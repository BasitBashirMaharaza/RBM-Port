import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Procedural desk objects share the CRT's renderer, camera and lighting.
export function createWorkspaceAccessories({scene,renderer,resources,onChange}){
 const group=new THREE.Group();scene.add(group);group.visible=false;
 const own=value=>{resources.add(value);return value;};
 const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),environment=own(pmrem.fromScene(room,.04));room.dispose();pmrem.dispose();
 const material=(color,roughness=.4,metalness=.1)=>own(new THREE.MeshPhysicalMaterial({color,roughness,metalness,envMap:environment.texture,envMapIntensity:.65,clearcoat:.6,clearcoatRoughness:.2}));
 const cream=material(0xe8dfc8,.19,.02),sage=material(0x657952),green=material(0x233f2d,.28,.4),gold=material(0xc09b59,.22,.88),paper=material(0xf3e5bd),wood=material(0xbb863d),soil=material(0x35281d,.95),leafMat=material(0x1e4b29,.47,.01),petalMat=material(0xffefba,.5),pollenMat=material(0xe8b35a);
 paper.clearcoat=soil.clearcoat=0;paper.roughness=.9;green.envMapIntensity=.28;green.clearcoat=.65;
 const glazeCanvas=document.createElement('canvas');glazeCanvas.width=glazeCanvas.height=128;const glazeContext=glazeCanvas.getContext('2d'),glaze=glazeContext.createImageData(128,128);let seed=31;for(let i=0;i<glaze.data.length;i+=4){seed=(seed*16807)%2147483647;const v=120+(seed%16);glaze.data[i]=glaze.data[i+1]=glaze.data[i+2]=v;glaze.data[i+3]=255;}glazeContext.putImageData(glaze,0,0);const glazeMap=own(new THREE.CanvasTexture(glazeCanvas));glazeMap.wrapS=glazeMap.wrapT=THREE.RepeatWrapping;glazeMap.repeat.set(3,3);cream.bumpMap=glazeMap;cream.bumpScale=.002;
 const mesh=(parent,geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(own(geo),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const ball=(parent,r,mat,x,y,z)=>mesh(parent,new THREE.SphereGeometry(r,32,20),mat,x,y,z);
 const cylinder=(parent,rt,rb,h,mat,x=0,y=0,z=0)=>mesh(parent,new THREE.CylinderGeometry(rt,rb,h,64),mat,x,y,z);
 const rounded=(parent,w,h,d,mat,x=0,y=0,z=0)=>mesh(parent,new RoundedBoxGeometry(w,h,d,2,.035),mat,x,y,z);
 const tube=(parent,points,r,mat)=>mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),24,r,8,false),mat);
 const desktopMat=own(new THREE.MeshStandardMaterial({color:document.documentElement.dataset.theme==='light'?0x88927e:0x263328,roughness:.82,transparent:true,depthWrite:false,envMap:environment.texture,envMapIntensity:.18}));
 desktopMat.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vDeskUv;').replace('#include <uv_vertex>','#include <uv_vertex>\nvDeskUv=uv;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vDeskUv;').replace('#include <color_fragment>',`#include <color_fragment>
 vec2 edge=abs(vDeskUv-.5)*2.;float mask=(1.-smoothstep(.55,.98,edge.x))*(1.-smoothstep(.45,.98,edge.y));diffuseColor.a*=mask*.65;
 `);};desktopMat.customProgramCacheKey=()=> 'desk-soft-edge-surface-v1';
 const desktop=mesh(group,new THREE.PlaneGeometry(17,12),desktopMat,0,-.035,1.8);desktop.rotation.x=-Math.PI/2;desktop.castShadow=false;desktop.receiveShadow=true;
 const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=128;const cc=contactCanvas.getContext('2d'),cg=cc.createRadialGradient(64,64,0,64,64,64);cg.addColorStop(0,'#00000065');cg.addColorStop(.3,'#00000038');cg.addColorStop(1,'#00000000');cc.fillStyle=cg;cc.fillRect(0,0,128,128);const contactTexture=own(new THREE.CanvasTexture(contactCanvas)),contactShadows=[];
 for(let i=0;i<5;i++){const shadow=mesh(group,new THREE.PlaneGeometry(1.5,1.3),own(new THREE.MeshBasicMaterial({map:contactTexture,transparent:true,depthWrite:false})));shadow.rotation.x=-Math.PI/2;shadow.castShadow=shadow.receiveShadow=false;contactShadows.push(shadow);}
 const items={};
 const make=id=>{const g=new THREE.Group();group.add(g);items[id]=g;return g;};
 const plant=make('plant');
 const potPoints=[[0,0],[.25,0],[.37,.08],[.43,.32],[.38,.62],[.3,.66],[.29,.61],[.34,.31],[.27,.1],[0,.1]].map(([x,y])=>new THREE.Vector2(x,y));
 mesh(plant,new THREE.LatheGeometry(new THREE.SplineCurve(potPoints).getPoints(72).map(p=>new THREE.Vector2(Math.max(0,p.x),p.y)),64),cream);cylinder(plant,.3,.3,.04,soil,0,.6,0);
 const foliage=new THREE.Group();plant.add(foliage);foliage.position.y=.6;
 // Curved leaf surfaces with a midrib and branching veins, instead of flat discs.
 leafMat.side=THREE.DoubleSide;leafMat.clearcoat=.2;leafMat.envMapIntensity=.22;
 leafMat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vLeafUv;').replace('#include <uv_vertex>','#include <uv_vertex>\nvLeafUv=uv;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vLeafUv;').replace('#include <color_fragment>',`#include <color_fragment>
   float centre=abs(vLeafUv.x-.5);float rib=1.-smoothstep(.008,.018,centre);
   float branches=pow(max(0.,cos((vLeafUv.y-centre*.7)*78.)),22.)*.15;
   float mottling=sin(vLeafUv.x*81.)*sin(vLeafUv.y*133.)*.035;
   diffuseColor.rgb*=.72+.38*sin(vLeafUv.y*3.14159)+mottling;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.45,.17),rib*.45+branches);
  `);
 };leafMat.customProgramCacheKey=()=> 'desk-curved-leaf-veins-v1';
 function leafGeometry(){const positions=[],uvs=[],indices=[],rows=18,cols=8;for(let i=0;i<=rows;i++){const t=i/rows,w=Math.pow(Math.sin(Math.PI*t),.8)*.18;for(let j=0;j<=cols;j++){const u=j/cols*2-1;positions.push(u*w,Math.sin(Math.PI*t)*.075-u*u*.05,t*.64);uvs.push(j/cols,t);}}for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;indices.push(a,b,a+1,a+1,b,b+1);}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();return geo;}
 const leaves=[],flowers=[],branches=[];
 for(let i=0;i<10;i++){
  const angle=i*2.399,stemHeight=.38+(i%4)*.16,reach=.25+(i%3)*.12,x=Math.cos(angle)*reach,z=Math.sin(angle)*reach;
  const branch=new THREE.Group();foliage.add(branch);
  tube(branch,[[0,0,0],[x*.4,stemHeight*.55,z*.4],[x*.75,stemHeight,z*.75]],.009,sage);
  const baseRotX=-.65+(i%3)*.22;
  const leaf=mesh(branch,leafGeometry(),leafMat,x*.75,stemHeight,z*.75);leaf.rotation.set(baseRotX,angle,-.1);leaves.push({mesh:leaf,baseRotX,phase:i*1.17});
  branches.push({group:branch,phase:i*.85,flex:.022+(i%3)*.008});
  if(i%2===0){const blossom=new THREE.Group();blossom.position.set(x,stemHeight+.1,z);branch.add(blossom);for(let j=0;j<5;j++){const a=j/5*Math.PI*2,p=ball(blossom,.075,petalMat,Math.cos(a)*.09,.01,Math.sin(a)*.09);p.scale.set(1,.45,1.3);}ball(blossom,.045,pollenMat,0,.04,0);flowers.push(blossom);}
 }
 const aromaMat=own(new THREE.MeshBasicMaterial({color:0xe8d9a5,transparent:true,opacity:.35,depthWrite:false})),aroma=[];
 for(let i=0;i<6;i++){const p=ball(plant,.014,aromaMat,0,1.7,0);aroma.push(p);}
 const jug=make('water');
 mesh(jug,new THREE.LatheGeometry(new THREE.SplineCurve([new THREE.Vector2(0,.03),new THREE.Vector2(.24,.03),new THREE.Vector2(.29,.13),new THREE.Vector2(.265,.36),new THREE.Vector2(.22,.48),new THREE.Vector2(.19,.48),new THREE.Vector2(.23,.32),new THREE.Vector2(.2,.08),new THREE.Vector2(0,.08)]).getPoints(64),64),green);cylinder(jug,.235,.235,.025,gold,0,.48,0);
 cylinder(jug,.202,.202,.03,soil,0,.495,0);
 tube(jug,[[-.19,.36,0],[-.48,.55,0],[-.36,.73,0],[-.14,.56,0]],.025,gold);
 tube(jug,[[.22,.18,0],[.40,.19,0],[.58,.34,0],[.73,.45,0],[.83,.45,0]],.026,gold);const spoutRing=mesh(jug,new THREE.TorusGeometry(.029,.008,8,20),gold,.83,.45,0);spoutRing.rotation.y=Math.PI/2;
 const streamMat=own(new THREE.LineBasicMaterial({color:0xbbe3e2,transparent:true,opacity:.8}));
 const stream=new THREE.Line(own(new THREE.BufferGeometry().setFromPoints(Array.from({length:17},()=>new THREE.Vector3()))),streamMat);group.add(stream);stream.visible=false;
 function rod(parent,a,b,r,mat){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start),m=mesh(parent,new THREE.CylinderGeometry(r,r,delta.length(),10),mat);m.position.copy(start.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;}
 const lamp=make('lamp');cylinder(lamp,.44,.48,.10,green,0,.09,0);cylinder(lamp,.19,.19,.035,gold,0,.16,0);
 const upperArms=[],lowerArms=[],joints=[];for(const z of [-.045,.045]){lowerArms.push(rod(lamp,[0,.16,z],[-.42,1.55,z],.026,green));upperArms.push(rod(lamp,[-.42,1.55,z],[.16,2.35,z],.027,green));}
 for(const p of [[0,.21,0],[-.42,1.55,0],[.16,2.35,0]])joints.push(ball(lamp,.075,gold,...p));const grip=cylinder(lamp,.065,.065,.18,gold,-.21,.85,0);grip.rotation.z=.29;
 const lampHead=new THREE.Group();lampHead.position.set(.16,2.35,0);lamp.add(lampHead);lampHead.scale.setScalar(1.2);
 const shadePoints=[[.1,.28],[.15,.25],[.17,.13],[.36,-.12],[.38,-.2],[.35,-.21],[.14,.1],[.07,.24]].map(([x,y])=>new THREE.Vector2(x,y));
 mesh(lampHead,new THREE.LatheGeometry(new THREE.SplineCurve(shadePoints).getPoints(64),64),green);
 mesh(lampHead,new THREE.LatheGeometry([new THREE.Vector2(.345,-.195),new THREE.Vector2(.32,-.11),new THREE.Vector2(.13,.13)],48),cream);
 const shadeRim=mesh(lampHead,new THREE.TorusGeometry(.36,.014,10,64),gold,0,-.2,0);shadeRim.rotation.x=Math.PI/2;
 cylinder(lampHead,.09,.10,.12,gold,0,.28,0);
 const bulbMat=own(new THREE.MeshStandardMaterial({color:0xffe4a4,emissive:0xffd282,emissiveIntensity:3}));ball(lampHead,.12,bulbMat,0,-.205,0);
 const lampLight=new THREE.SpotLight(0xffcf83,0,18,.62,.68,1.15);lampHead.add(lampLight);lampLight.position.set(0,-.18,0);const lightTarget=new THREE.Object3D();lightTarget.position.set(0,-3.8,0);lampHead.add(lightTarget);lampLight.target=lightTarget;lampLight.castShadow=true;lampLight.shadow.mapSize.set(1024,1024);lampLight.shadow.bias=-.0005;lampLight.shadow.normalBias=.035;lampLight.shadow.intensity=.45;resources.add(lampLight.shadow);
 const coneMat=own(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{strength:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float strength;varying vec2 vUv;void main(){float fade=pow(vUv.y,1.7)*(1.-smoothstep(.9,1.,vUv.y));gl_FragColor=vec4(1.,.77,.41,fade*.018*strength);}' }));
 const cone=mesh(lampHead,new THREE.ConeGeometry(Math.tan(.55)*2.4,2.4,64,1,true),coneMat,0,-1.4,0);cone.castShadow=cone.receiveShadow=false;
 const poolCanvas=document.createElement('canvas');poolCanvas.width=poolCanvas.height=128;const pc=poolCanvas.getContext('2d'),gradient=pc.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'#ffcb6c80');gradient.addColorStop(1,'#ffcb6c00');pc.fillStyle=gradient;pc.fillRect(0,0,128,128);
 const poolMat=own(new THREE.MeshBasicMaterial({map:own(new THREE.CanvasTexture(poolCanvas)),transparent:true,opacity:.65,depthWrite:false}));const pool=mesh(group,new THREE.PlaneGeometry(5,4),poolMat);pool.visible=false;pool.rotation.x=-Math.PI/2;
 const mug=make('tea');
 // The cup has its own fired-ceramic material; other cream desk objects are unchanged.
 const ceramic=own(new THREE.MeshPhysicalMaterial({color:0xf0e8d8,metalness:0,roughness:.19,ior:1.5,clearcoat:.85,clearcoatRoughness:.13,envMap:environment.texture,envMapIntensity:.85,bumpMap:glazeMap,bumpScale:.0007}));
 ceramic.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCupLocal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCupLocal=position;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCupLocal;').replace('#include <color_fragment>',`#include <color_fragment>
 float cupRadius=length(vCupLocal.xz);float innerWall=(1.-smoothstep(.318,.337,cupRadius))*smoothstep(.10,.28,vCupLocal.y);
 float firedGrain=sin(vCupLocal.y*185.+sin(vCupLocal.x*91.))*sin(vCupLocal.z*137.)*.003;
 diffuseColor.rgb*=mix(.94,1.,smoothstep(.035,.28,vCupLocal.y))+firedGrain;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.90,.87,.81),innerWall*.5);
 `);};ceramic.customProgramCacheKey=()=> 'desk-porcelain-glaze-v2';
 const cupPoints=[[0,0],[.26,0],[.32,.08],[.36,.61],[.355,.67],[.32,.67],[.32,.61],[.28,.09],[0,.08]].map(([x,y])=>new THREE.Vector2(x,y));
 mesh(mug,new THREE.LatheGeometry(new THREE.SplineCurve(cupPoints).getPoints(96).map(p=>new THREE.Vector2(Math.max(0,p.x),p.y)),96),ceramic);const handle=mesh(mug,new THREE.TorusGeometry(.22,.056,24,72),ceramic,.39,.36,0);handle.scale.x=.8;
 const lip=mesh(mug,new THREE.TorusGeometry(.338,.013,16,96),ceramic,0,.665,0);lip.rotation.x=Math.PI/2;
 const footMaterial=own(new THREE.MeshStandardMaterial({color:0xd2c6ac,roughness:.72,metalness:0})),foot=mesh(mug,new THREE.TorusGeometry(.255,.015,12,64),footMaterial,0,.071,0);foot.rotation.x=Math.PI/2;
 // A small glazed print follows the tapered cup wall rather than floating in front.
 const beansCanvas=document.createElement('canvas');beansCanvas.width=768;beansCanvas.height=384;const beanInk=beansCanvas.getContext('2d');
 for(const [x,y,angle]of[[264,210,-.38],[386,165,.23],[505,216,.48]]){beanInk.save();beanInk.translate(x,y);beanInk.rotate(angle);const roast=beanInk.createLinearGradient(-40,-55,42,56);roast.addColorStop(0,'#9a6947');roast.addColorStop(.48,'#71482e');roast.addColorStop(1,'#4d3023');beanInk.fillStyle=roast;beanInk.beginPath();beanInk.ellipse(0,0,40,62,0,0,Math.PI*2);beanInk.fill();beanInk.strokeStyle='#d9b990';beanInk.lineWidth=7;beanInk.lineCap='round';beanInk.beginPath();beanInk.moveTo(5,-51);beanInk.bezierCurveTo(-29,-17,27,16,-5,51);beanInk.stroke();beanInk.restore();}
 const beansTexture=own(new THREE.CanvasTexture(beansCanvas));beansTexture.colorSpace=THREE.SRGBColorSpace;beansTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const beansMaterial=own(new THREE.MeshPhysicalMaterial({map:beansTexture,transparent:true,alphaTest:.05,roughness:.24,metalness:0,clearcoat:.8,clearcoatRoughness:.13,envMap:environment.texture,envMapIntensity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 const beansPrint=mesh(mug,new THREE.CylinderGeometry(.3558,.337,.28,48,1,true,-.62,1.24),beansMaterial,0,.365,0);beansPrint.castShadow=false;beansPrint.receiveShadow=false;beansPrint.name='cup-coffee-bean-decoration';
 // One fine glazed sage band complements the small coffee motif.
 const cupAccentMaterial=own(new THREE.MeshPhysicalMaterial({color:'#82977d',metalness:0,roughness:.27,clearcoat:.75,clearcoatRoughness:.16,envMap:environment.texture,envMapIntensity:.35}));const cupAccent=mesh(mug,new THREE.CylinderGeometry(.3316,.3306,.012,96,1,true),cupAccentMaterial,0,.17,0);cupAccent.castShadow=false;cupAccent.receiveShadow=false;cupAccent.name='cup-fine-sage-band';
 const teaUniforms={time:{value:0},energy:{value:0}};
 const teaMat=own(new THREE.MeshPhysicalMaterial({color:0x6a3714,metalness:0,roughness:.13,ior:1.333,clearcoat:1,clearcoatRoughness:.065,envMap:environment.texture,envMapIntensity:.7}));
 teaMat.onBeforeCompile=shader=>{shader.uniforms.teaTime=teaUniforms.time;shader.uniforms.teaEnergy=teaUniforms.energy;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTeaLocal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTeaLocal=position;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTeaLocal;uniform float teaTime;uniform float teaEnergy;').replace('#include <color_fragment>',`#include <color_fragment>
 float teaRadius=clamp(length(vTeaLocal.xz)/.317,0.,1.);float teaEdge=smoothstep(.82,.998,teaRadius);
 diffuseColor.rgb=mix(vec3(.115,.045,.012),vec3(.30,.13,.038),pow(teaRadius,1.6)*.58);
 diffuseColor.rgb+=vec3(.085,.045,.009)*teaEdge;
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 float waves=(sin(length(vTeaLocal.xz)*52.-teaTime*2.2)+.3*sin(vTeaLocal.x*61.+vTeaLocal.z*39.-teaTime))*teaEnergy*.018;
 normal=normalize(normal+vec3(-dFdx(waves),-dFdy(waves),0.)*1.5);
 `);};teaMat.customProgramCacheKey=()=> 'desk-amber-tea-meniscus-v2';const tea=cylinder(mug,.317,.317,.012,teaMat,0,.59,0);
 const coaster=make('coaster');cylinder(coaster,.53,.53,.05,sage,0,.06,0);
 const steamMat=own(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{time:{value:0},opacity:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vUv;uniform float time;uniform float opacity;
 void main(){float y=vUv.y;float sway=sin(y*8.-time*.7)*.17+sin(y*17.+time*.35)*.045;float x=vUv.x-.5-sway;float w=.035+y*.07;float smoke=exp(-x*x/(w*w));float fade=smoothstep(0.,.15,y)*(1.-smoothstep(.35,1.,y));gl_FragColor=vec4(.8,.8,.72,smoke*fade*.18*opacity);}` }));const steam=[];
 for(let i=0;i<2;i++){const sheet=mesh(mug,new THREE.PlaneGeometry(.5,1.05),steamMat,(i-.5)*.09,1.12,i*.05);sheet.castShadow=sheet.receiveShadow=false;steam.push(sheet);}
 const notebook=make('notebook');notebook.rotation.set(.36,-.13,0);
 rounded(notebook,1.65,.07,1.13,sage,0,.08,0);rounded(notebook,1.57,.055,1.06,paper,0,.14,0);
 for(const z of [-.3,.3]){const clip=mesh(notebook,new THREE.TorusGeometry(.048,.009,8,20),gold,.9,.19,z);clip.rotation.x=Math.PI/2;}
 const noteCanvas=document.createElement('canvas');noteCanvas.width=2048;noteCanvas.height=1280;const nc=noteCanvas.getContext('2d'),noteTexture=own(new THREE.CanvasTexture(noteCanvas));noteTexture.colorSpace=THREE.SRGBColorSpace;noteTexture.anisotropy=4;
 const noteSurface=mesh(notebook,new THREE.PlaneGeometry(1.54,1.03),own(new THREE.MeshBasicMaterial({map:noteTexture,toneMapped:false})),0,.172,0);noteSurface.rotation.x=-Math.PI/2;
 let noteSketch=[],noteLeft=null;
 const turningSheets=[];
 for(let sheet=0;sheet<5;sheet++){
  const geometry=new THREE.PlaneGeometry(.77,1.03,28,8);geometry.rotateX(-Math.PI/2);geometry.translate(.385,.18+sheet*.002,0);
  const sheetMaterial=material(0xf2e7cc,.8,0);sheetMaterial.clearcoat=0;sheetMaterial.side=THREE.DoubleSide;sheetMaterial.envMapIntensity=.2;
  const page=mesh(notebook,geometry,sheetMaterial);page.visible=false;turningSheets.push(page);
 }
 let bookTarget=0,bookMix=0,bookAt=-Infinity,pageTurnAt=-Infinity,pageTurnDirection=1,bookStartMix=0,bookWidth=1440;
 const bookEase=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 function animateBook(now,reduced){
  const duration=reduced?1:1100,progress=reduced?1:bookEase((now-bookAt)/duration);bookMix=bookStartMix+(bookTarget-bookStartMix)*progress;
  const scale=.65+bookMix*1.15;notebook.scale.setScalar(scale);notebook.position.copy(homes.notebook);notebook.position.y+=bookMix*.05;notebook.rotation.x=.36*(1-bookMix);notebook.rotation.y=-.13*(1-bookMix);
  noteSurface.visible=bookMix<.99||!bookTarget||now-pageTurnAt<1100;
  turningSheets.forEach((page,index)=>{const raw=(now-Math.max(bookAt,pageTurnAt)-index*100)/700,q=bookEase(raw);page.visible=!reduced&&raw>0&&raw<1&&bookTarget===1;const attr=page.geometry.attributes.position;
   if(!page.visible)return;const angle=Math.PI*(pageTurnDirection===-1?1-q:q),curl=Math.sin(q*Math.PI)*.65;
   for(let row=0;row<=8;row++){let x=0,y=.18+index*.002;for(let col=0;col<=28;col++){const u=col/28;if(col){const theta=angle+curl*Math.sin(u*Math.PI)*((row/8-.5)*.25+1);x+=Math.cos(theta)*(.77/28);y+=Math.sin(theta)*(.77/28);}attr.setXYZ(row*29+col,x,y,(row/8-.5)*1.03+curl*Math.sin(u*Math.PI)*.025);}}attr.needsUpdate=true;page.geometry.computeVertexNormals();
  });
 }
 function drawNote(text=''){
  nc.fillStyle='#f3e7c9';nc.fillRect(0,0,2048,1280);nc.strokeStyle='#b9af913d';nc.lineWidth=2;for(let y=220;y<1200;y+=100){nc.beginPath();nc.moveTo(60,y);nc.lineTo(980,y);nc.moveTo(1070,y);nc.lineTo(1990,y);nc.stroke();}
  const fold=nc.createLinearGradient(980,0,1070,0);fold.addColorStop(0,'#00000000');fold.addColorStop(.5,'#77623a40');fold.addColorStop(1,'#00000000');nc.fillStyle=fold;nc.fillRect(980,0,90,1280);
  nc.fillStyle='#394834';
  if(noteLeft){nc.font='italic 56px Georgia';let line='',y=260;for(const word of (noteLeft.text||'').split(/\s+/)){if(nc.measureText(line+' '+word).width>810){nc.fillText(line,85,y);y+=85;line=word;if(y>1100)break;}else line+=(line?' ':'')+word;}if(y<=1100)nc.fillText(line,85,y);nc.strokeStyle='#40503a';nc.lineWidth=3;for(const path of noteLeft.strokes||[]){nc.beginPath();path.forEach(([x,y],i)=>i?nc.lineTo(60+x*900,100+y*1100):nc.moveTo(60+x*900,100+y*1100));nc.stroke();}}
  else{nc.font='italic 58px Georgia';nc.fillText('A little note from Basit',85,160);nc.font='italic 66px Georgia';['Stay curious.','Keep building.','Make a little room','for wonder.'].forEach((line,i)=>nc.fillText(line,100,340+i*105));}
  nc.font='italic 56px Georgia';const words=text.split(/\s+/);let line='',y=260;for(const word of words){if(nc.measureText(line+' '+word).width>810){nc.fillText(line,1110,y);y+=85;line=word;if(y>1100)break;}else line+=(line?' ':'')+word;}if(y<=1100)nc.fillText(line,1110,y);nc.strokeStyle='#40503a';nc.lineWidth=3;for(const line of (typeof noteSketch==='undefined'?[]:noteSketch)){nc.beginPath();line.forEach(([x,y],i)=>i?nc.lineTo(1060+x*940,100+y*1100):nc.moveTo(1060+x*940,100+y*1100));nc.stroke();}noteTexture.needsUpdate=true;
 }drawNote();
 document.fonts.ready.then(()=>{if(!dead)drawNote(noteText)});
 const pencil=make('pencil');
 const stylusWhite=material(0xf4f2eb,.3,.02),stylusTip=material(0xb2b5aa,.45,.05);
 const shaft=mesh(pencil,new THREE.CylinderGeometry(.022,.022,.92,24),stylusWhite);shaft.rotation.z=Math.PI/2;
 const tip=mesh(pencil,new THREE.ConeGeometry(.022,.10,20),stylusWhite,.51,0,0);tip.rotation.z=-Math.PI/2;
 ball(pencil,.006,stylusTip,.56,0,0);ball(pencil,.022,stylusWhite,-.46,0,0);
 const band=cylinder(pencil,.0225,.0225,.008,stylusTip,-.38,0,0);band.rotation.z=Math.PI/2;
 const smile=make('smile'),smileCanvas=document.createElement('canvas');smileCanvas.width=smileCanvas.height=128;const sm=smileCanvas.getContext('2d');sm.fillStyle='#ecc25f';sm.fillRect(0,0,128,128);sm.strokeStyle='#273321';sm.lineWidth=5;sm.beginPath();sm.arc(64,64,48,0,Math.PI*2);sm.stroke();sm.beginPath();sm.arc(46,48,4,0,Math.PI*2);sm.arc(82,48,4,0,Math.PI*2);sm.fillStyle='#273321';sm.fill();sm.beginPath();sm.arc(64,64,27,.15,Math.PI-.15);sm.stroke();
 const smileTexture=own(new THREE.CanvasTexture(smileCanvas));smileTexture.colorSpace=THREE.SRGBColorSpace;mesh(smile,new THREE.CircleGeometry(.13,32),own(new THREE.MeshBasicMaterial({map:smileTexture,toneMapped:false})));smile.position.set(1.65,1.4,1.247);
 const sticker=new THREE.Group();group.add(sticker);sticker.position.set(.2,.56,1.234);items.rbm=sticker;sticker.rotation.z=-.065;
 rounded(sticker,.64,.25,.018,cream);const stickerCanvas=document.createElement('canvas');stickerCanvas.width=512;stickerCanvas.height=200;const st=stickerCanvas.getContext('2d');st.fillStyle='#e9e2ca';st.fillRect(0,0,512,200);st.strokeStyle='#506847';st.lineWidth=6;st.strokeRect(15,15,482,170);st.fillStyle='#314c36';st.textAlign='center';st.font='bold 100px Georgia';st.fillText('RBM',256,133);const stickerTexture=own(new THREE.CanvasTexture(stickerCanvas));stickerTexture.colorSpace=THREE.SRGBColorSpace;mesh(sticker,new THREE.PlaneGeometry(.61,.235),own(new THREE.MeshPhysicalMaterial({map:stickerTexture,color:0xffffff,roughness:.38,clearcoat:.7,envMap:environment.texture,envMapIntensity:.22})),0,0,.012);
 let rbmAt=-Infinity;
 let dead=false,mobile=false,noteText='',level=1,growth=0,displayGrowth=0,on=false,brightness=0,yaw=0,tilt=-.45,lampHeight=1,armAngle=.627,armReach=0,sipAt=-Infinity,waterAt=-Infinity,smileAt=-Infinity,previous=0,plantHovered=false,plantHoverBlend=0;
 let pencilHeld=false;
 const homes={};let jugDragging=false,jugDragPosition=new THREE.Vector3(),pourFrom=new THREE.Vector3(),pourTarget=new THREE.Vector3(),pendingWater=false,hoverPour=false,pourTilt=0,waterings=0,returnAt=-Infinity,returnFrom=new THREE.Vector3(),flowerFlightAt=-Infinity;const flyingFlowers=flowers.map(f=>{const clone=f.clone(true);clone.visible=false;group.add(clone);return clone;});
 const layout=width=>{
  bookWidth=width;mobile=width<=600;const scale=mobile?.60:1;
  const positions=mobile?{plant:[-1.52,-1.5,2],water:[-2.10,-1.5,1.9],lamp:[-.35,-1.5,1.8],tea:[1.65,-1.5,2],coaster:[1.65,-1.5,2],notebook:[.10,-1.5,3.6],pencil:[.55,-1.20,3.7]}:{plant:[-5.15,0,.45],water:[-6.05,0,2.5],lamp:[-3.45,0,.25],tea:[4.50,0,2.0],coaster:[4.50,0,2.0],notebook:[-3.35,.05,5.7],pencil:[-3.62,.22,5.72]};
  for(const[id,p]of Object.entries(positions)){items[id].position.set(...p);items[id].scale.setScalar(scale*(id==='plant'?.88:id==='water'?.72:id==='notebook'||id==='pencil'?.65:1));homes[id]=new THREE.Vector3(...p);}
  ['plant','water','lamp','tea','notebook'].forEach((id,i)=>{contactShadows[i].position.set(positions[id][0],-.02,positions[id][2]);if(id==='notebook')contactShadows[i].scale.set(.85,.7,1);});
  pencil.rotation.set(0,-.55,-.35);pool.position.set(mobile?-.25:-3.1,mobile?-1.48:.012,2);pool.scale.setScalar(mobile?.55:1);
 };
 function positionLamp(){
  const hingeY=1.55+(lampHeight-1),upperLength=.988+(lampHeight-1)*.5;lampHead.position.set(.16-.06*armReach,hingeY+.8+(lampHeight-1)*.5-.55*armReach,2.6*armReach);joints[1].position.y=hingeY;joints[2].position.copy(lampHead.position);grip.position.y=(.16+hingeY)/2;
  lowerArms.forEach((arm,i)=>{const start=new THREE.Vector3(0,.16,(i-.5)*.09),end=new THREE.Vector3(-.42,hingeY,(i-.5)*.09),delta=end.clone().sub(start);arm.position.copy(start.add(end).multiplyScalar(.5));arm.scale.y=delta.length()/arm.geometry.parameters.height;arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());});
  upperArms.forEach((arm,i)=>{const start=new THREE.Vector3(-.42,hingeY,(i-.5)*.09),end=new THREE.Vector3(lampHead.position.x,lampHead.position.y,lampHead.position.z+(i-.5)*.09),delta=end.clone().sub(start);arm.position.copy(start.add(end).multiplyScalar(.5));arm.scale.y=delta.length()/arm.geometry.parameters.height;arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());});
 }
 function update(now,reduced=false){
  desktopMat.color.set(document.documentElement.dataset.theme==='light'?0x88927e:0x263328);
  const dt=Math.min(.05,previous?(now-previous)/1000:1/30);previous=now;
  const blend=reduced?1:1-Math.exp(-dt*7);displayGrowth+=(growth-displayGrowth)*blend;brightness+=((on?1:0)-brightness)*blend;plantHoverBlend+=((plantHovered?1:0)-plantHoverBlend)*blend;
  foliage.scale.setScalar((.76+displayGrowth*.19)*(1+plantHoverBlend*.035));flowers.forEach((f,i)=>{const bloom=Math.max(0,Math.min(1,(displayGrowth-1)*1.5-i*.07));f.scale.setScalar(Math.max(.001,bloom));f.visible=bloom>.01;});
  const breeze=reduced?0:Math.sin(now*.00065)*.55+Math.sin(now*.00155)*.3+Math.cos(now*.00038)*.15,rainRipple=stream.visible&&!reduced?Math.sin(now*.018)*.024:0,hoverRustle=reduced?0:plantHoverBlend*Math.sin(now*.009)*.038;
  foliage.rotation.set(reduced?0:Math.cos(now*.00048)*.016+plantHoverBlend*.02,0,reduced?0:breeze*.024+hoverRustle*.6);
  branches.forEach(({group:b,phase,flex})=>{
   if(reduced){b.rotation.set(0,0,0);return;}
   const gust=Math.sin(now*.00095+phase)*.65+Math.sin(now*.0021+phase*1.7)*.35;
   const rustle=plantHoverBlend*Math.sin(now*.011+phase*2.1)*.045;
   b.rotation.set(Math.cos(now*.0008+phase)*flex*.75+rainRipple+rustle*.5,0,gust*flex+breeze*.014+rustle);
  });
  leaves.forEach(({mesh:leaf,baseRotX,phase})=>{
   if(reduced){leaf.rotation.x=baseRotX;leaf.rotation.z=-.1;return;}
   const leafRustle=plantHoverBlend*Math.sin(now*.013+phase*1.8)*.06;
   leaf.rotation.x=baseRotX+Math.sin(now*.0013+phase)*.042+rainRipple*1.2+leafRustle;
   leaf.rotation.z=-.1+Math.cos(now*.0011+phase)*.048+leafRustle*.8;
  });
  aroma.forEach((p,i)=>{p.visible=growth>=2&&!reduced;const t=(now*.00017+i/6)%1;p.position.set(Math.sin(t*5+i)*.24,1.25+t*.9,Math.cos(i)*.2);p.scale.setScalar(Math.sin(t*Math.PI));});
  animateBook(now,reduced);
  positionLamp();
  const inclination=(tilt+1.2)/1.9*1.75;lampHead.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),new THREE.Vector3(Math.sin(yaw)*Math.sin(inclination),-Math.cos(inclination),Math.cos(yaw)*Math.sin(inclination)));coneMat.uniforms.strength.value=brightness;lampLight.intensity=52*brightness;bulbMat.emissiveIntensity=brightness*3;poolMat.opacity=brightness*.42;pool.position.x=(mobile?-.25:-3.1)+Math.sin(yaw)*1.5;pool.position.z=2+tilt*.5;
  const sip=(now-sipAt)/1400,lift=sip>=0&&sip<1&&!reduced?Math.sin(Math.PI*sip):0;
  mug.position.copy(homes.tea);mug.position.y+=lift*(mobile?.32:.55);mug.rotation.set(lift*.12,0,-lift*.35);
  tea.position.y+=(.10+level*.55-tea.position.y)*blend;const teaRadius=.276+.041*Math.max(0,Math.min(1,(tea.position.y-.1)/.55));tea.scale.set(teaRadius/.317,1,teaRadius/.317);tea.visible=level>0||tea.position.y>.115;teaUniforms.time.value=reduced?0:now/1000;teaUniforms.energy.value=reduced?0:.12+lift*.75;steamMat.uniforms.time.value=now/1000;steamMat.uniforms.opacity.value=level>0?1:0;steam.forEach(line=>line.visible=level>0&&!reduced);
  const pouring=(now-waterAt)/2400,water=jugDragging&&hoverPour;
  if(pendingWater&&pouring>=1){pendingWater=false;waterings++;growth=Math.min(3,waterings*.6);if(waterings===5)flowerFlightAt=now;onChange?.({level:Math.round(level*100),growth,on,yaw,tilt,height:lampHeight,armAngle,armReach,waterings,flowerFlight:waterings===5});}
  jug.rotation.z=0;stream.visible=water&&now-waterAt>180&&!reduced;
  if(jugDragging){jug.position.lerp(jugDragPosition,reduced?1:1-Math.exp(-dt*24));pourTilt+=((hoverPour?-.6:-.08)-pourTilt)*(reduced?1:1-Math.exp(-dt*10));jug.rotation.z=pourTilt;}
  else {const returning=reduced?1:THREE.MathUtils.smoothstep((now-returnAt)/450,0,1);if(now-returnAt<450)jug.position.copy(returnFrom).lerp(homes.water,returning);else jug.position.copy(homes.water);}
  if(stream.visible){group.updateMatrixWorld(true);const start=jug.localToWorld(new THREE.Vector3(.83,.45,0)),end=plant.localToWorld(new THREE.Vector3(0,.62,0));const attr=stream.geometry.attributes.position;for(let i=0;i<17;i++){const t=i/16;attr.setXYZ(i,start.x+(end.x-start.x)*t,start.y+(end.y-start.y)*t*t,start.z+(end.z-start.z)*t);}attr.needsUpdate=true;stream.geometry.computeBoundingSphere();}
  const flowerTime=(now-flowerFlightAt)/5000,flight=flowerTime>=0&&flowerTime<1&&!reduced;
  flowers.forEach((flower,i)=>{flower.visible=!flight&&displayGrowth>1.05;const flyer=flyingFlowers[i];flyer.visible=flight;if(!flight)return;group.updateMatrixWorld(true);const home=flower.getWorldPosition(new THREE.Vector3()),angle=i/flowers.length*Math.PI*2+flowerTime*Math.PI*2;
   const orbit=new THREE.Vector3(Math.cos(angle)*5.45,3.3+Math.sin(angle)*2.65,2.4+Math.sin(angle*2)*.25);
   const enter=THREE.MathUtils.smoothstep(flowerTime,0,.16),exit=THREE.MathUtils.smoothstep(flowerTime,.82,1);flyer.position.copy(home).lerp(orbit,enter).lerp(home,exit);flyer.scale.setScalar(.92+Math.sin(flowerTime*Math.PI)*.25);flyer.rotation.set(Math.PI*.35+Math.sin(angle)*.15,angle*.4,Math.sin(angle*2)*.25);
  });
  group.updateMatrixWorld(true);pencil.position.copy(notebook.localToWorld(new THREE.Vector3(.9,.21,0)));pencil.quaternion.copy(notebook.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2));pencil.scale.setScalar(notebook.scale.x*.65);pencil.visible=!pencilHeld;
  const stickerBeat=(now-rbmAt)/1300,stickerWiggle=stickerBeat>=0&&stickerBeat<1&&!reduced?Math.sin(stickerBeat*Math.PI*4)*Math.sin(stickerBeat*Math.PI):0;sticker.rotation.z=-.065+stickerWiggle*.1;sticker.rotation.y=stickerWiggle*.12;sticker.rotation.x=stickerWiggle*.06;sticker.position.z=1.234+Math.abs(stickerWiggle)*.025;
  const joy=(now-smileAt)/1000;smile.rotation.z=joy>=0&&joy<1&&!reduced?Math.sin(joy*Math.PI*4)*.2:0;
  return true;
 }
 const command=(action,data={})=>{
  const now=performance.now();if(action==='sip'&&now-sipAt>=1400&&level>0){level=Math.max(0,Math.round((level-.2)*10)/10);sipAt=now;}
  if(action==='refill'){level=1;sipAt=-Infinity;}
  if(action==='jug-start'&&!jugDragging){pendingWater=false;hoverPour=false;jugDragging=true;hoverPour=false;pourTilt=0;jugDragPosition.copy(jug.position);jugDragPosition.y+=.22;}
  if(action==='jug-drag'&&jugDragging){jugDragPosition.set(data.point.x,Math.max(.15,data.point.y),data.point.z);}
  if(action==='jug-hover'&&jugDragging&&Boolean(data.overPlant)!==hoverPour){hoverPour=Boolean(data.overPlant);pendingWater=hoverPour;if(hoverPour)waterAt=now;}
  if(action==='jug-drop'&&jugDragging){jugDragging=false;hoverPour=false;pendingWater=false;returnFrom.copy(jug.position);returnAt=now;}
  if(action==='lamp')on=!on;
  if(action==='aim'){yaw=(((data.yaw??yaw)+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;tilt=Math.max(-1.2,Math.min(.7,data.tilt??tilt));}
  if(action==='height'){lampHeight=Math.max(.65,Math.min(1.5,data.height??lampHeight));positionLamp();group.updateMatrixWorld(true);}
  if(action==='arm'){armReach=Math.max(0,Math.min(1.15,data.reach??armReach));positionLamp();group.updateMatrixWorld(true);const origin=lampHead.getWorldPosition(new THREE.Vector3()),target=notebook.localToWorld(new THREE.Vector3(0,.17,0)),direction=target.sub(origin).normalize();yaw=Math.atan2(direction.x,direction.z);const inclination=Math.acos(THREE.MathUtils.clamp(-direction.y,-1,1));tilt=THREE.MathUtils.clamp(inclination/1.75*1.9-1.2,-1.2,.7);}

  if(action==='book-open'){bookStartMix=bookMix;bookTarget=data.open?1:0;bookAt=now;}
  if(action==='book-turn'){pageTurnDirection=data.direction===-1?-1:1;pageTurnAt=now;}
  if(action==='pencil')pencilHeld=Boolean(data.held);
  if(action==='note'){noteLeft=data.left||null;noteText=data.text||'';noteSketch=Array.isArray(data.strokes)?data.strokes:[];drawNote(noteText);}
  if(action==='rbm')rbmAt=now;
  if(action==='smile')smileAt=now;
  if(action==='plant-hover')plantHovered=Boolean(data.hovered);
  onChange?.({level:Math.round(level*100),growth,on,yaw,tilt,height:lampHeight,armAngle,armReach,waterings,flowerFlight:false});
 };
 return{group,items,setDeskBlend:value=>{desktopMat.opacity=1-Math.max(0,Math.min(1,value));},getLampBrightness:()=>brightness,getNotebookCamera:()=>({target:notebook.localToWorld(new THREE.Vector3(0,.183,0)),width:1.8*notebook.scale.x,height:1.15*notebook.scale.x}),isBookMoving:()=>Math.min(performance.now()-bookAt,performance.now()-pageTurnAt)<1250,isLayoutMoving:()=>Math.min(performance.now()-bookAt,performance.now()-pageTurnAt)<1250||jugDragging||performance.now()-returnAt<550,getBookCorners:()=>[[-.77,.183,-.515],[.77,.183,-.515],[.77,.183,.515],[-.77,.183,.515]].map(p=>notebook.localToWorld(new THREE.Vector3(...p))),getJugPoint:()=>jug.position.clone(),getPourPoints:()=>{group.updateMatrixWorld(true);return{spout:jugDragging?jugDragPosition.clone().add(new THREE.Vector3(.83*.72,.45*.72,0)):jug.localToWorld(new THREE.Vector3(.83,.45,0)),body:jugDragging?jugDragPosition.clone().add(new THREE.Vector3(0,.35*.72,0)):jug.localToWorld(new THREE.Vector3(0,.35,0)),target:plant.localToWorld(new THREE.Vector3(-.18,1.0,0))};},getHingePoint:()=>joints[1].getWorldPosition(new THREE.Vector3()),getLampPoint:()=>lampHead.getWorldPosition(new THREE.Vector3()),getStemPoints:()=>[new THREE.Vector3(0,.16,0),new THREE.Vector3(-.42,1.55+(lampHeight-1),0)].map(p=>lamp.localToWorld(p)),layout,update,command,setVisible:value=>{group.visible=value;},dispose:()=>{dead=true;scene.remove(group);}};
}
