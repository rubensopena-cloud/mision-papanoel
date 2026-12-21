(()=>{
 /* Muelles al estilo Apple: amortiguación + respuesta, convertidos a curvas CSS linear() */
 const curve=(z,r)=>{
  const w=2*Math.PI/r,wd=w*Math.sqrt(Math.max(0,1-z*z));
  const x=t=>z<1?1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t)):1-Math.exp(-w*t)*(1+w*t);
  let T=0;for(let t=0;t<3;t+=1/480)if(Math.abs(1-x(t))>.001)T=t;T+=1/480;
  const p=[];for(let i=0;i<=40;i++)p.push(+x(T*i/40).toFixed(4));p[40]=1;
  return{e:'linear('+p.join(',')+')',d:+T.toFixed(3)};
 };
 const ok=!!(window.CSS&&CSS.supports&&CSS.supports('transition-timing-function','linear(0, 1)'));
 const S={smooth:curve(1,.42),snap:curve(1,.28),bounce:curve(.72,.42),flip:curve(.82,.5),stamp:curve(.6,.36)};
 const root=document.documentElement.style;
 for(const k in S){S[k].ok=ok;if(ok){root.setProperty('--'+k,S[k].e);root.setProperty('--'+k+'-d',S[k].d+'s')}}
 window.SPR=S;
 window.EZ=k=>ok?S[k].e:'cubic-bezier(.32,.72,0,1)';
 /* Muelle en JavaScript: parte del valor actual y hereda la velocidad (para gestos) */
 window.springTo=({from,to,v=0,z=1,resp=.4,onUpdate,onDone})=>{
  const k=(2*Math.PI/resp)**2,c=4*Math.PI*z/resp;let x=from,vel=v,last=null,id=0,live=true;
  const step=t=>{if(!live)return;if(last===null)last=t;const dt=Math.min(.05,(t-last)/1000);last=t;
   const n=Math.max(1,Math.ceil(dt*240)),h=dt/n;
   for(let i=0;i<n;i++){const a=-k*(x-to)-c*vel;vel+=a*h;x+=vel*h}
   if(Math.abs(x-to)<.002&&Math.abs(vel)<.02){x=to;vel=0;onUpdate(x);live=false;onDone&&onDone();return}
   onUpdate(x);id=requestAnimationFrame(step)};
  id=requestAnimationFrame(step);
  return{stop(){live=false;cancelAnimationFrame(id)},get v(){return vel},get x(){return x}};
 };
 /* Proyección de la inercia (la misma función que usa Apple) */
 window.project=(v,d=.998)=>v/1000*d/(1-d);
 window.rubber=(o,dim,c=.55)=>o*dim*c/(dim+c*Math.abs(o));
 window.velOf=(s,e)=>{const pts=s.concat([{t:e.timeStamp,y:e.clientY}]).filter(p=>e.timeStamp-p.t<=100);
  if(pts.length<2)return 0;const a=pts[0],b=pts[pts.length-1],dt=(b.t-a.t)/1000;return dt>.004?(b.y-a.y)/dt:0};
 window.buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
 /* En iPhone, :active solo funciona si hay un oyente de toque */
 addEventListener('touchstart',()=>{},{passive:true});
})();
