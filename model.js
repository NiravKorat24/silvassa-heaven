/* Silvassa Heaven: geometry. Units are feet. x runs along the towers' long side, z points to the 45 m road.
   The flat is read off the typical floor plan, the site off the brochure's layout plan. */
const M = (() => {
  const T = THREE, FH = 10, G = 11, FLOORS = 14;
  const C = { white:'#f4efe8', wall:'#efebe4', tan:'#b0834a', rib:'#8f6438', rail:'#ece8e2', groove:'#c8c0b5', grey:'#aaa7a3', dark:'#2d2b2b', red:'#cf3b2c', tile:'#efe9dd', grout:'#d3cabb',
    wet:'#8f979d', kota:'#7f8a92', deck:'#a8754a', wood:'#8a5f40', wood2:'#66442e', sofa:'#c2aa8d', sofa2:'#a98f72', linen:'#f3f0ea', blue:'#4f6274', sage:'#8a9a86', brownf:'#6d5646', drape:'#e4dfd6', cab:'#cbbfae', cab2:'#b4977a', marble:'#ece9e4',
    green:'#5e8a35', lawn:'#7f9e35', lawn2:'#72922e', steel:'#aab0b5', black:'#26262a', gold:'#c08a45', paver:'#aeaba7', road:'#77787a', stone:'#5c5f63', frame:'#33312f', sand2:'#c9a06b', clay:'#b0714b', clayr:'#b3754f', lampc:'#9aa0a6' };
  const cc = {}; const col = h => cc[h] || (cc[h] = new T.Color(h).convertSRGBToLinear());

  /* surface kinds drive the procedural detail in the shared material below */
  const KIND={}; const kd=(k,...h)=>h.forEach(x=>KIND[x]=k);
  kd(1,C.lawn,C.lawn2,C.green); kd(2,C.wood,C.wood2,C.deck,'#d9a227','#b98468'); kd(3,C.paver,'#d8d5d0','#a79c90','#b9b2a8'); kd(4,C.road,'#8f8c86','#efece6','#d9cbbd');
  kd(5,C.sofa,C.sofa2,C.linen,C.blue,C.sage,C.brownf,C.drape,'#d8cfc2','#8c6a4a','#a98b72','#8b8076','#c69749','#8d8576','#c7ad93','#d0a35b','#8b857e','#a39c93','#a7a19a'); kd(6,C.tile,C.wet,C.kota,C.marble,'#efece6','#d9cfbf','#aeb9c0','#d9dcdf','#8a7768'); kd(7,C.dark,C.frame,C.steel,C.lampc,'#c4c8cb','#7c8388','#2b2b2d'); kd(8,C.black); kd(9,'#fbfaf8','#e9ebec',C.cab); kd(10,'#7fb2d6','#cfe3f0');
  kd(11,'#f0efed','#9a9da1','#3c3f45','#7d2f25','#d8d5cf','#2f4668','#3b3532','#e8e6e2'); kd(12,'#8b9a4e','#a59a5c','#7f9147','#6f8a3c','#86a04a','#9aa552'); kd(13,'#22282d'); kd(14,C.rib,C.clayr); kd(15,C.stone);
  /* Mesh builder: axis-aligned boxes and vertical prisms, merged with vertex colours */
  class Build {
    constructor(){ this.p=[]; this.n=[]; this.c=[]; this.k=[]; }
    tagk(hex){ const n=this.p.length/3, k=KIND[hex]||0; while(this.k.length<n) this.k.push(k); }
    quad(a,b,c,d,n,k0,k1){ for (const [v,k] of [[a,k0],[b,k0],[c,k1],[a,k0],[c,k1],[d,k1]]) { this.p.push(...v); this.n.push(...n); this.c.push(k.r,k.g,k.b); } }
    box(x0,y0,z0,x1,y1,z1,hex,ao=1){
      if(x0>x1)[x0,x1]=[x1,x0]; if(z0>z1)[z0,z1]=[z1,z0]; if(y1<=y0) return;
      const k=col(hex), d=ao<1?k.clone().multiplyScalar(ao):k;
      this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],d,k);
      this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],d,k);
      this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],d,k);
      this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],d,k);
      this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],k,k);
      this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],d,d); this.tagk(hex);
    }
    /* box with rounded edges */
    rbox(x0,y0,z0,x1,y1,z1,hex,rad=.1){
      if(x0>x1)[x0,x1]=[x1,x0]; if(z0>z1)[z0,z1]=[z1,z0]; if(y1<=y0) return; const h=[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2], R=Math.min(rad,Math.min(...h)*.95); if(Math.min(...h)<.045) return this.box(x0,y0,z0,x1,y1,z1,hex);
      const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2], k=col(hex), G=a=>[-h[a],-h[a]+R*.3,-h[a]+R,h[a]-R,h[a]-R*.3,h[a]];
      const pt=q=>{ const i=q.map((v,a)=>Math.max(-(h[a]-R),Math.min(h[a]-R,v))), d=q.map((v,a)=>v-i[a]), l=Math.hypot(...d)||1; return [i.map((v,a)=>c[a]+v+d[a]/l*R), d.map(v=>v/l)]; };
      for(let a=0;a<3;a++){ const u=(a+1)%3,v=(a+2)%3,U=G(u),W=G(v); for(const s of [-1,1]) for(let i=0;i<5;i++) for(let j=0;j<5;j++){ const mk=(p,q)=>{ const o=[0,0,0]; o[a]=s*h[a]; o[u]=U[p]; o[v]=W[q]; return pt(o); }, A=mk(i,j),B=mk(i+1,j),D=mk(i+1,j+1),E=mk(i,j+1); for(const t of s>0?[A,B,D,A,D,E]:[A,D,B,A,E,D]){ this.p.push(...t[0]); this.n.push(...t[1]); this.c.push(k.r,k.g,k.b); } } }
      this.tagk(hex); }
    /* merge any three.js geometry */
    geom(g,m,hex){ g=g.index?g.toNonIndexed():g; g.applyMatrix4(m); const P=g.attributes.position,N=g.attributes.normal,k=col(hex); for(let i=0;i<P.count;i++){ this.p.push(P.getX(i),P.getY(i),P.getZ(i)); this.n.push(N.getX(i),N.getY(i),N.getZ(i)); this.c.push(k.r,k.g,k.b); } this.tagk(hex); }
    prism(pts,y0,y1,hex,side){
      let v=pts.map(p=>new T.Vector2(p[0],p[1])); if(T.ShapeUtils.area(v)<0) v.reverse();
      const k=col(hex), s=side?col(side):k, tri=T.ShapeUtils.triangulateShape(v,[]), n=v.length;
      const put=(x,y,z,nx,ny,nz,q)=>{this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(q.r,q.g,q.b);};
      for(const t of tri) for(const i of [t[0],t[2],t[1]]) put(v[i].x,y1,v[i].y,0,1,0,k);
      if(y1-y0>.02) for(let i=0;i<n;i++){ const a=v[i],b=v[(i+1)%n],dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;
        for(const [q,y] of [[a,y0],[b,y1],[b,y0],[a,y0],[a,y1],[b,y1]]) put(q.x,y,q.y,nx,0,nz,s); }
      this.tagk(hex); }
    round(x,z,r0,r1,y0,y1,hex,n=20){ this.geom(new T.CylinderGeometry(r1,r0,y1-y0,n),new T.Matrix4().makeTranslation(x,(y0+y1)/2,z),hex); }
    cyl(x,z,r,y0,y1,hex,n=12){ this.prism([...Array(n)].map((_,i)=>[x+r*Math.cos(i/n*6.2832),z+r*Math.sin(i/n*6.2832)]),y0,y1,hex); }
    geo(){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(this.p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3)); g.setAttribute('color',new T.Float32BufferAttribute(this.c,3)); g.setAttribute('k',new T.Float32BufferAttribute(this.k,1)); return g; }
  }
  const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.1;a*=.5;}return s;}`;
  /* one physically based material; plaster, grass, wood, paving, fabric, tile, granite etc. are painted from world position */
  const mat = new T.MeshStandardMaterial({ vertexColors:true, roughness:.9 });
  mat.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float k; varying float vK; varying vec3 vW; varying vec3 vNw;').replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vW=(modelMatrix*wq).xyz; vNw=normal; vK=k;`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      varying float vK; varying vec3 vW; varying vec3 vNw; ${NOISE}
      vec3 bmp(vec3 p,vec3 n,float h){vec3 sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      int K=int(vK+.5); vec3 an=abs(vNw); vec2 q=an.y>.6?vW.xz:an.x>.6?vW.zy:vW.xy; float px=max(length(dFdx(q)),length(dFdy(q))), kR=.92,kM=0.,kH=0.; vec3 dc=diffuseColor.rgb;
      #define FD(s) clamp(1.5-px/(s),0.,1.)
      if(K==0){ dc*=.96+.07*fbm(q*.35)+.05*(n2(q*14.)-.5)*FD(.05); if(an.y<.5) dc*=.97+.05*fbm(vec2(q.x*1.3,q.y*.12)); kH=n2(q*22.)*.004*FD(.03); }
      else if(K==1){ float a=fbm(q*.16),b=n2(q*2.2),c=n2(q*vec2(17.,11.)); dc*=.62+.5*a+.28*b*FD(.4)+.42*(c-.4)*FD(.06); dc=mix(dc,dc*vec3(1.25,1.08,.6),smoothstep(.45,.8,a)*.5); kR=1.; kH=c*.05*FD(.06); }
      else if(K==2){ vec2 g=an.y>.6?q.yx:q; float w=fbm(vec2(g.x*7.+fbm(g*.8)*2.5,g.y*.55)),l=n2(vec2(g.x*60.,g.y*1.6)); dc*=.66+.6*w+.16*(l-.5)*FD(.02); kR=.42+.2*l; }
      else if(K==3){ vec2 b=q*vec2(1.5,3.); b.x+=step(1.,mod(b.y,2.))*.5; vec2 f=fract(b),i=floor(b); float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y)); float j=smoothstep(.03,.1,e); float fd=FD(.16); dc*=mix(1.,.84+.26*h21(i),fd)*mix(1.,mix(.62,1.,j),fd)*(.86+.24*fbm(q*.13)); kR=.86; kH=j*.03*fd; }
      else if(K==4){ float a=n2(q*23.); dc*=.8+.26*fbm(q*.12)+.3*(a-.5)*FD(.04); kR=.93; kH=a*.012*FD(.03); }
      else if(K==5){ float t=(sin(q.x*110.)*sin(q.y*110.))*.5+.5; dc*=.9+.16*fbm(q*1.7)+.12*(t-.5)*FD(.012); kR=1.; kH=(t*.004)*FD(.012)+fbm(q*2.6)*.05; }
      else if(K==6){ float v=fbm(q*.7+fbm(q*1.3)*1.6); dc*=.94+.08*v; dc=mix(dc,dc*vec3(.86,.87,.9),smoothstep(.02,.0,abs(v-.5))*.45*FD(.04)); kR=.16+.08*n2(q*3.); }
      else if(K==7){ kR=.36; kM=.55; }
      else if(K==8){ dc+=vec3(.05)*step(.86,n2(q*50.))*FD(.02); kR=.14; }
      else if(K==9){ kR=.16; }
      else if(K==10){ float a=n2(q*9.); dc*=.72+.5*a*FD(.1)+.14*fbm(q*.5); kH=a*.05*FD(.08); kR=1.; }
      else if(K==11){ kR=.2; kM=.35; }
      else if(K==12){ dc*=.55+.7*fbm(q*.03)+.3*fbm(q*.4)*FD(2.); kR=1.; }
      else if(K==14){ if(an.y<.6){ float r=fract((an.x>.6?vW.z:vW.x)*2.2); float g=smoothstep(.0,.1,r)*smoothstep(1.,.9,r); dc*=mix(.86,mix(.42,1.08,g),FD(.12)); kH=g*.03*FD(.05); } dc*=.93+.14*fbm(q*vec2(.9,.2)); kR=.7; }
      else if(K==15){ dc*=.8+.35*fbm(q*.9)+.12*(n2(q*19.)-.5)*FD(.05); if(an.y<.6) dc*=mix(1.,.62+.38*smoothstep(0.,.03,abs(fract(q.y*.24)-.5)),FD(.2)); kR=.75; }
      else if(K==13){ kR=.05; kM=.2; }
      diffuseColor.rgb=dc;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=kR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=kM;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n if(kH!=0.) normal=bmp(-vViewPosition,normal,kH);');
  };
  /* leaf and frond textures, painted once */
  const rs=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);
  const paint=(w,h,fn)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=4; return t; };
  const leafT=paint(256,256,g=>{ for(let i=0;i<230;i++){ const a=rs()*6.283,d=Math.sqrt(rs())*104,l=9+rs()*13,v=140+rs()*105; g.save(); g.translate(128+Math.cos(a)*d,128+Math.sin(a)*d); g.rotate(rs()*6.283); g.fillStyle=`rgb(${v*.93|0},${v|0},${v*.72|0})`; g.beginPath(); g.ellipse(0,0,l,l*.42,0,0,7); g.fill(); g.strokeStyle='rgba(40,60,20,.35)'; g.beginPath(); g.moveTo(-l,0); g.lineTo(l,0); g.stroke(); g.restore(); } });
  const frondT=paint(256,128,g=>{ g.strokeStyle='#8a8f58'; g.lineWidth=5; g.beginPath(); g.moveTo(0,64); g.lineTo(254,64); g.stroke(); for(let x=6;x<250;x+=5) for(const s of [-1,1]){ const v=120+rs()*90, L=58*Math.sin(Math.min(1,(x+30)/110)*1.57)*(1-Math.pow(x/262,5)); g.strokeStyle=`rgb(${v*.75|0},${v|0},${v*.5|0})`; g.lineWidth=3.2; g.beginPath(); g.moveTo(x,64); g.quadraticCurveTo(x+12,64+s*L*.6,x+22,64+s*L); g.stroke(); } });
  const leafy=map=>{ const m=new T.MeshLambertMaterial({map,alphaTest:.42,side:2,vertexColors:true}); m.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 geometryNormal=normal;'); }; return m; };
  const dep=map=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:.42,side:2}), leafM=leafy(leafT), frondM=leafy(frondT), leafD=dep(leafT), frondD=dep(frondT);
  const crown=(n,size)=>{ const p=[],nn=[],uv=[],c=[],q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(); for(let i=0;i<n;i++){ const y=1-2*(i+.5)/n,a=i*2.4,rr=Math.sqrt(1-y*y),d=.5+.5*Math.pow(rs(),.6),lump=.82+.3*Math.sin(a*1.7+y*4.),C0=[Math.cos(a)*rr*d*lump,y*d*lump,Math.sin(a)*rr*d*lump],s=size*(.75+rs()*.5),b=(.55+.6*d)*(.78+.22*(y+1)/1.6)*(.88+rs()*.24); q.setFromEuler(e.set(rs()*6.28,rs()*6.28,rs()*6.28)); const N=new T.Vector3(...C0).normalize(); N.y+=.35; N.normalize();
      for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){ v.set(x*s,z*s,0).applyQuaternion(q); p.push(C0[0]+v.x,C0[1]+v.y,C0[2]+v.z); nn.push(N.x,N.y,N.z); uv.push((x+1)/2,(z+1)/2); c.push(b,b,b); } }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setAttribute('normal',new T.Float32BufferAttribute(nn,3)); g.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); g.setAttribute('color',new T.Float32BufferAttribute(c,3)); return g; };
  const bushG=crown(26,.42), PAL=['#8fb655','#a5c45c','#77a052','#b7c763','#6a9656'], SH={w:['#fffbea','#f6f1dd','#9db57a'],g:['#7fa04a','#8fae55','#6f9446'],p:['#e06aa0','#d9558f','#7fa04a'],v:['#a68bd0','#8f77c2','#7fa04a']};
  const shrubs=L=>{ const im=new T.InstancedMesh(bushG,leafM,L.length), m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color(); L.forEach(([x,y,z,r,k='g'],i)=>{ q.setFromEuler(e.set(0,rs()*6.28,0)); m.compose(new T.Vector3(x,y,z),q,new T.Vector3(r,r*.85,r)); im.setMatrixAt(i,m); im.setColorAt(i,c.set(SH[k][Math.floor(rs()*3)]).convertSRGBToLinear()); }); im.customDepthMaterial=leafD; im.castShadow=im.receiveShadow=true; im.frustumCulled=false; im.userData.keep=1; return im; };
  const mesh = (b,m=mat,cast=true) => { const o=new T.Mesh(b.geo(),m); o.castShadow=cast; o.receiveShadow=true; return o; };
  const post=(b,x,z,r,y0,y1,hex)=>{ const k=col(hex); b.quad([x-r,y0,z+r],[x+r,y0,z+r],[x+r,y1,z+r],[x-r,y1,z+r],[0,0,1],k,k); b.quad([x+r,y0,z-r],[x-r,y0,z-r],[x-r,y1,z-r],[x+r,y1,z-r],[0,0,-1],k,k); b.quad([x+r,y0,z+r],[x+r,y0,z-r],[x+r,y1,z-r],[x+r,y1,z+r],[1,0,0],k,k); b.quad([x-r,y0,z-r],[x-r,y0,z+r],[x-r,y1,z+r],[x-r,y1,z-r],[-1,0,0],k,k); b.tagk(hex); };
  /* a strip of wall following a path of [x,z] points */
  const strip=(b,p,th,y0,y1,hex)=>{ for(let i=0;i<p.length-1;i++){ const [a,c]=[p[i],p[i+1]],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*th/2,nz=dx/l*th/2,ex=dx/l*.03,ez=dz/l*.03; b.prism([[a[0]+nx-ex,a[1]+nz-ez],[c[0]+nx+ex,c[1]+nz+ez],[c[0]-nx+ex,c[1]-nz+ez],[a[0]-nx-ex,a[1]-nz-ez]],y0,y1,hex); } };
  /* rounded portal frame standing on the ground, in the x-y plane, three stepped ribs with light lines between */
  const archG=(w,h,t,r,d)=>{ const s=new T.Shape(), o=w/2, i=o-t, ri=Math.max(.05,r-t); s.moveTo(-o,0); s.lineTo(-o,h-r); s.absarc(-o+r,h-r,r,Math.PI,Math.PI/2,true); s.lineTo(o-r,h); s.absarc(o-r,h-r,r,Math.PI/2,0,true); s.lineTo(o,0); s.lineTo(i,0); s.lineTo(i,h-r); s.absarc(o-r,h-r,ri,0,Math.PI/2,false); s.lineTo(-o+r,h-t); s.absarc(-o+r,h-r,ri,Math.PI/2,Math.PI,false); s.lineTo(-i,0); s.closePath(); return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10}); };
  const portal=(b,gl,w,h,t,r,d,m,flip)=>{ const n=3; for(let i=0;i<n;i++){ const q=t*i/n, dd=d-i*t*.16, g=archG(w-2*q,h-q,t/n+.02,Math.max(.4,r-q),dd); if(flip) g.translate(0,0,-dd); b.geom(g,m,C.white);
      if(i){ const e=archG(w-2*q+t*.2,h-q+t*.1,t*.2,Math.max(.4,r-q),.06); e.translate(0,0,flip?-dd-.08:dd+.02); gl.geom(e,m,'#ffffff'); } } };

  /* ---------- the flat, read off the brochure's typical floor plan (unit 101) ----------
     px on a 2.5x enlargement, 44.36 px per foot. Plan-left becomes the tower's end face, plan-top its long side. */
  const S=44.36, pa=X=>(1092-X)/S, pb=Y=>(1825-Y)/S;
  const SIGN={1:[1,-1],2:[1,1],3:[-1,1],4:[-1,-1]};
  const pt=(u,X,Y)=>[SIGN[u][0]*pb(Y),SIGN[u][1]*pa(X)];
  const inv=(u,x,z)=>[1092-z*SIGN[u][1]*S,1825-x*SIGN[u][0]*S];
  const rc=(u,a)=>{ const p=pt(u,a[0],a[1]),q=pt(u,a[2],a[3]); return [Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]; };
  // kind: w white outer, t tan outer, i inner, r ribbed wash parapet
  const WALLS=[[360,43,845,60,'w'],[360,60,376,130,'w'],[828,60,845,130,'w'],[580,60,597,150,'i'],[120,130,162,150,'t'],[358,130,376,150,'w'],[828,130,845,150,'w'],[1083,43,1092,130,'t'],[1083,130,1092,1530,'i'],
    [120,150,137,237,'t'],[120,500,137,592,'t'],[30,592,137,608,'t'],[137,592,447,608,'i'],[580,150,597,608,'i'],[730,592,895,608,'i'],[1005,592,1083,608,'i'],
    [297,718,314,800,'i'],[297,973,314,1052,'i'],[120,1052,137,1070,'t'],[137,1052,297,1070,'k'],[297,1052,609,1070,'i'],[880,608,895,892,'i'],[895,877,1024,892,'i'],[1007,892,1024,1070,'i'],
    [880,1052,895,1352,'i'],[895,1337,1083,1352,'i'],[120,1070,137,1115,'t'],[120,1468,137,1530,'t'],[137,1513,930,1530,'i']];
  // window: rect, sill, head, long axis in plan, open share of its length
  const WINS=[[162,130,358,150,.15,8,'x',.6],[845,130,1083,150,.15,8,'x',.4],[120,237,137,500,2.4,8,'y',0],[120,1115,137,1468,.15,8,'y',.27],[297,800,314,973,3.6,7.4,'y',0],[1024,877,1083,892,5.4,7.6,'x',0],[1024,1052,1083,1070,5.4,7.6,'x',0]];
  const DOORS=[[447,592,580,608],[597,592,730,608],[895,592,1005,608],[895,1052,1007,1070],[930,1513,1083,1530],[297,608,314,718]];
  const LEAF=[[1075,1370,1083,1513],[573,468,580,592],[597,468,604,592],[895,610,902,716],[895,1072,902,1178]];
  const PARA=[[120,608,132,1052]];
  const SLAB=[[120,130,1092,1530],[30,43,1092,150],[30,43,137,608],[36,1070,137,1514]];
  const ROOMS=[
    {id:'foyer',en:'Foyer',gu:'ફોયર',r:[880,1352,1083,1513],d:[4.625,3.625],f:'tile',eye:[985,1440],to:[520,1240]},
    {id:'living',en:'Living room',gu:'લીવીંગ રૂમ',r:[137,1070,880,1513],d:[16.75,10],f:'tile',eye:[815,1395],to:[250,1265]},
    {id:'kitchen',en:'Kitchen',gu:'કિચન',r:[314,608,880,1052],d:[12.75,10],f:'tile',eye:[720,990],to:[420,800]},
    {id:'master',en:'Master bedroom',gu:'માસ્ટર બેડરૂમ',r:[597,150,1083,592],d:[11,10],f:'tile',eye:[655,515],to:[1010,250]},
    {id:'bed',en:'Bedroom',gu:'બેડરૂમ',r:[137,150,580,592],d:[10,10],f:'tile',eye:[520,520],to:[190,260]},
    {id:'atoilet',en:'Attached toilet',gu:'એટેચ ટોયલેટ',r:[895,608,1083,877],d:[4.25,6],f:'wet',eye:[945,650],to:[1040,850]},
    {id:'ctoilet',en:'Common toilet',gu:'કોમન ટોયલેટ',r:[895,1070,1083,1337],d:[4.25,6],f:'wet',eye:[950,1110],to:[1040,1310]},
    {id:'wash',en:'Wash area',gu:'વોશ એરીયા',r:[132,608,297,1052],d:[4,10],f:'kota',eye:[225,660],to:[215,1000]},
    {id:'balcony',en:'Living balcony',gu:'લીવીંગ બાલ્કની',r:[40,1080,120,1504],d:null,f:'deck',eye:[78,1160],to:[-2600,1500]},
    {id:'corner',en:'Corner balcony',gu:'કોર્નર બાલ્કની',r:[40,52,360,130],d:null,f:'deck',eye:[84,104],to:[-2400,-2100]}];
  const EXTRA=[[880,892,1007,1070],[609,1052,880,1070]];
  const arc=(cx,cy,r,a0,a1,n=6)=>[...Array(n+1)].map((_,i)=>{ const a=(a0+(a1-a0)*i/n)*Math.PI/180; return [cx+r*Math.cos(a),cy+r*Math.sin(a)]; });
  const BAL=[[[36,592],...arc(106,119,70,180,270),[360,49]],[[120,1076],...arc(82,1122,46,270,180),...arc(82,1462,46,180,90),[120,1508]],[[845,49],[1092,49]]];
  const DECK=[[[36,592],...arc(106,119,70,180,270),[360,49],[360,130],[120,130],[120,592]],[[120,1076],...arc(82,1122,46,270,180),...arc(82,1462,46,180,90),[120,1508]],[[845,49],[1092,49],[1092,130],[845,130]]];
  const ZE=23.95, BP=pb(600); // tower half depth; portal leg offset

  function balconies(b,u,Y,top){
    for(const p of DECK) b.prism(p.map(q=>pt(u,q[0],q[1])),Y-.85,Y+.5,C.white);
    for(const p of BAL){ const w=p.map(q=>pt(u,q[0],q[1])); strip(b,w,.3,Y-.95,Y+1.35,C.white); if(top===2) continue; strip(b,w,.2,Y+3.75,Y+3.95,C.rail); strip(b,w,.1,Y+1.6,Y+1.68,C.rail);
      for(let i=0;i<w.length-1;i++){ const [a,c]=[w[i],w[i+1]],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(l/.52)); for(let j=0;j<n;j++) post(b,a[0]+(c[0]-a[0])*j/n,a[1]+(c[1]-a[1])*j/n,.055,Y+1.35,Y+3.75,C.rail); } }
  }
  const bxr=(b,u,a,y0,y1,c,ao)=>{ const r=rc(u,a); b.box(r[0],y0,r[1],r[2],y1,r[3],c,ao); };
  const mull=(b,u,v,y0,y1,out)=>{ const n=v[6]==='x'?v[2]-v[0]:v[3]-v[1]; for(const q of (n>150?[0,.333,.667,1]:[0,1])) v[6]==='x'?bxr(b,u,[v[0]+(n-6)*q,v[1]+(out?-2:5),v[0]+(n-6)*q+6,v[3]-5],y0,y1,C.frame):bxr(b,u,[v[0]+(out?-2:5),v[1]+(n-6)*q,v[2]-5,v[1]+(n-6)*q+6],y0,y1,C.frame);
    for(const y of [y0,y1-.18]) v[6]==='x'?bxr(b,u,[v[0],v[1]+(out?-1:5),v[2],v[3]-5],y,y+.18,C.frame):bxr(b,u,[v[0]+(out?-1:5),v[1],v[2]-5,v[3]],y,y+.18,C.frame); };

  /* lift, stair and passage block between the four flats */
  function core(b,Y,H,detail,skin=true){
    const y0=Y+.5,y1=Y+H, w=(x0,z0,x1,z1,k=C.grey,h=y1)=>b.box(x0,y0,z0,x1,h,z1,k,.85);
    b.box(-6.65,Y,-21.9,6.65,Y+.5,22,detail?'#d9d5cf':C.wall);
    if(skin){ b.box(-6.68,Y,21.9,6.68,Y+Math.max(H,.6),22.5,H>=FH?C.tan:C.tan); if(H>=FH){ b.box(-6.7,Y+.04,22.4,6.7,Y+.14,22.53,C.groove); b.box(-6.68,Y,-22.5,-4.6,Y+H,-21.9,C.tan); b.box(4.6,Y,-22.5,6.68,Y+H,-21.9,C.tan); b.box(-4.6,Y,-22.5,4.6,Y+3.6,-21.9,C.tan); for(let i=0;i<9;i++) b.box(-4.6,Y+3.8+i*.68,-22.4,4.6,Y+4.1+i*.68,-22.05,C.rib); } else b.box(-6.68,Y,-22.5,6.68,Y+Math.min(H,3.6),-21.9,C.tan); }
    w(-6.65,14.4,-5.2,14.9); w(-1.6,14.4,1.6,14.9); w(5.2,14.4,6.65,14.9); w(-.25,14.9,.25,21.9);
    if(detail){ for(const s of [-1,1]){ b.box(s*3.4-1.8,y0,14.55,s*3.4+1.8,Math.min(y1,Y+7.6),14.75,C.steel); b.box(s*3.4-.04,y0,14.5,s*3.4+.04,Math.min(y1,Y+7.6),14.56,C.dark); }
      for(let i=0;i<10;i++){ const z=-6.4-i*1.05; b.box(.35,y0,z-1.05,6.3,Math.min(y1,y0+.15+i*.5),z,'#8f8d8b'); b.box(-6.3,y0,z-1.05,-.35,y0+.1+.01*i,z,'#9b9997'); } b.box(-6.3,y0,-21.9,6.3,Math.min(y1,y0+5.2),-17,'#8f8d8b'); for(let i=0;i<14;i++) post(b,0,-6.6-i*.75,.05,y0,Math.min(y1,y0+3+i*.38),C.steel); }
  }

  /* one storey for the campus view; every floor of every tower is an instance of it */
  function storey(){
    const b=new Build(), wins=[];
    for(const u of [1,2,3,4]){
      bxr(b,u,SLAB[0],0,.5,C.white); balconies(b,u,0,0);
      for(const a of WALLS){ if(a[4]==='i'&&!(a[0]===297&&a[1]!==1052)) continue; if(a[4]==='w'&&a[1]===43){ bxr(b,u,a,0,FH,C.white); continue; } const c=a[4]==='w'?C.white:a[4]==='t'?C.tan:C.wall; bxr(b,u,a,a[4]==='w'?0:.5,FH,c); }
      bxr(b,u,[358,41,847,44],.02,.14,C.groove); for(const X of [420,785]) bxr(b,u,[X,41.5,X+3,44],0,FH,C.groove);
      bxr(b,u,PARA[0],-1.1,4.1,C.rib); bxr(b,u,[128,608,300,1052],FH-1,FH-.8,C.wall);
      for(const v of WINS.slice(0,5)){ const c=v[0]===297?C.wall:C.tan; if(v[4]>.3) bxr(b,u,v,.5,v[4]+.5,c); bxr(b,u,v,v[5]+.5,FH,c); mull(b,u,v,v[4]+.5,v[5]+.5,true);
        const r=rc(u,v[6]==='x'?[v[0],v[1]+4,v[2],v[3]]:[v[0]+4,v[1],v[2],v[3]]); wins.push([(r[0]+r[2])/2,(v[4]+v[5])/2+.5,(r[1]+r[3])/2,r[2]-r[0],v[5]-v[4],r[3]-r[1]]); }
    }
    core(b,0,FH,false); return {geo:b.geo(),wins};
  }

  /* portal frames, cabin and terrace: one per tower, repeated by instancing */
  function crown3(){
    const b=new Build(), gl=new Build(), Y=G+FLOORS*FH, H=Y+11.6;
    for(const f of [0,1]) portal(b,gl,2*BP+1.9,H,1.9,3.6,3,new T.Matrix4().makeRotationY(f?Math.PI:0).setPosition(0,0,f?-21.9:21.9));
    const r=new Build();
    r.box(-40,Y,-22,40,Y+.5,22,C.white); r.box(-39,Y+.5,-21,39,Y+.58,21,'#a9a6a2');
    for(const u of [1,2,3,4]){ balconies(r,u,Y,1); for(const a of WALLS.slice(0,1)) bxr(r,u,[360,43,845,60],Y,Y+3.9,C.white); bxr(r,u,[845,46,1092,52],Y,Y+3.9,C.white); bxr(r,u,[120,608,132,1070],Y,Y+3.4,C.rib); }
    r.box(-6.7,Y,-22.5,6.7,H-1.8,-6,C.tan); r.box(-6.7,Y,6,6.7,H-1.8,22.5,C.tan); r.box(-6.2,Y+.5,-6,6.2,Y+9.4,6,C.tan); for(const s of [-1,1]){ r.box(-27,Y+.5,s*22,27,Y+3,s*22.4,C.tan); r.box(s*6.6,Y+.6,-1.6,s*6.75,Y+7.6,1.6,C.dark); }
    r.box(-7.4,Y+9.4,-21.8,7.4,Y+10.2,21.8,C.white); for(const s of [-1,1]) r.box(s*24-2.2,Y+.58,-2.2,s*24+2.2,Y+3.4,2.2,C.white);
    return {frame:b.geo(),glow:gl.geo(),roof:r.geo()};
  }

  /* furniture follows the plan's layout and the furnished render */
  const FURN=[]; // blocking rectangles for walking
  function furnish(b,g,u,Y,cut,shr,ceil){
    const y=Y+.5; FURN.length=0;
    const f=(a,y0,y1,c,rad=.05)=>{ const r=rc(u,a); if(y0<cut) b.rbox(r[0],y+y0,r[1],r[2],y+Math.min(y1,cut),r[3],c,rad); };
    const R=(X,Yp,r,y0,y1,c,n)=>{ const p=pt(u,X,Yp); b.round(p[0],p[1],r,r*1.04,y+y0,y+y1,c,n); };
    const block=a=>FURN.push(a), cush=(X,Yp,w,h,y0,c)=>f([X-w/2,Yp-h/2,X+w/2,Yp+h/2],y0,y0+1.15,c,.16);
    // living
    f([285,1165,655,1385],.03,.09,'#8b857e',.02); f([297,1177,643,1373],.09,.11,'#a39c93',.02);
    const sofa=(a,side,n)=>{ block(a); f(a,.25,1.25,C.sofa2,.12); const v=a[3]-a[1]>a[2]-a[0], L=v?a[3]-a[1]:a[2]-a[0], arm=20, q=(L-2*arm)/n;
      if(v){ f([a[0],a[1],a[0]+30,a[3]],.25,2.7,C.sofa,.2); f([a[0],a[1],a[2],a[1]+arm],.25,2,C.sofa,.16); f([a[0],a[3]-arm,a[2],a[3]],.25,2,C.sofa,.16); for(let i=0;i<n;i++){ f([a[0]+26,a[1]+arm+q*i+1,a[2]+3,a[1]+arm+q*(i+1)-1],1.2,1.65,C.sofa,.16); f([a[0]+24,a[1]+arm+q*i+3,a[0]+44,a[1]+arm+q*(i+1)-3],1.6,2.9,C.sofa,.2); } }
      else { f([a[0],a[3]-30,a[2],a[3]],.25,2.7,C.sofa,.2); f([a[0],a[1],a[0]+arm,a[3]],.25,2,C.sofa,.16); f([a[2]-arm,a[1],a[2],a[3]],.25,2,C.sofa,.16); for(let i=0;i<n;i++){ f([a[0]+arm+q*i+1,a[1]-3,a[0]+arm+q*(i+1)-1,a[3]-26],1.2,1.65,C.sofa,.16); f([a[0]+arm+q*i+3,a[3]-44,a[0]+arm+q*(i+1)-3,a[3]-24],1.6,2.9,C.sofa,.2); } } };
    sofa([150,1212,252,1412],'l',2); sofa([262,1402,606,1504],'b',3);
    cush(202,1246,18,46,1.7,C.blue); cush(204,1372,18,46,1.7,C.sage); cush(306,1452,46,18,1.7,C.sage); cush(356,1455,42,18,1.7,'#d8cfc2'); cush(566,1452,46,18,1.7,C.blue);
    f([165,1424,240,1500],0,1.55,C.wood); f([162,1421,243,1503],1.55,1.65,C.marble); { const p=pt(u,203,1462); R(203,1462,.28,1.65,2.1,C.gold); R(203,1462,.5,2.35,3.2,'#f2d9a8'); }
    { const X=440,Q=1290; block([375,1255,505,1325]); for(const d of [-34,0,34]) R(X+d,Q,.82,1.2,1.38,C.marble,26); f([X-34,Q-35.5,X+34,Q+35.5],1.2,1.38,C.marble,.02); for(const d of [-18,18]) R(X+d,Q,.55,.1,1.2,C.wood2,22); R(X+20,Q,.24,1.38,1.75,C.linen); f([X-40,Q-15,X-12,Q+14],1.38,1.46,C.blue,.02); shr.push([...((p)=>[p[0],y+1.95,p[1]])(pt(u,X+20,Q)),.34]); }
    block([838,1080,880,1340]); f([838,1084,880,1336],.35,1.35,C.wood); f([836,1082,880,1338],1.35,1.47,C.marble); f([874,1080,880,1340],1.5,8.4,C.marble,.01); f([870,1126,876,1294],2.7,5.1,C.wood); f([866,1138,871,1282],2.95,4.85,C.black);
    for(let i=0;i<9;i++) f([870,1304+i*4,877,1306.6+i*4],1.5,8.4,C.wood,.02);
    f([600,1507,604,1512],3,3.02,C.dark); if(cut>6){ f([330,1507,470,1513],4,6.3,C.dark); f([335,1505,465,1509],4.1,6.2,'#c9a48a'); f([350,1503,400,1506],4.6,5.8,'#7d5a48'); f([395,1503,440,1506],4.3,5.3,'#e8ddcd'); }
    // kitchen
    block([314,718,413,1052]); block([314,952,609,1052]);
    f([314,718,406,1052],0,2.65,C.cab); f([406,960,609,1052],0,2.65,C.cab); f([314,716,413,1052],2.65,2.83,C.black,.02); f([406,952,611,1052],2.65,2.83,C.black,.02);
    for(const q of [780,842,904]) f([405,q,408,q+2],.2,2.5,C.wood2,.01); for(const q of [470,540]) f([q,957.5,q+2,960],.2,2.5,C.wood2,.01);
    f([314,718,317,1052],2.83,4.9,'#efece6',.01); f([314,1049,609,1052],2.83,4.9,'#efece6',.01);
    f([330,822,396,900],2.83,2.93,C.black,.02); for(const [p,q] of [[347,842],[380,842],[347,880],[380,880]]) R(p,q,.21,2.93,3.02,C.steel,14);
    f([474,968,545,1030],2.83,2.86,C.steel,.01); f([481,975,538,1022],2.84,2.875,'#7c8388',.01); R(510,1038,.05,2.86,3.9,C.steel,8);
    if(cut>5){ f([335,1016,609,1052],5,7.4,C.cab2); for(const q of [403,471,540]) f([q,1014,q+2,1016.5],5.05,7.35,C.wood2,.01); f([314,722,350,798],5,7.4,C.cab2); f([314,975,350,1016],5,7.4,C.cab2); f([318,828,372,894],5.4,5.75,C.steel); f([318,846,345,876],5.75,8.6,C.steel); }
    block([784,612,880,780]); f([790,612,880,780],0,7.2,C.wood); for(let i=0;i<4;i++) f([787,616,791,776],.4+i*1.7,1.85+i*1.7,i%3?'#5d666b':C.wood2,.01); block([784,792,880,890]); f([788,794,878,888],0,5.9,'#c4c8cb',.08); f([785,800,788,803],1.4,5,C.dark,.01); f([787.5,794,789,888],3.7,3.75,C.dark,.01);
    // basin niche
    block([897,892,1005,942]); f([900,894,1003,940],2.2,2.62,C.wood2); f([915,896,985,938],2.62,2.95,'#fbfaf8',.1); f([912,892,990,894.5],3.7,6.3,'#cfe0e6',.01);
    // beds
    const bed=(hx,dir,c1,c2,head)=>{ const X=(p)=>dir>0?hx+p:hx-p, q=(p0,p1,a,c,y0,y1,col0,rad)=>f([Math.min(X(p0),X(p1)),a,Math.max(X(p0),X(p1)),c],y0,y1,col0,rad); block([Math.min(X(0),X(272)),240,Math.max(X(0),X(272)),492]);
      q(0,12,232,500,.2,3.7,head,.14); q(8,276,242,490,.35,1.05,C.wood2); q(10,272,245,487,1.05,1.8,C.linen,.2); q(120,274,241,491,1.35,1.92,c1,.12); q(96,140,240,492,1.45,1.99,c2,.1);
      for(const a of [256,372]) q(22,78,a,a+104,1.78,2.25,c2==='#8b8076'?'#c7ad93':'#d0a35b',.2); for(const a of [165,506]){ q(4,54,a,a+58,.25,1.5,C.wood); block([Math.min(X(4),X(54)),a,Math.max(X(4),X(54)),a+58]); const p=X(28); R(p,a+29,.16,1.5,1.9,C.gold); R(p,a+29,.36,1.95,2.6,'#f2d9a8'); } };
    bed(1083,-1,'#a98b72','#8b8076',C.brownf); bed(137,1,'#c69749','#8d8576','#8c6a4a');
    if(cut>6) for(let i=0;i<8;i++) f([1078,160+i*52,1083,209+i*52],3.7,8.4,'#a7a19a',.04);
    for(const [x0,x1] of [[376,580],[597,828]]){ f([x0,62,x1,128],0,8.4,C.wood); const n=3,w=(x1-x0)/n; for(let i=0;i<n;i++) f([x0+w*i+1.5,128,x0+w*(i+1)-1.5,134],.1,8.3,i%2?C.cab2:'#c9b294',.02); }
    f([566,275,580,455],.7,1.35,C.wood); f([575,300,580,430],3,4.75,C.black,.02); f([597,275,611,455],.7,1.35,C.wood); f([597,300,602,430],3,4.75,C.black,.02);
    // toilets: shower at the vent end
    for(const [a,c] of [[608,877],[1070,1337]]){ const s=a<700?1:-1, end=s>0?877:1070, D=(p,q)=>s>0?[end-q,end-p]:[end+p,end+q], z=(x0,x1,p,q,y0,y1,k,rad)=>{ const [m,n]=D(p,q); f([x0,m,x1,n],y0,y1,k,rad); };
      if(s>0){ z(1024,1079,128,176,.15,1.35,'#fbfaf8',.2); z(1062,1083,120,184,.4,2.7,'#fbfaf8',.12); z(1035,1083,200,250,2.3,2.7,'#fbfaf8',.1); z(1080,1083,198,252,3.6,6,'#cfe0e6',.01); z(897,1081,96,99,.03,6.6,'#d5e4e8',.01); z(985,995,4,12,3,7,C.steel,.02); z(975,1005,4,30,6.9,7,C.steel,.02); }
      else { f([1024,1178,1079,1226],.15,1.35,'#fbfaf8',.2); f([1062,1170,1083,1234],.4,2.7,'#fbfaf8',.12); f([1035,1092,1083,1142],2.3,2.7,'#fbfaf8',.1); f([1080,1090,1083,1144],3.6,6,'#cfe0e6',.01); f([985,1325,995,1333],3,7,C.steel,.02); f([975,1306,1005,1333],6.9,7,C.steel,.02); } }
    f([896,870,1083,877],.05,Math.min(cut,8.6),'#d9dcdf',.01); f([896,1330,1083,1337],.05,Math.min(cut,8.6),'#d9dcdf',.01);
    // wash area
    block([200,985,292,1048]); f([206,988,292,1048],.05,2.85,'#e9ebec',.08); { const r=rc(u,[222,984,276,988.5]); b.box(r[0],y+.9,r[1],r[2],y+2.1,r[3],C.dark); } f([140,640,146,1000],5.8,5.86,C.steel,.01);
    // balcony planting
    for(const [X,Q] of [[62,1480],[62,1444],[72,560],[72,520],[330,72]]){ R(X,Q,.42,.02,1,'#c9b29a',14); const p=pt(u,X,Q); shr.push([p[0],y+1.7,p[1],.62,X===330?'p':'g']); }
    for(const l of LEAF) f(l,.02,7,C.wood,.02);
    const drape=(ax,c0,c1,fix,s)=>{ const h=Math.min(cut,8.5), n=30, P=i=>{ const q=c0+(c1-c0)*i/n, o=fix+s*(10+5*Math.sin(i/n*38)); return ax==='x'?pt(u,q,o):pt(u,o,q); }; const k=col(C.drape); for(let i=0;i<n;i++){ const p=P(i),q=P(i+1),dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1, a=[p[0],y+.08,p[1]],e=[q[0],y+.08,q[1]],c=[q[0],y+h,q[1]],d=[p[0],y+h,p[1]]; b.quad(a,e,c,d,[-dz/l,0,dx/l],k,k); b.quad(e,a,d,c,[dz/l,0,-dx/l],k,k); } b.tagk(C.drape); };
    drape('y',1424,1500,137,1); drape('y',1085,1112,137,1); drape('x',140,170,150,1); drape('x',312,358,150,1); drape('x',847,868,150,1); drape('x',1020,1078,150,1); drape('y',212,250,137,1); drape('y',487,520,137,1);
    if(ceil){ for(const [X,Q] of [[470,1290],[360,370],[830,370]]){ const [px,pz]=pt(u,X,Q); b.round(px,pz,.1,.1,y+8.3,y+9.4,C.dark); b.round(px,pz,.4,.3,y+8.05,y+8.35,C.linen); for(let i=0;i<3;i++) b.geom(new T.BoxGeometry(1.9,.05,.38),new T.Matrix4().makeRotationY(i*2.094).setPosition(px+Math.cos(i*2.094)*1.25,y+8.2,pz-Math.sin(i*2.094)*1.25),C.wood2); }
      const L=[[200,1130],[440,1130],[680,1130],[200,1460],[440,1460],[700,1440],[980,1430],[400,680],[640,680],[760,980],[520,900],[950,980],[190,200],[520,200],[190,540],[500,540],[660,200],[1020,200],[660,540],[1020,540],[985,740],[985,1200],[215,820]], dl=new T.InstancedMesh(new T.CylinderGeometry(.19,.19,.03,18),new T.MeshBasicMaterial({color:'#fff3da'}),L.length), M4=new T.Matrix4(); L.forEach(([X,Q],i)=>{ const p=pt(u,X,Q); dl.setMatrixAt(i,M4.makeTranslation(p[0],y+9.44,p[1])); }); dl.frustumCulled=false; g.add(dl);
      // cove above the media wall
      f([700,1072,872,1080],8.7,8.8,'#fff3da',.01); }
  }

  /* cutaway storey: chosen flat furnished, the other three bare. ceil adds the slab above for walking */
  function cutaway(floor,sel,cut,ceil){
    const shr=[], g=new T.Group(), b=new Build(), gl=new Build(), Y=G+(floor-1)*FH, y=Y+.5;
    for(const u of [1,2,3,4]){ const me=u===sel, H=me||ceil?cut:Math.min(cut,3), bx=(a,y0,y1,c,ao,B=b)=>bxr(B,u,a,y0,y1,c,ao);
      bx(SLAB[0],Y,y,me?C.white:'#d4d0ca'); balconies(b,u,Y,0);
      for(const r of [...ROOMS,...EXTRA.map(r=>({r,f:'tile'}))]){ const c=me?C[r.f]:{tile:'#d9cfbf',wet:'#aeb9c0',kota:'#aeb9c0',deck:C.deck}[r.f], a=r.id==='corner'?[40,52,360,130]:r.r; bx(a,y,y+.03,c); if(r.id==='corner'){ bx([40,130,120,590],y,y+.03,c); bx([845,52,1090,130],y,y+.03,c); }
        if(me&&r.f==='wet') for(let q=a[1]+44;q<a[3]-4;q+=44) bx([a[0],q,a[2],q+1],y+.03,y+.036,C.grout); if(me&&r.f==='wet') for(let q=a[0]+44;q<a[2]-4;q+=44) bx([q,a[1],q+1,a[3]],y+.03,y+.036,C.grout);
        if(me&&r.f==='tile'){ const s=2.667*S; for(let q=Math.ceil(a[0]/s)*s;q<a[2]-3;q+=s) bx([q,a[1],q+1,a[3]],y+.03,y+.036,C.grout); for(let q=Math.ceil(a[1]/s)*s;q<a[3]-3;q+=s) bx([a[0],q,a[2],q+1],y+.03,y+.036,C.grout); }
        if(me&&r.f==='deck'){ for(let q=a[0]+14;q<a[2];q+=14) bx([q,a[1],q+1.5,a[3]],y+.03,y+.05,C.wood2); if(r.id==='corner'){ for(let q=144;q<590;q+=14) bx([40,q,120,q+1.5],y+.03,y+.05,C.wood2); for(let q=859;q<1090;q+=14) bx([q,52,q+1.5,130],y+.03,y+.05,C.wood2); } } }
      for(const d of DOORS) bx(d,y,y+.03,me?C.tile:'#d9cfbf');
      for(const a of WALLS){ const k=a[4]; bx(a,y,y+H,me?(k==='t'?C.tan:k==='w'?C.white:C.wall):'#c4c0ba',.86); if(!ceil) bx(a,y+H,y+H+.05,me?'#1d3557':'#8d8883'); }
      if(me) for(const a of [[137,150,139,237],[137,500,139,592],[137,150,162,152],[137,1070,139,1115],[137,1468,139,1513],[295,718,297,800],[295,973,297,1052]]) bx(a,y,y+H,C.wall,.86);
      bx(PARA[0],Y-1.1,y+Math.min(3.6,Math.max(H,.5)),C.rib);
      for(const v of WINS){ const X=v[6]==='x', in2=X?[v[0],v[1]+7,v[2],v[3]-7]:[v[0]+6,v[1],v[2]-6,v[3]]; if(v[4]>.3) bx(v,y,y+Math.min(v[4],H),me?C.wall:'#c4c0ba'); if(H>v[4]){ const h1=Math.min(v[5],H), o=v[7], g2=X?[v[0]+(v[2]-v[0])*o,in2[1],v[2],in2[3]]:[in2[0],v[1]+(v[3]-v[1])*o,in2[2],v[3]]; if(me) bx(g2,y+v[4],y+h1,'#cfe3ea',1,gl); 
          if(me){ const n=X?v[2]-v[0]:v[3]-v[1], marks=o?[0,o,(1+o)/2,1]:n>150?[0,.5,1]:[0,1]; for(const q of marks) X?bx([v[0]+(n-5)*q,v[1]+5,v[0]+(n-5)*q+5,v[3]-5],y+v[4],y+h1,C.frame):bx([v[0]+4,v[1]+(n-5)*q,v[2]-4,v[1]+(n-5)*q+5],y+v[4],y+h1,C.frame); bx(X?[v[0],v[1]+4,v[2],v[3]-4]:[v[0]+3,v[1],v[2]-3,v[3]],y+v[4],y+v[4]+.12,C.frame); }
          if(H>v[5]) bx(v,y+v[5],y+H,me?C.wall:'#c4c0ba'); } }
      if(H>7.2) for(const d of DOORS) bx(d,y+7,y+H,C.wall);
      if(me){ furnish(b,g,u,Y,cut,shr,ceil); if(ceil){ bx([358,41,847,130],y+cut-.02,y+cut+.5,'#faf9f7'); bx([116,126,1096,1534],y+cut-.02,y+cut+.5,'#faf9f7'); for(const p of DECK) b.prism(p.map(q=>pt(u,q[0],q[1])),Y+FH-.85,Y+FH+.4,C.white); } } }
    core(b,Y,Math.min(cut,ceil?9.5:3.5),true); if(ceil) b.box(-6.8,Y+10,-22,6.8,Y+10.4,22,C.white);
    for(const s of [-1,1]) for(const q of [-1,1]) b.box(q*BP-.95,Y,s*21.9,q*BP+.95,y+Math.min(cut,ceil?FH:3),s*24.9,C.white);
    g.add(mesh(b),shrubs(shr)); const m=mesh(gl,new T.MeshStandardMaterial({color:'#dfeef2',roughness:.04,transparent:true,opacity:.08,depthWrite:false,envMapIntensity:1.4}),false); m.receiveShadow=false; g.add(m); return g;
  }
  /* what stops you while walking, in plan px */
  const BLOCK=()=>[...WALLS,...PARA,...WINS.map(v=>{ const o=v[7]; return v[6]==='x'?[v[0]+(v[2]-v[0])*o,v[1],v[2],v[3]]:[v[0],v[1]+(v[3]-v[1])*o,v[2],v[3]]; }),[20,20,40,612],[20,20,1092,50],[20,1060,40,1530],[20,1060,120,1078],[20,1506,120,1530],[930,1525,1083,1545],...FURN];

  /* ---------- site: feet, centred on tower B ---------- */
  const WING={A:{x:0,z:72.5},B:{x:0,z:0},C:{x:0,z:-72.5}};
  const RA=Math.atan(.338), PX0=-57.8, PX1=57.9, PZ0=-113.2, ZR=x=>120.8+(PX1-x)*.338; // road line
  const road=(x,z)=>[PX1+x*Math.cos(RA)+z*Math.sin(RA),120.8-x*Math.sin(RA)+z*Math.cos(RA)]; // road frame to site

  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);

  const body=(()=>{ const mk=(pts,w,bv)=>{ const sh=new T.Shape(); pts.forEach((p,i)=>i?(p.length>2?sh.quadraticCurveTo(...p):sh.lineTo(...p)):sh.moveTo(...p)); const g=new T.ExtrudeGeometry(sh,{depth:w-2*bv,bevelEnabled:true,bevelThickness:bv,bevelSize:bv*.6,bevelSegments:3,curveSegments:8}); g.translate(0,0,-(w-2*bv)/2); return g; };
    return { low:()=>mk([[-7.1,1],[-7.2,2.2],[-6.9,2.85,-5.9,3],[-3.4,3.15],[3.2,3.15],[5.6,2.95,6.7,2.5],[7.1,2.2,7.1,1.5],[6.9,.85],[-6.8,.85]],5.7,.35), top:()=>mk([[-5.2,3.05],[-3.9,4.2,-2.7,4.35],[.6,4.4],[1.7,4.3,3.4,3.05]],4.9,.5), roof:()=>mk([[-3.6,4.3],[-2.4,4.52],[.5,4.55],[1.3,4.36]],4.2,.3) }; })();
  function car(b,x,z,rot,c,Y=0){ const m=new T.Matrix4().makeRotationY(rot?0:Math.PI/2).setPosition(x,Y,z); b.geom(body.low(),m,c); b.geom(body.top(),m,'#22282d'); b.geom(body.roof(),m,c);
    for(const a of [-4.4,4.5]) for(const s of [-1,1]){ const w=new T.CylinderGeometry(1.12,1.12,.75,20); w.rotateX(Math.PI/2); w.translate(a,1.12,s*2.55); b.geom(w,m,C.dark); const h=new T.CylinderGeometry(.66,.66,.8,12); h.rotateX(Math.PI/2); h.translate(a,1.12,s*2.56); b.geom(h,m,C.steel); }
    for(const s of [-1,1]){ const l=new T.BoxGeometry(.25,.4,1.1); l.translate(7.05,2.15,s*1.95); b.geom(l,m,'#fbfaf8'); const k=new T.BoxGeometry(.25,.35,1.2); k.translate(-7.2,2.4,s*1.9); b.geom(k,m,'#c23a32'); } }
  const CARS=['#f0efed','#9a9da1','#3c3f45','#7d2f25','#d8d5cf','#2f4668'];
  const GLOW=new T.MeshBasicMaterial({color:'#ffffff'}); GLOW.userData.on=new T.Color('#ffae4a').convertSRGBToLinear(); GLOW.userData.off=new T.Color('#e9dfcc').convertSRGBToLinear();
  const LAWN=[[-52,119],[25,119],[30,121],[31.5,124.5],[-47,150.5],[-52,148]];

  function ground(){
    const g=new T.Group(), b=new Build(), so=new Build(), SHR=[], B=(...a)=>b.box(...a);
    const row=(p,q,h,rr,k)=>{ const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/(rr*1.05))); for(let i=0;i<n;i++){ const u=(i+.5)/n; SHR.push([p[0]+(q[0]-p[0])*u,h+rnd()*.25,p[1]+(q[1]-p[1])*u,rr*(.88+rnd()*.28),k]); } };
    const ZC=112.6;
    b.prism([[PX0,PZ0],[PX1,PZ0],[PX1,ZR(PX1)],[38,ZR(38)],[38,ZC],[PX0,ZC]],-.2,.1,C.paver);
    for(const w of 'ABC') { const z=WING[w].z; b.prism([[-40,z-24],[40,z-24],[40,z+24],[-40,z+24]],.1,.22,'#d8d5d0'); }
    for(const x of [-39.6,39.2]) B(x,.1,-98,x+.4,.14,98,'#efece6');
    // garden
    b.prism([[PX0,ZC],[33,ZC],[38,117],[38,ZR(38)],[PX0,ZR(PX0)]],.1,.7,'#d9cbbd');
    b.prism(LAWN,.7,.95,C.lawn); for(let i=0;i<9;i++) if(i%2) b.prism([[-16+i*5,119.2],[-11+i*5,119.2],[-11+i*5,Math.min(150,124.5+(31.5-(-11+i*5))*.331-.4)],[-16+i*5,Math.min(150,124.5+(31.5-(-16+i*5))*.331-.4)]],.95,.97,C.lawn2);
    row([PX0+1,ZC+.8],[-8,ZC+.8],1.6,1.15,'g'); row([8,ZC+.8],[33,ZC+.8],1.6,1.15,'g'); row([PX0+1,ZC+2],[PX0+1,ZR(PX0)-3],1.6,1.2,'g'); row([-46,151.3],[30,126.3],1.5,.8,'v');
    B(-8,.7,ZC-.6,8,1,ZC+.6,'#b98468');
    // children's play area: blue soft floor, slide tower, swings, spinner
    b.prism([[-52,119],[-24,119],[-26,127],[-22,133],[-30,144.6],[-47,150.5],[-52,148]],.95,1.05,'#7fb2d6'); b.prism([...Array(18)].map((_,i)=>[-33+6*Math.cos(i*.349),128+4.4*Math.sin(i*.349)]),1.05,1.09,'#cfe3f0');
    { const X=-42,Z=136; b.box(X-2.3,1,Z-2.3,X+2.3,5,Z+2.3,'#d9a227'); b.box(X-2.2,4.9,Z-2.2,X+2.2,5.2,Z+2.2,C.red); for(const [p,q] of [[-2.1,-2.1],[2.1,-2.1],[-2.1,2.1],[2.1,2.1]]) post(b,X+p,Z+q,.18,5,9,C.red); b.geom(new T.ConeGeometry(4,2.6,4),new T.Matrix4().makeRotationY(.785).setPosition(X,10.2,Z),C.red); for(let i=0;i<8;i++) b.box(X+2.3+i*.85,1,Z-.9,X+3.2+i*.85,5-i*.55,Z+.9,'#d8452f'); for(let i=0;i<5;i++) b.box(X-.9,1,Z-2.4-i*.7,X+.9,4.6-i*.85,Z-1.7-i*.7,'#3c79b8'); }
    { const X=-33,Z=122.5; for(const q of [-6,0,6]) for(const s of [-1.5,1.5]) post(b,X+q,Z+s,.13,1,8,C.red); b.box(X-6.2,7.9,Z-.14,X+6.2,8.15,Z+.14,C.red); for(const q of [-4,-2,2,4]){ b.box(X+q-.65,2.3,Z-.5,X+q+.65,2.5,Z+.5,C.blue); for(const s of [-.5,.5]) post(b,X+q+s,Z,.03,2.4,7.9,C.steel); } }
    b.round(-31,138,2.2,2.2,1.05,1.6,'#e2b52c',24); b.round(-31,138,.2,.2,1.6,4,'#3a7f3f'); 
    // round pergola and benches
    { const X=22,Z=119.6; b.round(X,Z,8.2,8.2,.7,1.05,'#b98468',40); b.round(X,Z,.55,.45,1.05,9.6,C.rib); for(let i=0;i<16;i++) b.geom(new T.BoxGeometry(8.4,.3,.22),new T.Matrix4().makeRotationY(i*Math.PI/8).multiply(new T.Matrix4().makeTranslation(4.2,0,0)).setPosition(X+Math.cos(i*Math.PI/8)*4.2,9.7,Z-Math.sin(i*Math.PI/8)*4.2),C.rib); for(const r of [2.6,5,7.2,8.4]) b.geom(new T.TorusGeometry(r,.16,6,36),new T.Matrix4().makeRotationX(Math.PI/2).setPosition(X,9.9,Z),C.rib); for(let i=0;i<8;i++){ const a=i*.785+.39; b.geom(new T.BoxGeometry(.5,1.5,3.4),new T.Matrix4().makeRotationY(-a).setPosition(X+Math.cos(a)*5.6,1.8,Z+Math.sin(a)*5.6),C.wood); } }
    for(let i=0;i<3;i++){ const X=-14+i*14,Z=ZR(X)-7.2; b.geom(new T.BoxGeometry(6,.28,1.7),new T.Matrix4().makeRotationY(RA).setPosition(X,2.1,Z),C.wood); for(const s of [-2.2,2.2]) b.geom(new T.BoxGeometry(.4,1.3,1.5),new T.Matrix4().makeRotationY(RA).setPosition(X+s*Math.cos(RA),1.4,Z-s*Math.sin(RA)),C.grey); }
    // drop-off circle inside the gate
    for(let i=0;i<5;i++) b.prism([...Array(30)].map((_,k)=>[47+(8.4-i*1.6)*Math.cos(k*.2094),112.5+(8.4-i*1.6)*Math.sin(k*.2094)]),.1,.13+i*.012,i%2?'#c2bcb2':'#a59c8f');
    // compound wall on three sides
    const wall=(x0,z0,x1,z1)=>{ B(x0,0,z0,x1,5.4,z1,'#ece6de'); B(x0-.1,5.4,z0-.1,x1+.1,5.7,z1+.1,C.white); }; wall(PX0-.7,PZ0,PX0,ZR(PX0)-1); wall(PX1,PZ0,PX1+.7,ZR(PX1)-1); wall(PX0-.7,PZ0-.7,PX1+.7,PZ0);
    // stilt level under each tower
    let ci=0; for(const w of 'ABC'){ const z=WING[w].z; for(const u of [1,2,3,4]){ for(const a of [[30,592,137,630],[120,1470,160,1530],[560,592,610,640],[560,1500,610,1530],[360,43,400,75],[805,43,845,75],[1060,592,1092,640],[1060,43,1092,90]]){ const r=rc(u,a); b.box(r[0],.2,z+r[1],r[2],G,z+r[3],C.tan,.8); } const r=rc(u,SLAB[0]); so.box(r[0],G-.9,z+r[1],r[2],G,z+r[3],'#dcd8d2'); }
      const cb=new Build(); core(cb,-.3,G-.6,true,false); cb.box(-6.65,.2,21.9,6.65,G,22.5,C.tan,.8); cb.box(-6.65,.2,-22.5,-3,G,-21.9,C.tan,.8); cb.box(3,.2,-22.5,6.65,G,-21.9,C.tan,.8); for(const s of [-1,1]) cb.box(s*6.65,.2,-22,s*7,G-.9,-8,C.stone); for(let k=0;k<cb.p.length;k+=3) cb.p[k+2]+=z; for(const k of 'pnck') for(const v of cb[k]) b[k].push(v);
      // reception foyer beside the lift lobby
      const lx=6.9,rx=22; B(lx,.2,z-5,rx,.35,z+21,'#8a7768'); B(lx,.35,z+20.6,rx,G-.9,z+21,C.wood); B(lx,.35,z-5,rx,G-.9,z-4.7,C.rib); B(rx-.2,8.6,z-5,rx,G-.9,z+21,C.white); for(let q=-5;q<21;q+=5.2) B(rx-.2,.35,z+q,rx,8.6,z+q+.18,C.frame);
      b.rbox(9.5,.35,z+13,11.5,3.6,z+19,C.marble,.2); B(9.4,3.6,z+12.9,11.7,3.75,z+19.1,C.wood); b.rbox(9,.35,z-3.5,16,1.8,z-.6,C.sofa,.2); b.rbox(9,1.6,z-4.2,16,3.1,z-3.2,C.sofa2,.2); b.rbox(18,.35,z+1,20.6,1.8,z+7,C.sofa,.2); b.rbox(11.5,.35,z+2,14.5,1.4,z+6,C.black,.08);
      for(const [x,q,v] of [[31.5,-14,1],[31.5,-5,1],[31.5,5,1],[31.5,14,1],[-31.5,-14,1],[-31.5,5,1],[-31.5,14,1],[-16,-13,1],[-16,-4,1],[-16,13,1],[16.5,-14,1]]) if((ci++)%5!==3) car(b,x,z+q,v,CARS[ci%6],.22); }
    car(b,48.5,28,0,'#2f4668',.1); car(b,-49,-60,0,'#f0efed',.1); car(b,-10,-36,1,'#9a9da1',.1); car(b,14,36.5,1,'#7d2f25',.1);
    g.add(mesh(b),shrubs(SHR)); g.userData.soffit=mesh(so); g.add(g.userData.soffit); g.add(front()); return g;
  }

  /* everything square to the road: gate, screen wall, footpath, 45 m road with median and lamps */
  function front(){
    const g=new T.Group(), b=new Build(), gl=new Build(), SHR=[]; g.position.set(PX1,0,120.8); g.rotation.y=RA; const at=(x,z,h=0)=>new T.Matrix4().makeTranslation(x,h,z);
    const R0=7;
    b.box(-420,-.1,.6,420,.4,R0,'#b9b2a8'); b.box(-36,.38,.4,2,.45,R0+.4,'#a79c90'); b.box(-420,-.25,R0,420,.02,R0+147,C.road);
    for(const [z,k] of [[R0+1.4,0],[R0+66,0],[R0+81,0],[R0+145.6,0]]) b.box(-420,.02,z,420,.05,z+.35,'#efece6'); for(const z of [22,44,103,125]) for(let x=-415;x<415;x+=36) b.box(x,.02,R0+z,x+14,.05,R0+z+.4,'#efece6');
    const m0=R0+69,m1=R0+78; b.box(-420,.02,m0,420,.9,m1,'#8f8c86'); for(let i=0;i<150;i++) for(const z of [m0-.06,m1-.02]) b.box(-300+i*4,.05,z,-298+i*4,.95,z+.08,'#2b2b2d'); for(let i=0;i<300;i++) SHR.push([-415+i*2.8+rnd(),1.9,m0+2.6+rnd()*3.8,1.6+rnd()*.7,i%9?'g':'p']);
    for(let i=0;i<7;i++){ const x=-330+i*105, z=(m0+m1)/2; b.round(x,z,.42,.24,.5,31,C.lampc,12); for(const s of [-1,1]){ b.geom(new T.TorusGeometry(6,.17,6,14,1.45),new T.Matrix4().makeRotationY(s>0?-Math.PI/2:Math.PI/2).setPosition(x,25,z+s*6.2),C.lampc); b.rbox(x-.6,30.7,z+s*6.4-1.6,x+.6,31.15,z+s*6.4+2,C.lampc,.12); gl.box(x-.45,30.62,z+s*6.4-1.2,x+.45,30.7,z+s*6.4+1.7,'#ffffff'); } }
    car(b,48,24,1,'#3b3532',0); car(b,-150,40,1,'#e8e6e2',0); car(b,60,30,1,'#2f4668',0); car(b,-70,112,1,'#7d2f25',0); car(b,120,130,1,'#9a9da1',0); car(b,-230,118,1,'#f0efed',0);
    // gate arch with security cabin
    portal(b,gl,35,18,2.4,4.6,8,at(-18.5,-6)); b.box(-34,15.4,-5.4,-3,15.7,1,C.wood);
    b.box(-33.2,0,-5,-19.6,6.2,.2,C.sand2); b.box(-33.2,6.2,-5,-19.6,8.6,.2,'#c79a5e'); b.box(-33.4,8.6,-4.6,-20.4,15.4,-.2,'#6c5a45'); for(let i=0;i<21;i++) b.box(-33.2+i*.62,8.6,-.2,-32.95+i*.62,15.3,.35,C.sand2); 
    b.box(-32.6,.6,.2,-24.6,6,.42,'#5f5b55'); b.box(-23.6,.3,.18,-20,6,.36,C.frame); b.box(-23.3,2.4,.3,-20.3,5.8,.4,'#cfe0e6'); b.box(-34,0,.4,-20,1,2.2,'#cfc3b4'); for(let i=0;i<12;i++) SHR.push([-33.2+i*1.05,1.5,1.3,.8,'g']);
    for(let i=0;i<20;i++) b.box(-3.4+i*.28-14.6+0,0,-3,-3.25+i*.28-14.6,6,-2.8,C.rib);
    // linking panels and ribbed screen wall behind white lilies
    for(let i=0;i<3;i++) b.box(-41.6+i*2.3,0,-1.4,-39.7+i*2.3,7.4,-.6,C.clay); portal(b,gl,40,10,1.5,2.8,3,at(-62.5,-2.4)); b.box(-81.4,0,-1.6,-43.6,8.6,-1,C.clayr); b.box(-80,.2,-.4,-45,1.5,2.4,'#cfc3b4'); for(let i=0;i<46;i++) SHR.push([-79.6+i*.76,2+rnd()*.3,.9+rnd()*.6,.95,i%2?'w':'g']);
    for(let i=0;i<4;i++) b.box(-92.4+i*2.4,0,-1.4,-90.5+i*2.4,7.4,-.6,C.clay); b.box(-122.5,0,-1.2,-92.8,6,-.6,'#ece6de'); b.box(-122.6,6,-1.3,-92.8,6.3,-.5,C.white); for(let i=0;i<20;i++) SHR.push([-121.6+i*1.45,1.4,.4,1.05,i%4?'g':'p']);
    for(let i=0;i<70;i++) for(const s of [-1,1]) SHR.push([s>0?6+i*2.6:-126-i*2.6,1.2,-1.5+rnd()*2,1.4+rnd()*.7,i%6?'g':'p']);
    const img=new Image(), cv=document.createElement('canvas'); cv.width=512; cv.height=530; const tx=new T.CanvasTexture(cv); tx.encoding=T.sRGBEncoding; const sm=new T.MeshBasicMaterial({map:tx,transparent:true}); const s=new T.Mesh(new T.PlaneGeometry(4.9,5.08),sm); s.position.set(-28.6,3.35,.5); g.add(s); g.userData.sign=sm;
    img.onload=()=>{ const k=cv.getContext('2d'); k.drawImage(img,16,16,480,498); k.globalCompositeOperation='source-in'; k.fillStyle='#ffdf9e'; k.fillRect(0,0,512,530); tx.needsUpdate=true; M.onSign&&M.onSign(); }; img.src='img/logo-heaven.png';
    const bm=mesh(b), gm=new T.Mesh(gl.geo(),GLOW); g.add(bm,gm,shrubs(SHR)); return g;
  }

  /* trees: along the plot edges as on the site plan, palms behind the screen wall, loose planting beyond */
  function trees(lite){
    const L=[], Lp=[];
    for(const s of [-1,1]) for(let i=0;i<9;i++){ const z=-104+i*26; L.push([s*61.5,z,2.8+rnd()*.6],[s*62,z+6,3.6+rnd()*.8],[s*61.5,z+12,2.8+rnd()*.6]); }
    for(const x of [-44,-34,-6,6,32,44]) L.push([x,-117,4+rnd()*1.4]);
    for(const [x,z] of [[-58,-113],[-20,-116],[20,-116],[58,-113],[-60,-30],[60,-30],[-60,42],[60,42],[-60,96],[60,96]]) Lp.push([x,z,1]);
    for(let i=0;i<4;i++){ const [x,z]=road(-48-i*10.5,-5.5); Lp.push([x,z,1.05]); } { const [x,z]=road(-38,-8); Lp.push([x,z,.6]); } Lp.push([9,111,.62],[-9,111,.62],[34,100.5,.55]);
    for(const [x,z] of [[12,122.5],[-20,121],[-50,146]]) L.push([x,z,2.7]);
    const far=[], c=Math.cos(RA), s=Math.sin(RA), N=lite?150:300; for(let i=0;i<N;i++){ const a=rnd()*6.283, d=110+Math.pow(rnd(),.9)*640, x=Math.cos(a)*d, z=Math.sin(a)*d*1.1; if(Math.abs(x)<72&&z>-128&&z<170) continue; const rz=(x-PX1)*s+(z-120.8)*c; if(rz>-7&&rz<172) continue; if(rz>172&&rz<260&&Math.abs(x)<200&&rnd()<.6) continue; far.push([x,z,5+rnd()*5]); }
    const g=new T.Group(), tm=new T.MeshStandardMaterial({color:new T.Color('#6a5644').convertSRGBToLinear(),roughness:1}), q0=lite?.7:1, vars=[crown(110*q0,.3),crown(95*q0,.33),crown(120*q0,.28)];
    const all=[...L,...far], m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),k=new T.Color(),v=new T.Vector3(), sets=[[],[],[]], tk=new T.InstancedMesh(new T.CylinderGeometry(.35,.62,1,7),tm,all.length*3); let ti=0;
    all.forEach(([x,z,r],i)=>{ const h=r*(1+rnd()*.45); m.compose(v.set(x,h*.6,z),q.identity(),new T.Vector3(r/7,h*1.2,r/7)); tk.setMatrixAt(ti++,m); for(const a of [rnd()*6,rnd()*6]){ q.setFromEuler(e.set(Math.cos(a)*.6,0,Math.sin(a)*.6)); m.compose(v.set(x-Math.sin(a)*r*.22,h*1.15,z+Math.cos(a)*r*.22),q,new T.Vector3(r/14,r*.9,r/14)); tk.setMatrixAt(ti++,m); } sets[i%3].push([x,h+r*.62,z,r,r*(.86+rnd()*.3),PAL[Math.floor(rnd()*5)]]); });
    sets.forEach((Q,i)=>{ const im=new T.InstancedMesh(vars[i],leafM,Q.length); Q.forEach(([x,y,z,r,ry,cc0],n)=>{ q.setFromEuler(e.set(0,rnd()*6.28,0)); m.compose(v.set(x,y,z),q,new T.Vector3(r,ry,r)); im.setMatrixAt(n,m); im.setColorAt(n,k.set(cc0).convertSRGBToLinear().multiplyScalar(.85+rnd()*.3)); }); im.customDepthMaterial=leafD; im.castShadow=im.receiveShadow=true; im.frustumCulled=false; g.add(im); });
    tk.castShadow=true; tk.frustumCulled=false; g.add(tk);

    const b=new Build(), pp=[],pu=[],pc=[],pn=[]; for(const [x,z,s] of Lp){ b.round(x,z,.62*s,.42*s,0,15*s,'#8a7355',10); for(let i=0;i<20;i++){ const a=i*2.4+x, l=(6.5+rnd()*2)*s, up=1.15-i*.085, c=Math.cos(a), d=Math.sin(a), w=1.25*s, n=6, P=u=>[x+c*l*u,15*s+(up*u*2.9-u*u*(3.1+i*.14))*s,z+d*l*u]; for(let j=0;j<n;j++){ const A=P(j/n),B=P((j+1)/n); for(const [t,s2,u] of [[A,-1,j/n],[B,-1,(j+1)/n],[B,1,(j+1)/n],[A,-1,j/n],[B,1,(j+1)/n],[A,1,j/n]]){ pp.push(t[0]-d*w*s2,t[1]-.25*s*u,t[2]+c*w*s2); pu.push(u,(s2+1)/2); const br=.7+.3*u; pc.push(br,br,br); pn.push(c*.3,.95,d*.3); } } } }
    g.add(mesh(b)); const pg=new T.BufferGeometry(); pg.setAttribute('position',new T.Float32BufferAttribute(pp,3)); pg.setAttribute('uv',new T.Float32BufferAttribute(pu,2)); pg.setAttribute('color',new T.Float32BufferAttribute(pc,3)); pg.setAttribute('normal',new T.Float32BufferAttribute(pn,3)); const pm=new T.Mesh(pg,frondM); pm.customDepthMaterial=frondD; pm.castShadow=pm.receiveShadow=true; g.add(pm);
    return g;
  }

  function field(){ // farmland all round, as in the drone photo of the site
    const g=new T.Group(), b=new Build(); g.position.set(PX1,0,120.8); g.rotation.y=RA; b.box(-1500,-1,-1500,1500,-.3,1500,'#8b9a4e');
    for(const [x,z,w,d,k] of [[-420,-190,250,180,1],[-430,-400,300,190,2],[-110,-520,260,230,1],[170,-420,240,210,0],[90,-200,250,190,2],[-560,160,300,190,1],[-240,160,230,170,2],[10,160,210,220,1],[240,170,260,200,0],[-120,400,300,240,0],[200,390,280,240,1]]){ b.box(x,-.3,z,x+w,-.22,z+d,['#86a04a','#a59a5c','#7f9147'][k]); if(k===1) for(let i=4;i<d;i+=9) b.box(x+4,-.22,z+i,x+w-4,.7,z+i+3,'#6f8a3c'); if(k===2) for(let i=3;i<d;i+=6) b.box(x+3,-.22,z+i,x+w-3,.35,z+i+2.2,'#9aa552'); }
    for(const [x,z,w,d,h] of [[-520,-330,60,40,36],[330,-330,80,44,46],[380,260,70,44,42]]){ b.box(x,-.3,z,x+w,h,z+d,'#ddd8cf',.8); for(let y=5;y<h-4;y+=10) for(let i=5;i<w-6;i+=11) b.box(x+i,y,z-.2,x+i+6,y+5,z+d+.2,'#7b7f86'); }
    const m=mesh(b); g.add(m); return g;
  }

  return { NOISE, paint, Build, C, mat, mesh, col, storey, crown3, cutaway, ground, trees, field, road, WING, ROOMS, EXTRA, WALLS, WINS, DOORS, BAL, DECK, BLOCK, GLOW, S, pt, inv, rc, FH, G, FLOORS, SIGN, RA };
})();
