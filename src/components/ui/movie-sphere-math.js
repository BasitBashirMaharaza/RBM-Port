// Quaternion helpers keep drag/flick motion continuous in both axes.
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
export const normal=q=>{const n=Math.hypot(...q)||1;return q.map(x=>x/n)};
export const axis=(v,angle)=>{const n=Math.hypot(...v)||1,s=Math.sin(angle/2)/n;return [Math.cos(angle/2),v[0]*s,v[1]*s,v[2]*s]};
export const rotate=(q,v)=>{const p=mul(mul(q,[0,...v]),[q[0],-q[1],-q[2],-q[3]]);return p.slice(1)};
export const between=(a,b)=>{const c=clamp(a.reduce((s,x,i)=>s+x*b[i],0),-1,1);if(c>.99999)return [1,0,0,0];return axis(c<-.99999?[0,1,0]:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],Math.acos(c))};
export const slerp=(a,b,t)=>{let c=a.reduce((s,x,i)=>s+x*b[i],0);if(c<0){b=b.map(x=>-x);c=-c}if(c>.9995)return normal(a.map((x,i)=>x+(b[i]-x)*t));const th=Math.acos(clamp(c,-1,1)),sn=Math.sin(th);return a.map((x,i)=>(Math.sin((1-t)*th)*x+Math.sin(t*th)*b[i])/sn)};
export const fibonacci=(n,i,off=0)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),t=Math.PI*(3-Math.sqrt(5))*i+off;return [Math.cos(t)*r,y,Math.sin(t)*r]};
