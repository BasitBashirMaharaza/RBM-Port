import * as THREE from 'three';

// Physical desk objects: the cable remains on the desk and only its two loose ends flex.
export function createDeskEarPods(parent,keep,rounded){
 const group=new THREE.Group();parent.add(group);
 const ivory=keep(new THREE.MeshPhysicalMaterial({color:'#dfe4da',roughness:.27,metalness:0,clearcoat:.65,clearcoatRoughness:.18,envMapIntensity:.5}));
 const cord=keep(new THREE.MeshStandardMaterial({color:'#d6dcd2',roughness:.5})),grille=keep(new THREE.MeshStandardMaterial({color:'#202a28',roughness:.62})),mark=keep(new THREE.MeshStandardMaterial({color:'#6e7770',roughness:.6}));
 const sphere=keep(new THREE.SphereGeometry(1,36,24)),cylinder=keep(new THREE.CylinderGeometry(.052,.047,.43,24));
 function ellipsoid(parent,material,position,scale){const mesh=new THREE.Mesh(sphere,material);mesh.position.set(...position);mesh.scale.set(...scale);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 const rests=[new THREE.Vector3(-4.02,0,3.42),new THREE.Vector3(-3.63,0,3.88)];
 const buds=rests.map((rest,index)=>{
  const object=new THREE.Group();object.position.copy(rest);object.rotation.y=index===0?-.1:.1;group.add(object);
  ellipsoid(object,ivory,[0,.16,0],[.205,.144,.23]);
  const stem=new THREE.Mesh(cylinder,ivory);stem.rotation.z=-Math.PI/2;stem.position.set(.32,.14,-.015);stem.castShadow=true;object.add(stem);
  ellipsoid(object,ivory,[.515,.14,-.015],[.065,.05,.05]);
  // The angled main acoustic outlet and the small outer vent distinguish wired EarPods.
  const rim=ellipsoid(object,ivory,[-.065,.277,.018],[.068,.017,.118]);rim.rotation.z=.22;
  const outlet=ellipsoid(object,grille,[-.067,.291,.018],[.043,.009,.087]);outlet.rotation.y=-.17;
  ellipsoid(object,grille,[-.025,.15,.222],[.032,.058,.009]);
  return{object,rest,velocity:new THREE.Vector3(),held:false,keyboard:false};
 });
 const remote=new THREE.Group();remote.position.set(.18,.015,3.48);group.add(remote);
 const shell=rounded(remote,1.02,.2,.115,.095,ivory);shell.rotation.x=-Math.PI/2;shell.position.y=.105;
 const middle=rounded(remote,.24,.12,.009,.055,keep(new THREE.MeshStandardMaterial({color:'#e2e6df',roughness:.38})));middle.rotation.x=-Math.PI/2;middle.position.y=.197;
 const signs=[];
 for(const [index,x]of[-.35,.35].entries()){
  const sign=new THREE.Group();sign.position.set(x,.199,0);remote.add(sign);
  const line=rounded(sign,.085,.009,.007,.004,mark);line.rotation.x=-Math.PI/2;
  if(index===0){const vertical=rounded(sign,.009,.085,.007,.004,mark);vertical.rotation.x=-Math.PI/2;}
  signs.push(sign);
 }
 function curve(points){return new THREE.CatmullRomCurve3(points.map(p=>p.isVector3?p.clone():new THREE.Vector3(...p)),false,'centripetal');}
 function wire(points,segments=56){const path=curve(points),geometry=keep(new THREE.TubeGeometry(path,segments,.017,8,false)),mesh=new THREE.Mesh(geometry,cord);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return{path,geometry,segments};}
 const join=new THREE.Vector3(-2.58,.055,3.59);
 wire([join,[-1.7,.045,3.43],[-.8,.045,3.43],[-.35,.065,3.48]],48);
 // No exposed plug: the plain wire disappears beneath the tablet's lower-right edge.
 wire([[.70,.065,3.48],[2.0,.045,3.52],[3.75,.045,3.49],[4.42,.05,3.32],[4.5,.075,3.08],[4.0,.09,2.8]],72);
 ellipsoid(group,ivory,[-2.58,.07,3.59],[.095,.039,.04]);
 function budCurve(bud){const tip=bud.object.localToWorld(new THREE.Vector3(.565,.14,-.015));group.worldToLocal(tip);return[tip,tip.clone().add(new THREE.Vector3(.16,-.03,0)),new THREE.Vector3(-2.95,.055,bud.rest.z*.6+join.z*.4),join];}
 group.updateMatrixWorld(true);const looseWires=buds.map(b=>wire(budCurve(b),40));
 function updateWire(wire,points){wire.path.points=points.map(p=>p.clone());wire.path.updateArcLengths();const frames=wire.path.computeFrenetFrames(wire.segments,false),positions=wire.geometry.attributes.position,normals=wire.geometry.attributes.normal;
  for(let i=0;i<=wire.segments;i++){const center=wire.path.getPointAt(i/wire.segments);for(let j=0;j<=8;j++){const angle=j/8*Math.PI*2,normal=frames.normals[i].clone().multiplyScalar(-Math.cos(angle)).addScaledVector(frames.binormals[i],Math.sin(angle)),at=i*9+j;positions.setXYZ(at,center.x+.017*normal.x,center.y+.017*normal.y,center.z+.017*normal.z);normals.setXYZ(at,normal.x,normal.y,normal.z);}}
  positions.needsUpdate=normals.needsUpdate=true;wire.geometry.computeBoundingSphere();
 }
 let dirty=true,drag=null,pressed=null;const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.15),pointer=new THREE.Vector2(),intersection=new THREE.Vector3();
 function pointerOnDesk(clientX,clientY,camera,rect){pointer.set((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);if(!ray.ray.intersectPlane(plane,intersection))return null;group.updateMatrixWorld(true);return group.worldToLocal(intersection.clone());}
 function clampBud(bud,position){const offset=position.clone().sub(bud.rest);offset.x=THREE.MathUtils.clamp(offset.x,-.34,.34);offset.z=THREE.MathUtils.clamp(offset.z,-.12,.28);offset.y=.07;bud.object.position.copy(bud.rest).add(offset);dirty=true;}
 function release(){for(const bud of buds){bud.held=bud.keyboard=false;}drag=null;pressed=null;dirty=true;}
 function command(detail,camera,rect){const bud=buds[detail.index];
  if(detail.action==='grab'&&bud){if(drag)return;const point=pointerOnDesk(detail.x,detail.y,camera,rect);if(!point)return;drag={index:detail.index,pointerId:detail.pointerId,point,position:bud.object.position.clone()};bud.held=true;bud.keyboard=false;bud.velocity.set(0,0,0);bud.object.position.y=.07;dirty=true;}
  if(detail.action==='move'&&drag&&detail.pointerId===drag.pointerId){const point=pointerOnDesk(detail.x,detail.y,camera,rect);if(point)clampBud(buds[drag.index],drag.position.clone().add(point.sub(drag.point)));}
  if(detail.action==='release'&&(detail.pointerId===undefined||!drag||detail.pointerId===drag.pointerId))release();
  if(detail.action==='nudge'&&bud){bud.held=bud.keyboard=true;bud.velocity.set(0,0,0);clampBud(bud,bud.object.position.clone().add(new THREE.Vector3(detail.dx||0,0,detail.dz||0)));}
  if(detail.action==='press'){pressed=detail.direction>0?0:1;dirty=true;}
  if(detail.action==='unpress'){pressed=null;dirty=true;}
 }
 function tick(dt,reduced){let changed=dirty,moving=false;dirty=false;
  for(const bud of buds){if(bud.held)continue;const delta=bud.rest.clone().sub(bud.object.position);if(delta.lengthSq()>.0000002||bud.velocity.lengthSq()>.0000002){if(reduced){bud.object.position.copy(bud.rest);bud.velocity.set(0,0,0);}else{bud.velocity.addScaledVector(delta,180*dt).multiplyScalar(Math.exp(-26*dt));bud.object.position.addScaledVector(bud.velocity,dt);if(bud.object.position.distanceToSquared(bud.rest)<.0000002&&bud.velocity.lengthSq()<.0000002){bud.object.position.copy(bud.rest);bud.velocity.set(0,0,0);}else moving=true;}changed=true;}}
  for(let i=0;i<2;i++){const target=pressed===i?.191:.199,old=signs[i].position.y;signs[i].position.y=reduced?target:THREE.MathUtils.lerp(old,target,1-Math.exp(-dt*30));if(Math.abs(old-signs[i].position.y)>.00001){changed=true;moving=true;}}
  if(changed){group.updateMatrixWorld(true);buds.forEach((bud,i)=>updateWire(looseWires[i],budCurve(bud)));}
  return{changed,moving};
 }
 function layout(mobile){release();buds[1].rest.set(mobile?-3.4:-3.63,0,mobile?4.07:3.88);for(const bud of buds){bud.object.position.copy(bud.rest);bud.velocity.set(0,0,0);}group.visible=true;group.scale.setScalar(mobile?.64:1);group.position.set(0,0,mobile?2.14:0);group.updateMatrixWorld(true);dirty=true;}
 return{group,buds,remote,layout,command,tick,release,get dragging(){return Boolean(drag);}};
}
