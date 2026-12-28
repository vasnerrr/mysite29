// Orthographic mesh renderer with depth testing. Works offline without GPU acceleration.
function cakeStudio(canvas){
 const ctx=canvas.getContext('2d'),pi=Math.PI,tau=2*pi,{sin,cos,pow,max,min,abs,sqrt}=Math;
 let yaw=0,tilt=.36,cut=false,zoom=1,frame=0,drag=null,spin=0,redrawTimer;
 let meshes=[],state={},last='',R=1,W,H,img,zbuf;
 const color=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 function tex(w,h,paint){
  let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');paint(g,w,h);
  return {w,h,data:g.getImageData(0,0,w,h).data}
 }
 const textureCache=new Map();
 function filling(k,side){
  const key=k+state.color+side;
  if(!textureCache.has(key)){
   if(textureCache.size>=6)textureCache.delete(textureCache.keys().next().value);
   textureCache.set(key,bake(k,side))
  }
  return textureCache.get(key)
 }
 function bake(k,side){
  let seed=side===1?3310:5382;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const [cake,cream,core]=recipes[k].split(' ');
  return tex(640,720,(g,w,h)=>{
   g.fillStyle=state.color;g.fillRect(0,0,w,h);
   g.save();g.beginPath();g.rect(0,28,614,666);g.clip();
   g.fillStyle=cream;g.fillRect(0,0,w,h);
   const bands=k===1?7:k===2?3:4,dist=666/(bands-.39);
   for(let i=0;i<bands;i++){
    const y=28+i*dist,thick=dist*.61;
    g.save();g.beginPath();
    for(let j=0;j<2;j++)for(let a=0;a<=615;a+=3){
     let x=j?615-a:a;g.lineTo(x,y+j*thick+sin(side*x*.037+i)*2+rand()*4)
    }
    g.closePath();g.clip();g.fillStyle=cake;g.fillRect(0,y-10,620,thick+22);
    g.restore();
    if(i===bands-1)continue;
    const mid=y+dist*.81;
    g.fillStyle=core;g.beginPath();
    for(let j=0;j<2;j++)for(let a=0;a<=520;a+=4){
     let x=j?520-a:a;g.lineTo(x,mid+(j?1:-1)*(dist*.09+4*sin(side*x*.04+i)+rand()*4))
    }g.fill();
    for(let j=0;j<270;j++){
     let x=rand()*520,t=mid+(rand()-.5)*dist*.19;
     g.fillStyle=j%4?'#4d0e0026':'#fff6d450';
     if(k===6||k===7)g.fillStyle=j%3?'#ffd89895':'#4a18092a';
     g.beginPath();g.ellipse(x,t,rand()*7,rand()*6,rand()*3,0,tau);g.fill()
    }
   }
   g.restore();
   let grain=g.getImageData(0,0,w,h),data=grain.data;
   for(let i=0;i<data.length;i+=4){
    const x=i/4%w,y=Math.floor(i/4/w);
    const m=1+(rand()-.5)*.09+sin(x*.25+sin(y*.42))*.017;
    data[i]*=m;data[i+1]*=m;data[i+2]*=m
   }
   // Stamp irregular sponge pores directly into the texture buffer.
   for(let j=0;j<26000;j++){
    const x=rand()*610,y=29+rand()*661;
    if((y-28)%dist>dist*.61)continue;
    const r=.55+rand()**4*4.1,amount=rand()>.32?-rand()*.52:rand()*.46;
    for(let a=max(0,Math.floor(x-r));a<=x+r;a++)for(let b=Math.floor(y-r);b<=y+r;b++){
     const d=((x-a)**2+1.35*(y-b)**2)/(r*r);
     if(d>1)continue;
     const i=(a+b*w)*4,f=amount*min(1,(1-d)*4);
     for(let l=i;l<i+3;l++)data[l]+=f*(f<0?data[l]:233-data[l])
    }
   }
   g.putImageData(grain,0,0)
  })
 }
 function grid(n,m,fn,col,shine=0,map=null,flat=false){
  const pts=[],faces=[],rgb=color(col);
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   let p=fn(i/n,j/m);
   pts.push({x:p[0],y:p[1],z:p[2],ao:p[3]??1,u:i/n,v:1-j/m})
  }
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const a=j*(n+1)+i,p=pts[a],l=pts[i?a-1:a],r=pts[i<n?a+1:a],b=pts[j?a-n-1:a],t=pts[j<m?a+n+1:a];
   const x=r.x-l.x,y=r.y-l.y,z=r.z-l.z,X=t.x-b.x,Y=t.y-b.y,Z=t.z-b.z;
   let nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,d=sqrt(nx*nx+ny*ny+nz*nz)||1;
   p.nx=nx/d;p.ny=ny/d;p.nz=nz/d;
   if(i<n&&j<m)faces.push(p,pts[a+1],pts[a+n+1],pts[a+n+1],pts[a+1],pts[a+n+2])
  }
  meshes.push({pts,faces,rgb,shine,map,flat})
 }
 function lathe(profile,col,gloss=0,start=-pi,arc=tau){
  grid(96,profile.length-1,(u,v)=>{
   const [r,h,ao]=profile[Math.round(v*(profile.length-1))],a=start+u*arc;
   return [r*sin(a),h,r*cos(a),ao]
  },col,gloss)
 }
 function orb(x,y,z,r,col,gloss=0,shape=1,n=12){
  grid(n,n>>1,(u,v)=>{
   const a=u*tau,b=(v-.5)*3.139,d=cos(b)*r;
   return [x+d*sin(a),y+r*(sin(b)-(gloss===.82?.18*pow(v,22):0))*shape,z+d*cos(a),.77+.23*v]
  },col,gloss)
 }
 function build(){
  meshes=[];const {color:c,decor,k,word}=state;
  const gap=cut?pi/3:0,arc=tau-2*gap;
  lathe([[.001,-.825],[1.16,-.825],[1.23,-.81],[1.255,-.777],[1.25,-.75],[1.21,-.73],[1.06,-.715,.69],[.001,-.715,.6]],'#fff7ed',.22);
  lathe([[1.254,-.786],[1.257,-.774],[1.256,-.766]],'#daa353',.54);
  lathe([[.99,-.71,.65],[1,-.68,.78],[1,-.56,.91],[1,.32],[1,.5,.91],[1,.59,.83],[.997,.621],[.983,.64],[.94,.641,.72],[.79,.641,.84],[.68,.641],[.0001,.641]],c,.035,gap,arc);
  if(cut){
   
   for(const s of [-1,1])grid(18,10,(u,v)=>[s*u*sin(gap),-.71+1.35*v,u*cos(gap),(.65+.35*Math.sqrt(u))*(.86+.14*v)*(s===1?1:.85)],'#ffffff',0,filling(k,s),true)
  }
  function dollop(a,r,y,h,w){
   const x=r*sin(a),z=r*cos(a);
   grid(36,12,(u,v)=>{
    const b=u*tau+v*1.5,d=w*pow(1-v*.997,.72)*(.87+.24*sin(v*5))*(1+.21*cos(8*tau*u));
    return [x+d*sin(b)+.035*v*v*cos(a),y+v*h,z+d*cos(b)-.035*v*v*sin(a),.68+.3*v+.08*cos(8*tau*u)]
   },c,.05)
  }
  const count=cut?24:36;
  for(let i=0;i<count;i++){
   const a=gap+arc*(i+.5)/count;
   dollop(a,.898,.635,.16,.105);dollop(a,1,-.718,.117,.091);
   if(i%3!==1)continue;
   const x=.894*sin(a),z=.894*cos(a);
   if(decor==='Вишни'){
    orb(x,.826,z,.111,'#ae061e',.82,.96,32);
    grid(8,13,(u,v)=>{
     const d=.006+.003*v**9;
     return [x+d*sin(tau*u)+(.12*cos(3*a)+.06)*v*v,.905+.23*v+.04*sin(a)*v,z+d*cos(tau*u)+.08*sin(a)*v]
    },'#60351e',.08)
   }else if(decor==='Свечи'){
    grid(16,1,(u,v)=>[x+.027*sin(tau*u),.72+v*.35,z+.027*cos(tau*u)],'#e25c76',.22);
    orb(x,1.126,z,.031,'#ffad27',.55,1.94)
   }else orb(x,.796,z,.068,'#f7dab0',.85,1,18)
  }
  // Piped garlands and little sugar pearls
  for(let i=0;i<(cut?8:12);i++){
   const a=gap+i*pi/6;
   for(let j=0;j<2;j++)grid(24,8,(u,v)=>{
    const b=a+u*pi/6,t=v*tau,r=1.007+(.017-j*.005)*cos(t);
    return [r*sin(b),.527-(.123+j*.061)*sin(pi*u)**.73+.016*sin(t)-.023*j,r*cos(b),.93]
   },c,.09);
   orb(sin(a)*1.016,.484,cos(a)*1.016,.032,'#ffe6bd',.5)
  }
  if(word&&!cut){
   const map=tex(1024,180,(g,w,h)=>{
    g.fillStyle='#76142c';g.textAlign='center';g.textBaseline='middle';g.font='italic 100px Georgia';g.fillText(word,w/2,h/2,w-28)
   });
   grid(50,1,(u,v)=>[1.004*sin((u-.5)*1.94),-.21+v*.34,1.004*cos((u-.5)*1.94)],'#ffffff',0,map)
  }
 }
 function triangle(a,b,c,map){
  const ax=a.px,ay=a.py,bx=b.px,by=b.py,cx=c.px,cy=c.py;
  const x0=max(0,Math.ceil(min(ax,bx,cx))),y0=max(0,Math.ceil(min(ay,by,cy))),x1=min(W-1,Math.floor(max(ax,bx,cx))),y1=min(H-1,Math.floor(max(ay,by,cy)));
  const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(abs(det)<.0001)return;
  const du=(by-cy)/det,dv=(cy-ay)/det,pix=img.data;
  for(let y=y0;y<=y1;y++){
   let u=du*(x0-cx)+(cx-bx)*(y-cy)/det,v=dv*(x0-cx)+(ax-cx)*(y-cy)/det;
   for(let x=x0;x<=x1;x++,u+=du,v+=dv){
    const w=1-u-v;if(u<-.00001||v<-.00001||w<-.00001)continue;
    const z=u*a.d+v*b.d+w*c.d,id=x+y*W;if(z<=zbuf[id])continue;
    let r=u*a.r+v*b.r+w*c.r,g=u*a.g+v*b.g+w*c.g,bl=u*a.b+v*b.b+w*c.b;
    if(map){
     const i=4*(Math.round((u*a.u+v*b.u+w*c.u)*(map.w-1))+Math.round((u*a.v+v*b.v+w*c.v)*(map.h-1))*map.w);
     if(map.data[i+3]<100)continue;
     r*=map.data[i]/255;g*=map.data[i+1]/255;bl*=map.data[i+2]/255
    }
    zbuf[id]=z;let i=id*4,noise=((Math.imul(id,1597334677)>>>24)-128)*.033;
    pix[i]=r+noise;pix[i+1]=g+noise;pix[i+2]=bl+noise;pix[i+3]=255
   }
  }
 }
 function paint(){
  frame=0;if(!builder.open)return;
  const ratio=drag||spin?1:min(devicePixelRatio*1.4,2);
  const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
  const d=min(ratio,960/width);
  if(W!==Math.round(width*d)||H!==Math.round(height*d)){
   W=canvas.width=Math.round(width*d);H=canvas.height=Math.round(height*d);
   img=ctx.createImageData(W,H);zbuf=new Float32Array(W*H)
  }
  zbuf.fill(-5);img.data.fill(0);
  const cy=cos(yaw),sy=sin(yaw),ct=cos(tilt),st=sin(tilt),scale=min(W/2.79,H/(2.87+.24*(R-1)+.14*st))*zoom;
  for(const mesh of meshes){
   const [r,g,b]=mesh.rgb;
   for(const p of mesh.pts){
    const z=(p.z*cy-p.x*sy)*R,x=(p.x*cy+p.z*sy)*R;
    p.px=W*.5+scale*x;p.py=H*(.55-.04*st)-scale*(ct*p.y-st*z);p.d=ct*z+st*p.y;
    const nx=p.nx*cy+p.nz*sy,ny=p.ny,nz=p.nz*cy-p.nx*sy;
    const key=max(0,-.62*nx+.68*ny+.38*nz),rim=max(0,.64*nx+.45*ny-.6*nz);
    const light=mesh.flat?.99+.085*nx:.68+.45*key+.106*ny+.15*rim;
    const spec=mesh.shine*(pow(max(0,-.348*nx+.54*ny+.766*nz),92)*300+pow(max(0,.63*nx+.47*ny+.618*nz),75)*116);
    const L=light*p.ao;
    p.r=r*L+spec+8*(1-key);p.g=g*L+spec;p.b=b*L+spec-5*(1-key)
   }
   const f=mesh.faces;for(let i=0;i<f.length;i+=3)triangle(f[i],f[i+1],f[i+2],mesh.map)
  }
  ctx.putImageData(img,0,0)
 }
 function request(){if(!frame)frame=requestAnimationFrame(paint)}
 function stop(){cancelAnimationFrame(spin);spin=0}
 function aim(y,t){
  stop();let a=yaw,b=tilt,start=performance.now(),diff=Math.atan2(sin(y-a),cos(y-a));
  function tick(now){
   const f=calm?1:min(1,(now-start)/420),k=1-(1-f)**3;
   yaw=a+diff*k;tilt=b+(t-b)*k;spin=f<1?requestAnimationFrame(tick):0;request()
  }tick(start)
 }
 function mode(v){
  cut=v;$('#slice').setAttribute('aria-pressed',v);$('#whole').setAttribute('aria-pressed',!v);
  $('#stage').classList.toggle('cut',v);update(state);aim(0,v?.24:.36)
 }
 function update(s){
  state=s;R=.94+min(.125,(Number(s.weight)||Number(s.guests)*.14||2)*.03);
  const key=[cut,s.decor,s.color,cut?'':s.word,cut?s.k:0].join('|');
  if(key!==last){build();last=key}
  request()
 }
 canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:yaw,b:tilt}};
 canvas.onpointermove=e=>{if(!drag)return;yaw=drag.a+(e.clientX-drag.x)*.014;tilt=max(.045,min(1.19,drag.b+(e.clientY-drag.y)*.009));request()};
 canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;request()};
 canvas.onkeydown=e=>{
  if(e.key.startsWith('Arrow')){e.preventDefault();e.stopPropagation();aim(yaw+({'ArrowLeft':-.43,'ArrowRight':.43}[e.key]||0),max(.05,min(1.16,tilt+({'ArrowUp':.18,'ArrowDown':-.18}[e.key]||0))))}
 };
 $('#whole').onclick=()=>mode(false);$('#slice').onclick=()=>mode(true);
 $('#resetView').onclick=()=>{zoom=1;$('#large').setAttribute('aria-pressed',false);aim(0,cut?.24:.36)};
 $('#large').onclick=()=>{zoom=zoom>1?1:1.26;$('#large').setAttribute('aria-pressed',zoom>1);request()};
 builder.addEventListener('close',()=>{stop();drag=null;zoom=1;$('#large').setAttribute('aria-pressed',false)});
 new ResizeObserver(request).observe(canvas);
 return {update,mode}
}
