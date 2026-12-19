// A perspective camera orbiting a single 3D point set. Only repaint on interaction.
function geneScene(host,graph,camera,space,pick,openCurrent){
 const canvas=$('canvas',host),g=canvas.getContext('2d'),{nodes,lookup}=graph;
 const images=new Map(),touches=new Map(),zoomLabel=$('.zoomLabel',host);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let w,h,frame,flight,spin=false,hover=null,grab=null,stopped=false,prev=0;
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 function request(){
  if(!frame&&!stopped)frame=requestAnimationFrame(draw);
 }
 function badge(id){
  if(!images.has(id)){
   const img=new Image();img.onload=request;img.src=LOGOS[id];images.set(id,img);
  }
  return images.get(id);
 }
 function reset(){
  Object.assign(camera,{yaw:0,tilt:.56,x:0,y:0,scale:1});setSpin(false);request();
 }
 function project(x,y,z){
  const {yaw,tilt,scale}=camera;
  // In plan view Z points down the page. In orbit view the vertical axis is Y.
  const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.sin(tilt),q=Math.cos(tilt);
  const u=x*c-z*s,v=z*c+x*s;
  const depth=space?v*q+y*p:0;
  const distance=graph.linux?4.9:8;
  const k=scale*distance/(distance-depth);
  const a=space?v*p-(y-.1)*q:z;
  const unit=Math.min(w*(graph.linux?.435:.417),h*.795);
  return {x:w/2+camera.x+k*u*(space?unit:w*.443),
   y:h*.485+camera.y+k*a*(space?Math.min(h*(graph.linux?.78:.765),unit*1.56):h*.441),depth,k};
 }
 function path(x,y,r,s=r){g.beginPath();g.ellipse(x,y,r,s,0,0,Math.PI*2)}
 function dot(x,y,r,c){path(x,y,r);g.fillStyle=c;g.fill()}
 function glow(x,y,r,c){
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,c+'ae');grad.addColorStop(.36,c+'44');grad.addColorStop(1,c+'00');dot(x,y,r,grad);
 }
 function floor(){
  g.clearRect(0,0,w,h);
  for(let i=1;i<220;i++)dot((i*487.215)%w,(i*i*2.699)%h,i%11?.55:1,'#8ed6ff60');
  if(!space)return;
  for(let i=1;i<=12;i++){
   g.beginPath();
   for(let a=0;a<=128;a++){
    const b=a*Math.PI/64,pt=project(i*.105*Math.cos(b),-.16,i*.105*Math.sin(b));
    if(!a)g.moveTo(pt.x,pt.y);else g.lineTo(pt.x,pt.y);
   }
   g.strokeStyle=i%3?'#52acff28':'#55bcff51';g.lineWidth=.75;g.stroke();
  }
  const mid=project(0,-.16,0);
  g.beginPath();
  for(let a=0;a<36;a++){
   const p=project(1.26*Math.sin(a*Math.PI/18),-.16,1.26*Math.cos(a*Math.PI/18));
   g.moveTo(mid.x,mid.y);g.lineTo(p.x,p.y);
  }
  g.strokeStyle='#508ce827';g.stroke();
  glow(mid.x,mid.y,68,'#1f90f0');
 }
 function line(n,link,lit){
  const parent=lookup.get(link.id);if(!parent)return;
  const a=parent.screen,b=n.screen;
  g.beginPath();g.moveTo(a.x,a.y);
  if(space){
   const m=project((n.x+parent.x)/2,(n.y+parent.y)/2+Math.min(.15,Math.abs(n.x-parent.x)*.22),(n.z+parent.z)/2);
   g.quadraticCurveTo(m.x,m.y,b.x,b.y);
  }else if(n.root||parent.root){
   const mx=(a.x+b.x)/2;g.bezierCurveTo(mx,a.y,mx,b.y,b.x,b.y);
  }else g.lineTo(b.x,b.y);
  const color=lit?'#bffaff':n.color;
  g.strokeStyle=color;g.globalAlpha=lit?1:n.major||!graph.linux?.69:.28;
  if(!graph.linux)g.setLineDash(link.edge==='next'?[4,3]:link.edge==='use'?[1,4]:[]);
  if(lit||n.major){
   g.lineWidth=lit?6:3;const opacity=g.globalAlpha;g.globalAlpha*=.14;g.stroke();g.globalAlpha=opacity;
  }
  g.lineWidth=lit?2:n.major?1.4:.85;g.stroke();g.globalAlpha=1;g.setLineDash([]);
  if(!graph.linux){
   const angle=Math.atan2(b.y-a.y,b.x-a.x),r=n.radius+4;
   if(Math.hypot(b.x-a.x,b.y-a.y)<r*2.5||n.root||parent.root)return;
   g.save();g.translate(b.x-r*Math.cos(angle),b.y-r*Math.sin(angle));g.rotate(angle);
   g.fillStyle=color;g.beginPath();g.moveTo(3,0);g.lineTo(-3,-3);g.lineTo(-3,3);g.fill();g.restore();
  }
 }
 function node(n,lit){
  const {x,y}=n.screen,r=n.radius,c=n.color;
  if(x<-60||x>w+60||y<-40||y>h+40)return;
  if(!n.showIcon){glow(x,y,r*2.7,c);dot(x,y,r,c);dot(x-r*.25,y-r*.25,r*.44,'#d7faff');return}
  if(space){
   const base=project(n.x,graph.linux?-.16:-.015,n.z);
   const beam=g.createLinearGradient(x,y,x,base.y);
   beam.addColorStop(0,c+'02');beam.addColorStop(1,c+'45');
   g.fillStyle=beam;g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);
   g.lineTo(base.x+r*.45,base.y);g.lineTo(base.x-r*.45,base.y);g.fill();
   path(base.x,base.y,r*.85,r*.19);g.strokeStyle=c+'ae';g.lineWidth=1;g.stroke();
  }
  glow(x,y,r*2.25,c);
  const ball=g.createRadialGradient(x-r*.27,y-r*.52,r*.05,x,y,r);
  ball.addColorStop(0,'#355186');ball.addColorStop(.55,'#111e40');ball.addColorStop(.9,'#071127');ball.addColorStop(1,c);
  dot(x,y,r,ball);
  const img=badge(n.icon);
  if(img.naturalWidth){
   const k=r*1.36/Math.max(img.naturalWidth,img.naturalHeight);
   g.drawImage(img,x-img.naturalWidth*k/2,y-img.naturalHeight*k/2,img.naturalWidth*k,img.naturalHeight*k);
  }
  if(lit){
   path(x,y,r+3);g.strokeStyle=c;g.lineWidth=1.4;g.stroke();
   path(x,y,r+6);g.strokeStyle='#e6fcff';g.setLineDash([r*.42,r*.35]);g.stroke();g.setLineDash([]);
  }
 }
 function labels(ordered,hot){
  const slots=[],small=w<520;
  g.font='650 '+(small?10.5:12)+'px Oxanium,AtlasJapanese,sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  for(const n of ordered){
   const {x,y}=n.screen,important=hot===n||n.id===graph.active;
   if(x<0||y<0||x>w||y>h)continue;
   if(!important&&!n.major&&camera.scale<(graph.linux?2.55:1.37))continue;
   const t=important&&!graph.linux?n.name+' · '+n.year:n.name;
   const length=Math.min(w-12,g.measureText(t).width+13);
   let left=clamp(x-length/2,4,w-length-4), top=y+n.radius+(important?8:4);
   if(top>h-20)top=y-n.radius-24;
   if(!important&&(slots.some(a=>left<a[1]+4&&left+length>a[0]-4&&Math.abs(top-a[2])<20)||
    ordered.some(m=>m!==n&&m.showIcon&&m.screen.x>=left-m.radius&&m.screen.x<=left+length+m.radius&&Math.abs(top+9-m.screen.y)<m.radius+9)))continue;
   slots.push([left,left+length,top]);n.bounds=[left,left+length,top];
   g.beginPath();g.roundRect(left,top,length,18,4);
   g.fillStyle=important?'#133155':'#050c20dd';g.fill();
   if(important){g.strokeStyle=n.color;g.lineWidth=1;g.stroke()}
   g.fillStyle=important?'#affaff':'#f5f9ff';g.fillText(t,left+length/2,top+9.5,length-6);
  }
 }
 function draw(time){
  frame=0;if(stopped||!host.isConnected)return;
  if(spin&&!document.hidden){camera.yaw+=Math.min(50,time-prev)*.00021;request()}
  prev=time;
  floor();const hot=hover||lookup.get(graph.active);
  const ancestors=new Set();
  function track(n){
   if(!n||ancestors.has(n))return;
   ancestors.add(n);for(const link of n.parents)track(lookup.get(link.id));
  }
  track(hot);
  const base=clamp(Math.min(w/51,h/(graph.linux?28:32)),8,20);
  for(const n of nodes){
   n.bounds=null;n.screen=project(n.x,n.y,n.z);
   const lit=n===hot||n.id===graph.active;
   n.showIcon=lit||n.major||n.screen.k>(graph.linux?3:1.54);
   const r=base*(lit?1.23:n.root?1.1:n.major?.83:.57);
   n.radius=n.showIcon?clamp(r*Math.sqrt(n.screen.k),lit?13:7,38):clamp((graph.linux?2.15:4.6)*n.screen.k,1.5,8);
   n.priority=(n===hot?100:n.id===graph.active?90:n.root?40:n.major?20:0)+n.screen.depth;
  }
  const order=[...nodes].sort((a,b)=>a.priority-b.priority);
  for(const lit of [false,true])for(const n of order)if(ancestors.has(n)===lit)for(const l of n.parents)line(n,l,lit);
  for(const n of order)node(n,n===hot||n.id===graph.active);
  labels(order.reverse(),hot);
  zoomLabel.textContent=Math.round(camera.scale*100)+'%';
  canvas.dataset.nodes=nodes.length;canvas.dataset.yaw=camera.yaw.toFixed(3);
 }
 function resize(){
  w=host.clientWidth;h=host.clientHeight;
  const d=Math.min(2,devicePixelRatio);
  canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0);request();
 }
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 const point=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 function hit(x,y){
  let best=null,min=Infinity;
  for(const n of nodes){
   if(!n.screen)continue;
   const d=Math.hypot(x-n.screen.x,y-n.screen.y);
   if(d<Math.max(10,n.radius+4)&&d/(n.radius+4)<min){best=n;min=d/(n.radius+4)}
  }
  return best||nodes.find(n=>n.bounds&&x>=n.bounds[0]&&x<=n.bounds[1]&&y>=n.bounds[2]&&y<=n.bounds[2]+18)||null;
 }
 const spinBtn=$('[data-a="cam:spin"]',host);
 function setSpin(on){
  spin=on;
  if(spinBtn){
   spinBtn.innerHTML=I(on?'pause':'play',14);
   const caption=on?T('Pausa','Pause'):L('Giro automático','Auto-rotate','Rotation automatique','Gir automàtic','自動回転','Kikillamanta muyuy');
   spinBtn.title=caption;spinBtn.setAttribute('aria-label',caption);
   spinBtn.setAttribute('aria-pressed',String(on));
  }
  if(on)request();
 }
 function scale(f,x=w/2,y=h/2){
  const next=clamp(camera.scale*f,.58,10),ratio=next/camera.scale;
  camera.x+=(x-w/2-camera.x)*(1-ratio);
  camera.y+=(y-h*.49-camera.y)*(1-ratio);
  camera.scale=next;request();
 }
 function control(id){
  if(id==='reset'||id==='center')reset();
  if(id==='in'||id==='out')scale(id==='in'?1.28:1/1.28);
  if(id==='spin')setSpin(!spin);
  if(id==='left'||id==='right')camera.yaw+=id==='left'?-.35:.35;
  request();
 }
 canvas.onwheel=e=>{
  if((!full&&!e.altKey)||e.ctrlKey||e.metaKey)return;
  e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-130,130)*.002),...point(e));
 };
 canvas.onkeydown=e=>{
  if(e.key==='Enter'){openCurrent();return}
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();setSpin(false);
  const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
  if(space&&!e.shiftKey){camera.yaw+=dx*.18;camera.tilt=clamp(camera.tilt+dy*.08,.12,1.44)}
  else {camera.x+=dx*30;camera.y+=dy*30}
  request();
 };
 function pair(){
  const [[x,y],[a,b]]=touches.values();
  return [(x+a)/2,(y+b)/2,Math.max(2,Math.hypot(x-a,y-b))];
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,point(e));
  setSpin(false);hover=null;
  grab={start:point(e),last:point(e),pair:touches.size>1?pair():null,moved:touches.size>1};
 };
 canvas.onpointermove=e=>{
  const xy=point(e),[x,y]=xy;
  if(!touches.has(e.pointerId)){
   const n=hit(x,y);if(n!==hover){hover=n;canvas.style.cursor=n?'pointer':'grab';request()}return;
  }
  touches.set(e.pointerId,xy);
  if(touches.size>1){
   const [u,v,d]=pair(),[a,b,c]=grab.pair;
   camera.x+=u-a;camera.y+=v-b;scale(d/c,u,v);grab.pair=[u,v,d];return;
  }
  if(!grab.moved&&Math.hypot(x-grab.start[0],y-grab.start[1])<4)return;
  grab.moved=true;
  const dx=x-grab.last[0],dy=y-grab.last[1];grab.last=xy;
  if(space&&!e.shiftKey){camera.yaw+=dx*.008;camera.tilt=clamp(camera.tilt+dy*.005,.12,1.44)}
  else{camera.x+=dx;camera.y+=dy}
  request();
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!touches.delete(e.pointerId))return;
  if(touches.size){grab.last=[...touches.values()][0];return}
  if(!grab.moved&&e.type==='pointerup'){
   const n=hit(...point(e));if(n)pick(n.id);
  }
  grab=null;
 };
 canvas.onpointerleave=()=>{hover=null;request()};
 function refresh(center){
  cancelAnimationFrame(flight);
  hover=null;setSpin(false);
  if(center){
   const n=lookup.get(graph.active);camera.scale=2;camera.x=0;camera.y=0;
   const pt=project(n.x,n.y,n.z);camera.x=w/2-pt.x;camera.y=h/2-pt.y;
  }
  request();
 }
 setSpin(false);
 function visibility(){if(document.hidden)setSpin(false)}
 document.addEventListener('visibilitychange',visibility);
 if(space&&!reduced.matches&&!timer&&camera.yaw===0&&camera.scale===1){
  // Brief orbital reveal. Stop as soon as the visitor interacts.
  const start=performance.now();
  const enter=now=>{
   if(stopped||grab||spin||reduced.matches||camera.scale!==1||document.activeElement===canvas)return;
   const u=clamp((now-start)/800,0,1);
   camera.yaw=-.26*(1-u)**3;request();
   if(u<1)flight=requestAnimationFrame(enter);
  };
  flight=requestAnimationFrame(enter);
  host.addEventListener('pointerdown',()=>cancelAnimationFrame(flight),{once:true});
 }
 return {refresh,control,reset,stop(){
  stopped=true;cancelAnimationFrame(frame);cancelAnimationFrame(flight);observer.disconnect();document.removeEventListener('visibilitychange',visibility);
 }};
}
