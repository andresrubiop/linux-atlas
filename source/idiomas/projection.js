// Extrude the embedded artwork into a relief. Only sample visible surfaces.
// A small software depth buffer keeps the viewer usable offline without a GPU.
const holograms=(()=>{
 const size=182, res=300, cache=new Map();
 function volume(id){
  if(cache.has(id))return cache.get(id);
  const work=(async()=>{
   const img=new Image();
   img.src=LOGOS[id];
   await img.decode();
   const cv=document.createElement('canvas');
   cv.width=cv.height=size;
   const ctx=cv.getContext('2d'), s=(size-6)/Math.max(img.naturalWidth,img.naturalHeight);
   const w=img.naturalWidth*s,h=img.naturalHeight*s;
   ctx.drawImage(img,(size-w)/2,(size-h)/2,w,h);
   const rgba=ctx.getImageData(0,0,size,size).data, depth=new Uint8Array(size*size);
   const points=[];
   for(let i=0;i<depth.length;i++){
    const j=i*4;
    if(rgba[j+3]<105)continue;
    depth[i]=12+Math.round((rgba[j]+rgba[j+1]*2+rgba[j+2])/90);
   }
   for(let i=0;i<depth.length;i++){
    const d=depth[i];if(!d)continue;
    const x=i%size-size/2,y=Math.floor(i/size)-size/2;
    const edge=Math.min(depth[i+1],depth[i-1],depth[i+size],depth[i-size]);
    const v=(d-edge>3?1:0), k=i*4;
    for(const sign of [-1,1]){
     points.push(x,y,d*sign,rgba[k],rgba[k+1],rgba[k+2],v);
     for(let z=d-1;z>=edge&&z>0;z--)points.push(x,y,z*sign,36,92+z*3,213,-1);
    }
   }
   return new Int16Array(points);
  })();
  if(cache.size>=16)cache.delete(cache.keys().next().value);
  cache.set(id,work);
  return work;
 }
 const hint=()=>L('Arrastra para girar','Drag to rotate','Glisser pour tourner','Arrossega per girar','ドラッグで回転','Aysashpa muyuchiy');
 const spin=()=>L('Girar holograma','Rotate hologram','Faire tourner l’hologramme','Gira l’holograma','ホログラムを回転','Achik shuyuta muyuchiy');
 function markup(id){
  return `<atlas-hologram data-logo="${id}">
   <div class="holo-disc" aria-hidden="true"><i></i><i></i><i></i></div>
   <div class="holo-ray" aria-hidden="true"></div>
   <canvas width="${res}" height="${res}" role="img" aria-label="${esc(S[id]?.name||releaseSystems[id]?.name||id)} · 3D"></canvas>
   <button type="button" class="spin-logo" title="${spin()}" aria-label="${spin()}">${I('refresh-ccw',16)}</button>
   <span class="turn-hint">${I('hand',13)} ${hint()}</span>
  </atlas-hologram>`;
 }
 class Projection extends HTMLElement{
  disconnectedCallback(){cancelAnimationFrame(this.raf);this.observer?.disconnect()}
  connectedCallback(){
   // Custom elements are also used inside detached document fragments.
   queueMicrotask(()=>{if(this.isConnected&&this.clientWidth)this.mount()});
  }
  async mount(){
   const canvas=$('canvas',this), button=$('button',this), reduced=matchMedia('(prefers-reduced-motion:reduce)');
   const points=await volume(this.dataset.logo);
   if(!this.isConnected)return;
   const context=canvas.getContext('2d'), frame=context.createImageData(res,res);
   const pixels=frame.data, depth=new Float32Array(res*res);
   let yaw=-.39,pitch=-.12,dragging=null;
   function draw(){
    const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.sin(pitch),q=Math.cos(pitch);
    pixels.fill(0);depth.fill(-999);
    for(let i=0;i<points.length;i+=7){
     const x=points[i],y=points[i+1],z=points[i+2],t=z*c-x*s;
     const Z=t*q+y*p,K=1.28*650/(650-Z);
     const X=Math.round(res/2+(x*c+z*s)*K),Y=Math.round(res/2+(y*q-t*p)*K);
     if(X<0||Y<0||X>=res-1||Y>=res-1)continue;
     const rim=points[i+6], glow=rim===1?100:0;
     const shade=(rim<0?.8:1)*(1.02-y*.0012);
     const r=points[i+3]*shade+glow,g=points[i+4]*shade+glow+12,b=points[i+5]*shade+glow+28;
     for(let a=0;a<=1;a++)for(let j=Y*res+X+a*res,end=j+2;j<end;j++){
      if(Z<depth[j])continue;
      depth[j]=Z;const m=j*4;
      const scan=(Y+a)%6===0?.83:1;
      pixels[m]=r*scan;pixels[m+1]=g*scan;pixels[m+2]=b*scan;pixels[m+3]=247;
     }
    }
    context.putImageData(frame,0,0);
    canvas.dataset.angle=yaw.toFixed(2);
   }
   const rotate=(delta,ms)=>{
    cancelAnimationFrame(this.raf);
    if(reduced.matches){yaw+=delta;draw();return}
    const begin=performance.now(),base=yaw;
    const step=now=>{
     const u=Math.max(0,Math.min(1,(now-begin)/ms));
     yaw=base+delta*(.5-.5*Math.cos(u*Math.PI));draw();
     if(u<1&&this.isConnected&&!document.hidden&&!reduced.matches)this.raf=requestAnimationFrame(step);
    };
    this.raf=requestAnimationFrame(step);
   };
   button.onclick=()=>rotate(reduced.matches?Math.PI/6:Math.PI*2,1950);
   canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    cancelAnimationFrame(this.raf);canvas.setPointerCapture(e.pointerId);
    dragging=[e.clientX,e.clientY,yaw,pitch,e.pointerId];
   };
   canvas.onpointermove=e=>{
    if(!dragging||e.pointerId!==dragging[4])return;
    yaw=dragging[2]+(e.clientX-dragging[0])*.022;
    pitch=Math.max(-1.3,Math.min(1.3,dragging[3]-(e.clientY-dragging[1])*.017));
    cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(draw);
   };
   canvas.onlostpointercapture=()=>{dragging=null};
   button.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home'].includes(e.key))return;
    e.preventDefault();cancelAnimationFrame(this.raf);
    if(e.key==='Home'){yaw=-.39;pitch=-.12}
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')pitch+=e.key==='ArrowUp'?.2:-.2;
    else yaw+=e.key==='ArrowLeft'?-.3:.3;
    draw();
   };
   draw();
   this.observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting){cancelAnimationFrame(this.raf);return}
    if(!reduced.matches&&!this.played&&!dragging){
     this.played=true;yaw=-1.12;rotate(.73,900);
    }
   });
   this.observer.observe(this);
  }
 }
 customElements.define('atlas-hologram',Projection);
 return {markup,hint};
})();
