{
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)], still=matchMedia('(prefers-reduced-motion:reduce)').matches, phone=matchMedia('(pointer:coarse)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const today=(()=>{ const n=new Date(), d=(n-new Date(n.getFullYear(),0,0))/864e5; return +(-23.44*Math.cos(2*Math.PI*(d+10)/365.25)).toFixed(1); })();
const S={mode:'campus',wing:'A',floor:7,unit:2,room:null,cut:5,walk:false,hot:null,t:16.75,dec:23.4,lang:store.get('sh-lang','en'),saved:store.get('sh-saved',[]),tour:false};
const L=(en,gu)=>S.lang==='gu'?gu:en, LL=a=>L(a[0],a[1]);
const gd=n=>S.lang==='gu'?String(n).replace(/\d/g,d=>'૦૧૨૩૪૫૬૭૮૯'[d]):String(n);
const flat=(w=S.wing,f=S.floor,u=S.unit)=>`${w}-${f}0${u}`;
const unflat=s=>{ const m=/^#?([abc])-(\d{1,2})0([1-4])$/i.exec(s||''); return m&&+m[2]>=1&&+m[2]<=14?{wing:m[1].toUpperCase(),floor:+m[2],unit:+m[3]}:null; };
const road=u=>u===2||u===3;
const faces=u=>[road(u)?['north-east','ઉત્તર-પૂર્વ']:['south-west','દક્ષિણ-પશ્ચિમ'],u<3?['north-west','ઉત્તર-પશ્ચિમ']:['south-east','દક્ષિણ-પૂર્વ']];
const outlook=(w,u)=>road(u)?(w==='A'?['Garden and road side','ગાર્ડન અને રોડ બાજુ']:['Between the towers','ટાવરની વચ્ચેની બાજુ']):(w==='C'?['Open rear side','પાછળની ખુલ્લી બાજુ']:['Between the towers','ટાવરની વચ્ચેની બાજુ']);
const ROOMS=window.THREE?M.ROOMS:[], ft=v=>{ const f=Math.floor(v+.001),i=(v-f)*12, w=Math.floor(i+.01); return `${f}′${w}${i-w>.4?'½':''}″`; }, dims=r=>r.d?`${ft(r.d[0])} × ${ft(r.d[1])}`:L('2 ft deep','૨ ફૂટ ઊંડી');

/* ================= sun: Surat 21.2°N 72.9°E on IST. Plan-up is 225° by the brochure's compass ================= */
const UP=225, RAD=Math.PI/180;
const sunAt=(t,dec)=>{ const H=15*(t-12.64)*RAD, ph=21.2*RAD, d=dec*RAD, sa=Math.sin(ph)*Math.sin(d)+Math.cos(ph)*Math.cos(d)*Math.cos(H), alt=Math.asin(sa), az=Math.atan2(-Math.cos(d)*Math.sin(H),Math.cos(ph)*Math.sin(d)-Math.sin(ph)*Math.cos(d)*Math.cos(H)), rel=az-UP*RAD; return {alt,rel,v:[Math.sin(rel)*Math.cos(alt),Math.sin(alt),-Math.cos(rel)*Math.cos(alt)]}; };
/* direct sun on the middle of each room's windows, minding the other towers and the balcony overhead */
const sunHours=()=>{ const u=S.unit, [sx,sz]=M.SIGN[u], oz=M.WING[S.wing].z, y=M.G+(S.floor-1)*M.FH+5, W={living:[[120,1290,'z']],bed:[[120,370,'z'],[260,130,'x']],master:[[964,130,'x']]}, out={};
  const hit=(p,v,z)=>{ let a=0,b=1e9; for(const [i,lo,hi] of [[0,-40.2,40.2],[1,0,155],[2,z-24,z+24]]){ if(Math.abs(v[i])<1e-6){ if(p[i]<lo||p[i]>hi) return false; continue; } let q=(lo-p[i])/v[i],r=(hi-p[i])/v[i]; if(q>r)[q,r]=[r,q]; a=Math.max(a,q); b=Math.min(b,r); } return b>a; };
  for(const id in W){ const seg=[]; let n=0; for(let t=6;t<19;t+=1/6){ const s=sunAt(t+1/12,S.dec), v=s.v; let lit=false; if(s.alt>2*RAD) for(const [X,Y,ax] of W[id]){ const q=M.pt(u,X,Y), c=ax==='x'?v[0]*sx:v[2]*sz; if(c<.04||v[1]/c>4.65/2) continue; const p=[q[0],y,oz+q[1]]; if(!['A','B','C'].some(w=>w!==S.wing&&hit(p,v,M.WING[w].z))) lit=true; }
      if(lit){ n++; const l=seg[seg.length-1]; l&&Math.abs(l[1]-t)<.01?l[1]=t+1/6:seg.push([t,t+1/6]); } } out[id]={h:n/6,seg}; } return out; };

/* ================= 3D ================= */
let V=null;
const wait=()=>new Promise(r=>setTimeout(r,phone?16:0));
const start3D=async step=>{
  const T=THREE, stage=$('#stage'), R=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio,phone?1.5:1.75)); R.outputEncoding=T.sRGBEncoding; R.toneMapping=T.NoToneMapping; R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap; R.shadowMap.autoUpdate=false;
  const cv=R.domElement; cv.tabIndex=0; cv.setAttribute('aria-label','3D model'); stage.prepend(cv);
  const sc=new T.Scene(), cam=new T.PerspectiveCamera(38,1,.4,3000), oc=new T.OrbitControls(cam,cv); oc.enableDamping=!still; oc.dampingFactor=.09; oc.enableZoom=false; oc.maxPolarAngle=1.53; oc.screenSpacePanning=false; oc.autoRotateSpeed=.55;
  sc.fog=new T.Fog('#c9d3da',500,1500); const v3=(x,y,z)=>new T.Vector3(x,y,z);
  const hemi=new T.HemisphereLight('#fff','#887',.6), sun=new T.DirectionalLight('#fff',1.5); sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0006; sun.shadow.normalBias=.25; sc.add(hemi,sun,sun.target);
  const lamp=new T.PointLight('#ffcf94',0,60,1.6); sc.add(lamp);
  const skyL=new T.DirectionalLight('#fff',0); skyL.castShadow=true; skyL.shadow.mapSize.set(1024,1024); skyL.shadow.bias=-.0008; sc.add(skyL,skyL.target);
  const skyMat=new T.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},s:{value:new T.Vector3()},g:{value:new T.Color()},c:{value:new T.Color()}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:M.NOISE+`uniform vec3 a,b,s,g,c;varying vec3 d;void main(){vec3 n=normalize(d);float h=pow(clamp(n.y*1.25+.02,0.,1.),.4);float k=max(dot(n,normalize(s)),0.);vec3 col=mix(b,a,h);
      if(n.y>.01){vec2 q=n.xz/(n.y+.18)*1.1;float f=fbm(q*1.6+fbm(q*.7)*1.4),e=smoothstep(.47,.86,f)*smoothstep(.01,.22,n.y);float f2=fbm(q*1.6+normalize(s.xz+.001)*.18+fbm(q*.7)*1.4);vec3 cl=c*(.82+.5*clamp((f-f2)*4.+.35,0.,1.));col=mix(col,cl,e*.8);}
      col+=g*(pow(k,7.)*.3+pow(k,60.)*.25+pow(k,2200.)*14.);gl_FragColor=vec4(col,1.);}`});
  const sky=new T.Mesh(new T.SphereGeometry(2400,32,20),skyMat); sc.add(sky);

  await step(12); const campus=new T.Group(), grd=M.ground(); campus.add(grd); sc.add(campus);
  await step(40); campus.add(M.field()); await step(48); campus.add(M.trees(phone)); await step(66);

  /* towers: one storey, one crown, instanced for all three */
  const mt=new T.Matrix4(), winT=lit=>M.paint(256,256,(g,w,h)=>{ const G=g.createLinearGradient(0,0,0,h); (lit?[[0,'#fff0cf'],[.35,'#e9c48c'],[1,'#8d6a48']]:[[0,'#1b2126'],[1,'#343b40']]).forEach(x=>G.addColorStop(...x)); g.fillStyle=G; g.fillRect(0,0,w,h); g.fillStyle=lit?'#6f5138':'#22282c'; g.fillRect(70,170,120,60); const cu=(x0,x1)=>{ for(let x=x0;x<x1;x++){ const v=lit?200+45*Math.sin(x*.55):118+34*Math.sin(x*.55); g.fillStyle=lit?`rgb(${v|0},${v*.88|0},${v*.68|0})`:`rgb(${v|0},${v*.98|0},${v*.94|0})`; g.fillRect(x,0,1,h); } }; cu(0,lit?54:74); cu(lit?206:178,256); }), tA=winT(true), tB=winT(false), litM=new T.MeshStandardMaterial({map:tB,emissiveMap:tA,emissive:'#ffffff',emissiveIntensity:0,roughness:.06,envMapIntensity:1.6}), drkM=new T.MeshStandardMaterial({map:tB,roughness:.06,envMapIntensity:1.6});
  const st=M.storey(), cr=M.crown3(), tower={}; await step(84);
  for(const w of ['A','B','C']){ const o=M.WING[w], g=new T.Group(); g.position.set(o.x,0,o.z); sc.add(g);
    const s=new T.InstancedMesh(st.geo,M.mat,14); for(let f=1;f<=14;f++) s.setMatrixAt(f-1,mt.makeTranslation(0,M.G+(f-1)*M.FH,0));
    const lit=[],drk=[],nl=[0],nd=[0]; let sd={A:11,B:29,C:53}[w]; const rn=()=>(sd=(sd*16807)%2147483647)/2147483647; for(let f=1;f<=14;f++){ for(const v of st.wins) (rn()<.62?lit:drk).push([v,f]); nl[f]=lit.length; nd[f]=drk.length; }
    const q=new T.Quaternion(), bx=new T.BoxGeometry(1,1,1), mk=(arr,m)=>{ const im=new T.InstancedMesh(bx,m,arr.length); arr.forEach(([v,f],i)=>im.setMatrixAt(i,mt.compose(v3(v[0],v[1]+M.G+(f-1)*M.FH,v[2]),q,v3(v[3],v[4],v[5])))); return im; };
    const li=mk(lit,litM), dk=mk(drk,drkM), fr=M.mesh({geo:()=>cr.frame}), rf=M.mesh({geo:()=>cr.roof}), gl=new T.Mesh(cr.glow,M.GLOW); s.castShadow=s.receiveShadow=true; for(const m of [s,li,dk]) m.frustumCulled=false; g.add(s,li,dk,fr,rf,gl);
    const hit=new T.Mesh(new T.BoxGeometry(80.4,140,48),new T.MeshBasicMaterial()); hit.position.set(o.x,M.G+70,o.z); hit.updateMatrixWorld(); hit.userData.w=w;
    tower[w]={g,o,hit,slice(f){ const n=f?f-1:14; s.count=n; s.visible=n>0; li.count=nl[n]; dk.count=nd[n]; li.visible=dk.visible=n>0; fr.visible=rf.visible=gl.visible=!f; }}; }
  const hl=new T.Group(), hb=new T.BoxGeometry(1,1,1); hl.add(new T.Mesh(hb,new T.MeshBasicMaterial({color:'#ffc21a',transparent:true,opacity:.5,depthWrite:false})),new T.LineSegments(new T.EdgesGeometry(hb),new T.LineBasicMaterial({color:'#ffffff'}))); sc.add(hl); hl.visible=false;
  const place=(w,f,u)=>{ const o=M.WING[w],[x,z]=M.SIGN[u]; hl.scale.set(34.4,10.2,24.8); hl.position.set(o.x+x*23.6,M.G+(f-1)*M.FH+5,o.z+z*12.4); hl.visible=true; };
  const ring=new T.Mesh(new T.RingGeometry(.45,.62,36),new T.MeshBasicMaterial({color:'#ffc21a',transparent:true,opacity:.9,depthTest:false})); ring.rotation.x=-Math.PI/2; ring.renderOrder=5; ring.visible=false; sc.add(ring);
  let det=null;

  const stops=[[-14,'#0a1836','#1f3a66','#8fa6d8',.32,.32,'#6f8cc8'],[-3,'#1d4a92','#8fb0dc','#ffc9a0',.35,.46,'#9db6e4'],[5,'#4583c4','#f0cfb0','#ffbd80',1.25,.5,'#cfd2da'],[22,'#2f7ac2','#c9dfee','#ffe7c4',1.75,.58,'#dfe8f0'],[80,'#2a6fb8','#c4dcec','#fff6e6',1.95,.62,'#e6eef5']].map(s=>s.map(v=>typeof v==='string'?new T.Color(v).convertSRGBToLinear():v));

  let night=0, amb=1, envT=0, envRT=null; const skyC=new T.Color(), pm=new T.PMREMGenerator(R), envS=new T.Scene(), envG=new T.Mesh(new T.CircleGeometry(2300,40),new T.MeshBasicMaterial()); envG.rotation.x=-Math.PI/2; envG.position.y=-60; envS.add(new T.Mesh(sky.geometry,skyMat),envG);
  const mkEnv=()=>{ const o=envRT; envG.material.color.copy(sc.fog.color).multiplyScalar(.35); envRT=pm.fromScene(envS,0,1,3000); sc.environment=envRT.texture; o&&o.dispose(); dirty=Math.max(dirty,2); }, envSoon=()=>{ if(!envRT) return mkEnv(); clearTimeout(envT); envT=setTimeout(mkEnv,90); };

  /* Progressive renderer. Still: frames with a jittered sun and varied sky directions are averaged into soft light and clean edges.
     Moving: one quick frame, whose resolution adapts to what the device can keep up with. */
  const NS=phone?40:80;
  const mkRT=(d,lin)=>{ const t=new T.WebGLRenderTarget(4,4,{type:d||lin?T.HalfFloatType:R.extensions.has('EXT_color_buffer_float')?T.FloatType:T.HalfFloatType,minFilter:lin?T.LinearFilter:T.NearestFilter,magFilter:lin?T.LinearFilter:T.NearestFilter,depthBuffer:!!d}); if(d) t.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType); return t; };
  const rC=mkRT(1), rM=mkRT(1), rQ=mkRT(0,1), rA=[mkRT(),mkRT()], qs=new T.Scene(), qc=new T.OrthographicCamera(-1,1,1,-1,0,1), quad=new T.Mesh(new T.PlaneGeometry(2,2)); quad.frustumCulled=false; qs.add(quad);
  const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mAO=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:VS,uniforms:{c:{value:null},z:{value:null},p:{value:null},w:{value:1},P:{value:new T.Matrix4()},I:{value:new T.Matrix4()},r:{value:4},sd:{value:0},st:{value:1}},fragmentShader:`varying vec2 u;uniform sampler2D c,z,p;uniform float w,r,sd,st;uniform mat4 P,I;
    float h(vec3 q){q=fract(q*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 vp(vec2 t){float d=texture2D(z,t).x;vec4 q=I*vec4(vec3(t,d)*2.-1.,1.);return q.xyz/q.w;}
    void main(){vec3 col=min(texture2D(c,u).rgb,vec3(24.));float d=texture2D(z,u).x;if(d<.99999){vec3 o=vp(u);vec2 e=1./vec2(textureSize(z,0));vec3 xa=vp(u+vec2(e.x,0.))-o,xb=o-vp(u-vec2(e.x,0.)),ya=vp(u+vec2(0.,e.y))-o,yb=o-vp(u-vec2(0.,e.y));vec3 n=normalize(cross(abs(xa.z)<abs(xb.z)?xa:xb,abs(ya.z)<abs(yb.z)?ya:yb));float oc=0.;
      for(int i=0;i<10;i++){float a=6.2832*h(vec3(gl_FragCoord.xy,sd+float(i)*7.)),b=2.*h(vec3(gl_FragCoord.yx,sd*1.7+float(i)*3.+9.))-1.,l=h(vec3(gl_FragCoord.xy+31.,sd*2.3+float(i)));vec3 v=vec3(sqrt(1.-b*b)*vec2(cos(a),sin(a)),b);v=normalize(v+n*1.001);vec3 s=o+n*r*.02+v*r*(.05+.95*l*l);vec4 q=P*vec4(s,1.);vec2 t=q.xy/q.w*.5+.5;if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)continue;float zz=vp(t).z;if(zz>s.z+r*.01)oc+=smoothstep(0.,1.,r/abs(o.z-zz));}
      float ao=1.-st*oc/10.;col*=ao*mix(vec3(1.05,1.,.96),vec3(1.),ao);}
      vec3 q=w<1.?texture2D(p,u).rgb:col;gl_FragColor=vec4(mix(q,col,w),1.);}`});
  const mOut=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:VS,uniforms:{a:{value:null},b:{value:null},m:{value:0},e:{value:1}},fragmentShader:`varying vec2 u;uniform sampler2D a,b;uniform float m,e;
    vec3 f(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
    void main(){vec3 c=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,m)*e;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=f(c);c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
    float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,.93);vec2 q=u-.5;c*=1.-.32*dot(q,q);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`});

  const pass=(m,t)=>{ quad.material=m; R.setRenderTarget(t); R.render(qs,qc); };
  let sn=0, seed=0, lowK=phone?.72:1; const sD=v3(0,1,0), buf=new T.Vector2(), hal=(i,b)=>{ let f=1,r=0; while(i>0){ f/=b; r+=f*(i%b); i=Math.floor(i/b); } return r; };
  const lowSize=()=>{ R.getDrawingBufferSize(buf); const a=Math.max(4,Math.round(buf.x*lowK)),b=Math.max(4,Math.round(buf.y*lowK)); rM.setSize(a,b); rQ.setSize(a,b); };
  const shade=(k,from,to)=>{ const q=mAO.uniforms; q.c.value=from.texture; q.z.value=from.depthTexture; q.w.value=k; q.P.value.copy(cam.projectionMatrix); q.I.value.copy(cam.projectionMatrixInverse); q.r.value=S.walk?2.2:S.mode==='inside'?3:S.mode==='grounds'?5:7; q.st.value=S.walk?1.1:1; q.sd.value=(seed++%977)+.5; pass(mAO,to); };
  const out=m=>{ const q=mOut.uniforms; q.a.value=rQ.texture; q.b.value=rA[0].texture; q.m.value=m; q.e.value=(S.walk?1.95:S.mode==='inside'?1.35:1.42)*(1+night*.4); pass(mOut,null); };
  const quick=()=>{ skyL.intensity=0; skyL.castShadow=false; hemi.intensity=amb*(S.walk?1.02:.62); M.mat.envMapIntensity=S.walk?.32:.42; R.setRenderTarget(rM); R.render(sc,cam); shade(1,rM,rQ); sn=0; out(0); };
  const sample=()=>{ const ins=S.mode==='inside', c=sun.target.position, i=sn+1, D0=ins?200:420, sp=sun.position.clone(), a=6.2832*hal(i,2), r=.011*Math.sqrt(hal(i,3)), d=sp.clone().sub(c).normalize(), x=v3(0,0,0).crossVectors(d,sD).normalize(), y=v3(0,0,0).crossVectors(d,x);
    sun.position.copy(c).addScaledVector(d.addScaledVector(x,Math.cos(a)*r).addScaledVector(y,Math.sin(a)*r).normalize(),D0);
    const b=6.2832*hal(i,5), e=S.walk?.12+.62*hal(i,7):Math.max(.12,Math.sqrt(1-hal(i,7))), h=Math.sqrt(1-e*e); skyL.castShadow=true; skyL.position.copy(c).add(v3(Math.cos(b)*h,e,Math.sin(b)*h).multiplyScalar(D0)); skyL.target.position.copy(c); const f=skyL.shadow.camera, g=sun.shadow.camera; for(const k of ['left','right','top','bottom','near','far']) f[k]=g[k]; f.updateProjectionMatrix(); skyL.shadow.normalBias=ins?.08:.35;
    skyL.color.copy(skyC); skyL.intensity=amb*(S.walk?1.9:1.05); hemi.intensity=amb*(S.walk?.8:.24); M.mat.envMapIntensity=S.walk?.32:.3;
    R.getDrawingBufferSize(buf); cam.setViewOffset(buf.x,buf.y,hal(i,2)-.5,hal(i,3)-.5,buf.x,buf.y); R.shadowMap.needsUpdate=true; R.setRenderTarget(rC); R.render(sc,cam); sn++; mAO.uniforms.p.value=rA[0].texture; shade(1/sn,rC,rA[1]); rA.reverse(); cam.clearViewOffset(); sun.position.copy(sp); const w=Math.min(1,sn/Math.min(22,NS)); out(w*w*(3-2*w)); };
  const setSun=()=>{ const {alt,rel}=sunAt(S.t,S.dec), deg=alt/RAD;
    let i=0; while(i<stops.length-2&&deg>stops[i+1][0]) i++; const A=stops[i],B=stops[i+1],k=T.MathUtils.clamp((deg-A[0])/(B[0]-A[0]),0,1), mixc=j=>A[j].clone().lerp(B[j],k), num=j=>A[j]+(B[j]-A[j])*k;
    const up=Math.max(alt,-.05), dir=deg>-1?v3(Math.sin(rel)*Math.cos(alt),Math.sin(Math.max(up,.07)),-Math.cos(rel)*Math.cos(alt)).normalize():v3(.5,.8,.45).normalize(), U=skyMat.uniforms;
    U.a.value.copy(mixc(1)); U.b.value.copy(mixc(2)); U.s.value.set(Math.sin(rel)*Math.cos(alt),Math.sin(alt),-Math.cos(rel)*Math.cos(alt)); U.g.value.copy(mixc(3)).multiplyScalar(deg>-8?.7:0); U.c.value.copy(mixc(3)).lerp(mixc(6),.55).multiplyScalar(.35+.75*T.MathUtils.clamp((deg+8)/20,0,1));
    sc.fog.color.copy(mixc(2)); sun.color.copy(mixc(3)); sun.intensity=num(4); hemi.color.copy(mixc(6)); hemi.groundColor.copy(mixc(6)).multiply(new T.Color('#a08f78')); hemi.intensity=num(5)*1.25;
    night=T.MathUtils.clamp((8-deg)/11,0,1); litM.emissiveIntensity=night*1.35; M.GLOW.color.copy(M.GLOW.userData.off).lerp(M.GLOW.userData.on.clone().multiplyScalar(2.3),night); front.sign.color.setScalar(.75+night*.9);
    const ins=S.mode==='inside', c=ins?ctr():v3(0,20,15), h=ins?52:215, dd=ins?200:420;
    if(ins){ lamp.distance=60; lamp.intensity=S.walk?.3+night*.9:night*.9; lamp.position.copy(c); lamp.position.y+=S.walk?7.4:16; } else { const p=M.road(-22,11); lamp.distance=75; lamp.intensity=night*1.5; lamp.position.set(p[0],11,p[1]); }
    sun.position.copy(c).addScaledVector(dir,dd); sun.target.position.copy(c); const sh=sun.shadow.camera; sh.left=sh.bottom=-h; sh.right=sh.top=h; sh.near=10; sh.far=dd*2.2; sh.updateProjectionMatrix(); sun.castShadow=true; sun.shadow.normalBias=ins?.05:.25; R.shadowMap.needsUpdate=true; amb=hemi.intensity; skyC.copy(hemi.color); if(S.walk){ hemi.color.lerp(new T.Color('#ffe6c8'),.5); hemi.groundColor.lerp(hemi.color,.5); } envSoon(); dirty=3; };
  const front={}; grd.traverse(o=>{ if(o.userData.sign) front.sign=o.userData.sign; });

  /* camera */
  let fly=null, dirty=3; const asp=()=>Math.max(1,(S.mode==='inside'?.9:1.3)/cam.aspect);
  const go=(p,t,ms=1300)=>{ if(!S.walk) p=t.clone().add(p.clone().sub(t).multiplyScalar(asp())); if(still||!ms){ cam.position.copy(p); oc.target.copy(t); fly=null; dirty=3; if(!S.walk) oc.update(); return; } fly={p0:cam.position.clone(),t0:oc.target.clone(),p,t,s:performance.now(),ms}; dirty=3; };
  const ctr=()=>{ const o=M.WING[S.wing],[x,z]=M.SIGN[S.unit]; return v3(o.x+x*23.4,M.G+(S.floor-1)*M.FH+1,o.z+z*12); };
  const view=(ms)=>{ const m=S.mode; oc.minDistance=m==='inside'?16:30; oc.maxDistance=m==='inside'?150:640;
    if(m==='campus') go(v3(335,56,293),v3(0,82,cam.aspect>1.1?24:8),ms);
    if(m==='flats'){ const o=M.WING[S.wing],[x,z]=M.SIGN[S.unit],y=M.G+(S.floor-.5)*M.FH; go(v3(o.x+x*225,y*.6+62,o.z+z*205),v3(o.x,80,o.z),ms); }
    if(m==='grounds'){ if(S.hot){ const h=D.hot[S.hot-1]; go(v3(...h.cam),v3(h.at[0],4,h.at[2]),ms); } else go(v3(132,190,262),v3(0,0,42),ms); }
    if(m==='inside'){ const c=ctr(); go(v3(c.x,c.y+46,c.z+31),c.add(v3(0,0,1.5)),ms); } };

  /* ---- walking: position kept in plan px, so doors and furniture come straight from the plan ---- */
  const W={X:985,Y:1440,yaw:0,pit:0,keys:{},path:null,look:null}, CELL=17.7, NX=62, NY=86; let grid=null;
  const hits=(X,Y,r=24)=>solids.some(s=>X>s[0]-r&&X<s[2]+r&&Y>s[1]-r&&Y<s[3]+r); let solids=[];
  const mkGrid=()=>{ solids=M.BLOCK(); grid=new Uint8Array(NX*NY); for(let j=0;j<NY;j++) for(let i=0;i<NX;i++) grid[j*NX+i]=hits(20+i*CELL,40+j*CELL)?0:1; };
  const near=(X,Y)=>{ let b=-1,d=1e9; for(let j=0;j<NY;j++) for(let i=0;i<NX;i++) if(grid[j*NX+i]){ const q=(20+i*CELL-X)**2+(40+j*CELL-Y)**2; if(q<d){ d=q; b=j*NX+i; } } return b; };
  const clear=(a,b)=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.ceil(l/8); for(let i=1;i<n;i++) if(hits(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,22)) return false; return true; };
  const route=(X,Y)=>{ const s=near(W.X,W.Y), e=near(X,Y), prev=new Int32Array(NX*NY).fill(-2), dist=new Float32Array(NX*NY).fill(1e9), open=[s]; prev[s]=-1; dist[s]=0;
    while(open.length){ let bi=0; for(let k=1;k<open.length;k++) if(dist[open[k]]<dist[open[bi]]) bi=k; const c=open.splice(bi,1)[0]; if(c===e) break; const ci=c%NX,cj=(c/NX)|0; for(let dj=-1;dj<2;dj++) for(let di=-1;di<2;di++){ if(!di&&!dj) continue; const i=ci+di,j=cj+dj; if(i<0||j<0||i>=NX||j>=NY||!grid[j*NX+i]||(di&&dj&&(!grid[cj*NX+i]||!grid[j*NX+ci]))) continue; const n=j*NX+i, q=dist[c]+Math.hypot(di,dj); if(q<dist[n]-1e-4){ dist[n]=q; prev[n]=c; if(!open.includes(n)) open.push(n); } } }
    if(prev[e]===-2) return null; const P=[]; for(let c=e;c>=0;c=prev[c]) P.push([20+(c%NX)*CELL,40+((c/NX)|0)*CELL]); P.reverse(); const o=[[W.X,W.Y]]; let i=0; while(i<P.length-1){ let j=P.length-1; while(j>i+1&&!clear(P[i],P[j])) j--; o.push(P[j]); i=j; } return o.slice(1); };
  const wpos=(X=W.X,Y=W.Y)=>{ const p=M.pt(S.unit,X,Y); return [M.WING[S.wing].x+p[0],M.WING[S.wing].z+p[1]]; };
  const yawTo=(X,Y)=>{ const a=wpos(),b=wpos(X,Y); return Math.atan2(a[0]-b[0],a[1]-b[1]); };
  const eye=()=>{ const p=wpos(); cam.position.set(p[0],M.G+(S.floor-1)*M.FH+5.75,p[1]); };
  const stand=id=>{ const r=ROOMS.find(q=>q.id===id)||ROOMS[0]; W.X=r.eye[0]; W.Y=r.eye[1]; W.yaw=yawTo(...r.to); W.pit=-.1; W.path=W.look=null; ring.visible=false; fly=null; eye(); dirty=3; };
  const walkTo=(X,Y,look)=>{ const p=route(X,Y); if(!p||!p.length) return false; W.path=p; W.look=look||null; const e=p[p.length-1],q=wpos(...e); ring.position.set(q[0],M.G+(S.floor-1)*M.FH+.58,q[1]); ring.visible=true; dirty=3; return true; };
  const toRoom=id=>{ const r=ROOMS.find(q=>q.id===id); if(still||!walkTo(r.eye[0],r.eye[1],r.to)) stand(id); };
  const turn=(a,k)=>{ let d=(a-W.yaw)%(2*Math.PI); if(d>Math.PI) d-=2*Math.PI; if(d<-Math.PI) d+=2*Math.PI; W.yaw+=d*k; return Math.abs(d); };
  const stepW=dt=>{ const k=W.keys, f=(k.f?1:0)-(k.b?1:0), r=(k.r?1:0)-(k.l?1:0), v=6.8*dt; let mv=false;
    if(f||r){ W.path=W.look=null; ring.visible=false; const s=Math.sin(W.yaw),c=Math.cos(W.yaw),[sx,sz]=M.SIGN[S.unit], dx=(-s*f+c*r)*v, dz=(-c*f-s*r)*v, dX=-dz*sz*M.S, dY=-dx*sx*M.S, stuck=hits(W.X,W.Y); if(stuck||!hits(W.X+dX,W.Y)) W.X+=dX; if(stuck||!hits(W.X,W.Y+dY)) W.Y+=dY; mv=true; }
    else if(W.path){ const q=W.path[0], l=Math.hypot(q[0]-W.X,q[1]-W.Y), m=v*M.S; if(l>30||W.path.length>1) turn(yawTo(...q),Math.min(1,dt*5)); W.pit+=(-.08-W.pit)*Math.min(1,dt*3); if(l<=m){ [W.X,W.Y]=q; W.path.shift(); if(!W.path.length){ W.path=null; ring.visible=false; } } else { W.X+=(q[0]-W.X)/l*m; W.Y+=(q[1]-W.Y)/l*m; } mv=true; }
    else if(W.look){ if(turn(yawTo(...W.look),Math.min(1,dt*4.5))<.02) W.look=null; mv=true; }
    if(k.tl||k.tr){ W.yaw+=((k.tl?1:0)-(k.tr?1:0))*1.9*dt; mv=true; }
    if(mv){ eye(); dirty=2; const h=ROOMS.find(q=>W.X>=q.r[0]-8&&W.X<=q.r[2]+8&&W.Y>=q.r[1]-8&&W.Y<=q.r[3]+8); if(h&&h.id!==S.room){ S.room=h.id; mark(); } } };
  const me=()=>{ if(!S.walk) return; const a=wpos(), fx=-Math.sin(W.yaw), fz=-Math.cos(W.yaw), q=M.inv(S.unit,a[0]+fx-M.WING[S.wing].x,a[1]+fz-M.WING[S.wing].z), o=flip(), X=o[0](W.X), Y=o[1](W.Y), an=Math.atan2(o[1](q[1])-Y,o[0](q[0])-X)/RAD; $$('.me').forEach(e=>e.setAttribute('transform',`translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${an.toFixed(1)})`)); };

  const KEY={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'tl',ArrowRight:'tr',KeyA:'l',KeyD:'r',KeyQ:'tl',KeyE:'tr'};
  cv.addEventListener('keydown',e=>{ cv.classList.remove('nf'); if(!S.walk) return; const k=KEY[e.code]; if(!k) return; e.preventDefault(); W.keys[k]=1; }); addEventListener('keyup',e=>{ const k=KEY[e.code]; if(k) W.keys[k]=0; }); addEventListener('blur',()=>W.keys={});
  $$('#pad button').forEach(b=>{ const k=b.dataset.k; b.addEventListener('pointerdown',e=>{ e.preventDefault(); stopTour(); b.setPointerCapture(e.pointerId); W.keys[k]=1; }); for(const n of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(n,()=>W.keys[k]=0); b.addEventListener('click',e=>{ if(e.detail===0){ W.keys[k]=1; setTimeout(()=>W.keys[k]=0,250); } }); });
  let drag=null;
  cv.addEventListener('pointerdown',e=>{ stopTour(); drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY}; if(!S.walk) oc.enableZoom=true; cv.classList.add('nf'); cv.focus({preventScroll:true}); if(S.walk) cv.setPointerCapture(e.pointerId); fly=null; oc.autoRotate=false; });
  cv.addEventListener('pointerleave',e=>{ if(e.pointerType==='mouse'){ oc.enableZoom=false; tag.hidden=true; if(S.mode==='campus') hl.visible=false; dirty=2; } });
  const ray=new T.Raycaster(), aim=e=>{ const r=cv.getBoundingClientRect(); ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam); };
  const pick=e=>{ aim(e); const h=ray.intersectObjects(['A','B','C'].filter(w=>tower[w].g.visible).map(w=>tower[w].hit))[0]; if(!h) return null; const w=h.object.userData.w,o=M.WING[w],x=h.point.x-o.x,z=h.point.z-o.z; return {w,f:T.MathUtils.clamp(Math.floor((h.point.y-M.G-.01)/M.FH)+1,1,14),u:x>0?(z<0?1:2):(z<0?4:3)}; };
  const floorHit=e=>{ aim(e); const y=M.G+(S.floor-1)*M.FH+.5, d=ray.ray.direction; if(d.y>-.03) return null; const t=(y-ray.ray.origin.y)/d.y, p=ray.ray.at(t,v3(0,0,0)), o=M.WING[S.wing], q=M.inv(S.unit,p.x-o.x,p.z-o.z); return q; };
  const tag=document.createElement('div'); tag.className='lb'; tag.style.pointerEvents='none'; tag.hidden=true; $('#labels').after(tag);
  cv.addEventListener('pointermove',e=>{ if(S.walk&&drag&&e.buttons){ if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6) W.look=null; W.yaw+=(e.clientX-drag.x)*.0042; W.pit=T.MathUtils.clamp(W.pit+(e.clientY-drag.y)*.0036,-1.1,1); drag.x=e.clientX; drag.y=e.clientY; dirty=2; return; }
    if(e.pointerType==='mouse'&&!e.buttons&&(S.mode==='campus'||S.mode==='flats')&&!S.tour){ const h=pick(e); cv.style.cursor=h?'pointer':'grab'; if(h){ place(h.w,h.f,h.u); const r=cv.getBoundingClientRect(); tag.textContent=flat(h.w,h.f,h.u); tag.style.transform=`translate(${e.clientX-r.left+14}px,${e.clientY-r.top+10}px)`; tag.hidden=false; } else { tag.hidden=true; if(S.mode==='flats') place(S.wing,S.floor,S.unit); else hl.visible=false; } dirty=2; } });
  cv.addEventListener('pointerup',e=>{ const d=drag; drag=null; if(!d||Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>6) return; if(S.walk){ const q=floorHit(e); if(q) walkTo(Math.max(40,Math.min(1080,q[0])),Math.max(50,Math.min(1510,q[1]))); return; } if(S.mode==='campus'||S.mode==='flats'){ const h=pick(e); if(h){ tag.hidden=true; set({mode:'flats',wing:h.w,floor:h.f,unit:h.u},true); } } });
  oc.addEventListener('change',()=>dirty=Math.max(dirty,2));

  /* labels */
  let labs=[]; const box=$('#labels');
  const relabel=()=>{ box.textContent=''; labs=[]; const add=(p,txt,cls,fn)=>{ const b=document.createElement(fn?'button':'div'); b.className='lb '+(cls||''); b.textContent=txt; if(fn){ b.type='button'; b.onclick=()=>{ stopTour(); fn(); }; } box.append(b); labs.push([b,p]); return b; };
    if(S.mode==='campus') for(const w of ['A','B','C']) add(v3(M.WING[w].x,172,M.WING[w].z),cv.clientWidth<520?w:L('Tower ','ટાવર ')+w,'',()=>set({mode:'flats',wing:w}));
    if(S.mode==='grounds') for(const h of [...D.hot].sort((a,b)=>(b.n===S.hot)-(a.n===S.hot))) for(const p of [h.at,...(h.more||[])]){ const b=add(v3(...p),h.n,'n'+(S.hot===h.n?' on':''),()=>set({hot:h.n})); b.setAttribute('aria-label',LL(h.name)); b.title=LL(h.name); }
    if(S.mode==='inside'&&!S.walk){ const o=M.WING[S.wing], y=M.G+(S.floor-1)*M.FH; for(const r of ROOMS){ if(['balcony','corner','foyer','ctoilet','atoilet','wash'].includes(r.id)&&cv.clientWidth<700) continue; const [x,z]=M.pt(S.unit,(r.r[0]+r.r[2])/2,(r.r[1]+r.r[3])/2); add(v3(o.x+x,y+2.5,o.z+z),LL([r.en,r.gu]),'rm',()=>set({room:r.id,walk:true})); }
      for(const u of [1,2,3,4]) if(u!==S.unit){ const [x,z]=M.SIGN[u]; add(v3(o.x+x*22,y+3,o.z+z*13),flat(S.wing,S.floor,u),'fl',()=>set({unit:u})); } } dirty=3; };
  const pv=v3(0,0,0), layout=()=>{ const w=cv.clientWidth,h=cv.clientHeight, used=[]; for(const [b,p] of labs){ pv.copy(p).project(cam); const x=(pv.x+1)/2*w,y=(1-pv.y)/2*h, off=pv.z>1||x<-40||x>w+40||y<-20||y>h+20; let hide=off; if(!off&&(b.classList.contains('rm')||b.classList.contains('n'))){ const bw=b.offsetWidth/2+3; hide=used.some(u=>Math.abs(u[0]-x)<u[2]+bw&&Math.abs(u[1]-y)<(b.classList.contains('n')?34:27)); if(!hide) used.push([x,y,bw]); } b.style.visibility=hide?'hidden':''; if(!hide) b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`; }
    cam.getWorldDirection(pv); $('#needle').setAttribute('transform',`rotate(${-(Math.atan2(pv.x,-pv.z)/RAD)-UP})`); me(); };

  const dispose=g=>g.traverse(o=>o.geometry&&o.geometry.dispose());
  let key='';
  const apply=(full)=>{ const m=S.mode, ins=m==='inside', k=ins?[S.wing,S.floor,S.unit,S.walk?'w':S.cut].join():''; hl.visible=m==='flats'; if(m==='flats') place(S.wing,S.floor,S.unit);
    const z=M.SIGN[S.unit][1]; for(const w of ['A','B','C']){ tower[w].g.visible=m==='campus'||(ins&&(S.walk||w===S.wing))||(m==='flats'&&(w===S.wing||(M.WING[w].z-M.WING[S.wing].z)*z<0)); tower[w].slice(ins&&w===S.wing?S.floor:0); }
    grd.userData.soffit.visible=m!=='grounds'; const fresh=k!==key;
    if(fresh){ if(det){ sc.remove(det); dispose(det); det=null; } key=k; if(ins){ det=M.cutaway(S.floor,S.unit,S.walk?9.5:S.cut,S.walk); det.position.set(M.WING[S.wing].x,0,M.WING[S.wing].z); sc.add(det); if(S.walk) mkGrid(); } }
    oc.enabled=!S.walk; oc.autoRotate=false; cam.near=S.walk?.2:ins?2:4; cam.fov=S.walk?(cam.aspect<.9?84:70):38; cam.rotation.order='YXZ'; cam.updateProjectionMatrix(); $('#pad').hidden=!S.walk; $('#mini').hidden=!S.walk; $('#zin').hidden=$('#zout').hidden=S.walk; if(!S.walk) ring.visible=false;
    setSun(); relabel(); if(S.walk){ if(fresh) stand(S.room||'foyer'); else if(S.room) toRoom(S.room); } else if(full) view(); };
  const size=()=>{ const w=stage.clientWidth,h=stage.clientHeight; if(!w||!h) return; R.setSize(w,h); R.getDrawingBufferSize(buf); for(const t of [rC,...rA]) t.setSize(buf.x,buf.y); lowSize(); cam.aspect=w/h; cam.updateProjectionMatrix(); dirty=3; }; const ro=new ResizeObserver(size); ro.observe(stage); size();
  let seen=true; const io=new IntersectionObserver(e=>{ seen=e[e.length-1].isIntersecting; }); io.observe(stage);
  let last=0, idle=0, avg=16, run=0; const frame=now=>{ requestAnimationFrame(frame); const raw=now-last, dt=Math.min(.05,raw/1000); last=now; if(!seen||V.hold) return;
    if(fly){ const k=Math.min(1,(now-fly.s)/fly.ms), e=k<.5?4*k*k*k:1-(-2*k+2)**3/2; cam.position.lerpVectors(fly.p0,fly.p,e); oc.target.lerpVectors(fly.t0,fly.t,e); if(k>=1) fly=null; dirty=2; }
    if(S.walk){ stepW(dt); cam.rotation.set(W.pit,W.yaw,0); } else oc.update();
    if(dirty>0){ dirty--; if(sn) R.shadowMap.needsUpdate=true; quick(); layout(); idle=now; run++; if(run>4&&raw<250){ avg+=(raw-avg)*.12; if(run%10===0){ const k=avg>27?Math.max(.45,lowK-.13):avg<18?Math.min(1,lowK+.06):lowK; if(k!==lowK){ lowK=k; lowSize(); } } } }
    else { run=0; if(sn<NS&&now-idle>110){ sample(); if(raw<20&&sn<NS&&!phone) sample(); } } };
  const zoom=k=>{ const v=cam.position.clone().sub(oc.target).multiplyScalar(k); v.setLength(T.MathUtils.clamp(v.length(),oc.minDistance,oc.maxDistance)); fly={p0:cam.position.clone(),t0:oc.target.clone(),p:oc.target.clone().add(v),t:oc.target.clone(),s:performance.now(),ms:still?1:300}; };
  $('#zin').onclick=()=>zoom(.75); $('#zout').onclick=()=>zoom(1.33); $('#home').onclick=()=>{ stopTour(); S.walk?stand(S.room||'foyer'):(S.hot=null,view(),relabel(),panel()); };
  M.onSign=()=>dirty=3;
  V={settle(){ if(fly){ cam.position.copy(fly.p); oc.target.copy(fly.t); fly=null; } if(S.walk) cam.rotation.set(W.pit,W.yaw,0); else oc.update(); cam.updateMatrixWorld(); },stand,apply,setSun,relabel,view,walkTo,W,R,sc,cam,oc,sample,quick,layout,go,v3,spin:b=>{ oc.autoRotate=b&&!still; },get lowK(){return lowK},get grid(){return [grid,NX,NY]}};
  apply(false); cam.position.set(420,150,420); oc.target.set(0,60,0); oc.update(); view(2400); await step(100); requestAnimationFrame(frame); $('#load').classList.add('off');
};

/* ================= panel ================= */
const MODES=[['campus','Campus','કેમ્પસ'],['flats','Find a flat','ફ્લેટ શોધો'],['inside','Inside','અંદરથી'],['grounds','Garden','ગાર્ડન']];
const flip=()=>{ const u=S.unit, a=road(u), b=u>2; return [X=>a?2184-X:X, Y=>b?1573-Y:Y, a?1080:18, 30]; }; // the plan turns the way the brochure prints this flat
const planSVG=mini=>{ const [X,Y,vx]=flip(), rect=(a,c,k='')=>{ const p=X(a[0]),q=X(a[2]),r=Y(a[1]),s=Y(a[3]); return `<rect ${k} x="${Math.min(p,q)}" y="${Math.min(r,s)}" width="${Math.abs(q-p)}" height="${Math.abs(s-r)}" fill="${c}"/>`; };
  const F={tile:'#f3ecd9',wet:'#c5d2de',kota:'#b6c6d4',deck:'#d9b48c'};
  return `<svg class="plan" viewBox="${vx} 24 1086 1522" role="img" aria-label="${L('Floor plan of flat','ફ્લેટનો પ્લાન')} ${flat()}">${rect([120,130,1092,1530],F.tile)}${rect([1024,892,1083,1052],'#fff')}${rect([40,130,120,590],F.deck)}${rect([845,52,1083,130],F.deck)}${rect([376,60,580,130],'#c9b294')}${rect([597,60,828,130],'#c9b294')}${ROOMS.map(r=>`<g class="r ${S.room===r.id?'on':''}" data-r="${r.id}">${rect(r.r,F[r.f])}</g>`).join('')}${M.WALLS.map(a=>rect(a,'#24364f')).join('')}${rect([120,608,132,1052],'#8f6438')}${M.WINS.map(a=>rect(a,'#6fb6dc')).join('')}${mini?'':ROOMS.map(r=>{ const cx=(X(r.r[0])+X(r.r[2]))/2,cy=(Y(r.r[1])+Y(r.r[3]))/2, big=['living','kitchen','master','bed'].includes(r.id); return big?`<text x="${cx}" y="${cy-2}">${L(r.en.split(' ')[0],r.gu.split(' ')[0])}</text><text class="d" x="${cx}" y="${cy+48}">${dims(r).replace(/(\D)0″/g,'$1')}</text>`:''; }).join('')}<g class="me"><g transform="scale(${mini?1.7:1})"><path d="M0-46 92 0 0 46Z" fill="#e40a10" stroke="#fff" stroke-width="8"/><circle r="38" fill="#e40a10" stroke="#fff" stroke-width="8"/></g></g></svg>`; };
const mark=()=>{ $$('[data-r]').forEach(b=>{ const on=b.dataset.r===S.room; b.tagName==='BUTTON'?b.setAttribute('aria-pressed',on):b.classList.toggle('on',on); }); };
const hm=h=>{ const m=Math.round(h*60/10)*10; return m?L(`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`,`${gd(Math.floor(m/60))} કલાક${m%60?` ${gd(m%60)} મિનિટ`:''}`):L('No direct sun','સીધો તડકો નહીં'); };
const sunRows=()=>{ const s=sunHours(), p=t=>(t-6)/13*100; return [['living',ROOMS[1]],['master',ROOMS[3]],['bed',ROOMS[4]]].map(([k,r])=>`<div class="sr"><b>${LL([r.en,r.gu])}</b><span>${hm(s[k].h)}</span><div>${s[k].seg.map(g=>`<i style="left:${p(g[0])}%;width:${p(g[1])-p(g[0])}%"></i>`).join('')}<u style="left:${Math.max(0,Math.min(100,p(S.t)))}%"></u></div></div>`).join(''); };
const savedRow=()=>S.saved.length?`<div class="sv"><label>${L('Your shortlist','તમારી પસંદગી')}</label><div class="chips">${S.saved.map(f=>`<button type="button" data-open="${f}">${f}</button>`).join('')}</div><button class="btn alt" data-copy="1">${L('Copy enquiry message','પૂછપરછનો મેસેજ કોપી કરો')}</button></div>`:'';
const panel=()=>{
  $('#modes').innerHTML=MODES.map(m=>`<button type="button" data-m="${m[0]}" aria-pressed="${S.mode===m[0]}">${L(m[1],m[2])}</button>`).join('');
  const b=$('#body'), m=S.mode; let h='';
  if(m==='campus') h=`<h2>${L('Three towers, only 2 BHK','ત્રણ ટાવર, ફક્ત ૨ BHK')}</h2><div class="facts">${[[14,'floors above parking','પાર્કિંગ ઉપર માળ'],[168,'homes in all','કુલ ફ્લેટ'],[4,'flats per floor, each a corner','માળ દીઠ કોર્નર ફ્લેટ'],[2,'lifts in each tower','દરેક ટાવરમાં લીફ્ટ'],[2,'basements for parking','પાર્કિંગ બેઝમેન્ટ'],[45,'metre wide road in front','મીટર પહોળો રોડ']].map(f=>`<div><b>${gd(f[0])}</b><span>${L(f[1],f[2])}</span></div>`).join('')}</div><button class="btn" data-tour="1">${L('Play the guided tour','ગાઈડેડ ટૂર ચાલુ કરો')}</button><div class="row"><button class="btn alt" data-go="flats">${L('Find a flat','ફ્લેટ શોધો')}</button><button class="btn alt" data-in="1">${L('Walk inside','અંદર ચાલો')}</button></div><p>${L('Click any flat on a tower to pick it. Move the time slider to watch sun, shade and evening lights.','ટાવર પર કોઈ પણ ફ્લેટ ક્લિક કરો. તડકો, છાંયો અને સાંજની લાઈટ જોવા સમય બદલો.')}</p>${savedRow()}`;
  if(m==='flats'){ const fc=faces(S.unit), on=S.saved.includes(flat()); h=`<div class="hd"><h2>${L('Flat','ફ્લેટ')} ${flat()}</h2><button type="button" class="save" data-save="1" aria-pressed="${on}">${on?L('Saved','સેવ કર્યો'):L('Save','સેવ કરો')}</button></div><div class="seg">${['A','B','C'].map(w=>`<button type="button" data-w="${w}" aria-pressed="${S.wing===w}">${L('Tower ','ટાવર ')+w}</button>`).join('')}</div><div><label>${L('Floor','માળ')}</label><div class="fgrid">${[...Array(14)].map((_,i)=>`<button type="button" data-f="${i+1}" aria-pressed="${S.floor===i+1}">${gd(i+1)}</button>`).join('')}</div></div><div><label>${L('Flat on this floor, road at the bottom','આ માળ પરનો ફ્લેટ, નીચે રોડ')}</label><div class="key">${[4,1,3,2].map(u=>`<button type="button" data-u="${u}" aria-pressed="${S.unit===u}"><b>${S.floor}0${u}</b><span>${LL(outlook(S.wing,u))}</span></button>`).join('')}</div></div><button class="btn" data-in="1">${L('Walk inside this flat','આ ફ્લેટની અંદર ચાલો')}</button><p>${L(`Living room faces ${fc[0][0]}. Both bedrooms open to the ${fc[1][0]}.`,`લીવીંગ રૂમ ${fc[0][1]} તરફ. બંને બેડરૂમ ${fc[1][1]} તરફ ખુલે છે.`)}</p><div><label>${L('Direct sun through the windows, 6 am to 7 pm','બારીમાંથી સીધો તડકો, સવારે ૬ થી સાંજે ૭')}</label><div id="sunr">${sunRows()}</div></div>${savedRow()}`; }
  if(m==='inside') h=`<h2>${L('Inside','અંદરથી')} ${flat()}</h2><div class="seg"><button type="button" data-walk="0" aria-pressed="${!S.walk}">${L('View from above','ઉપરથી જુઓ')}</button><button type="button" data-walk="1" aria-pressed="${S.walk}">${L('Walk inside','અંદર ચાલો')}</button></div><div class="chips">${ROOMS.map(r=>`<button type="button" data-r="${r.id}" aria-pressed="${S.room===r.id}">${LL([r.en,r.gu])}<br><small>${dims(r)}</small></button>`).join('')}</div>${planSVG()}${S.walk?'':`<div><label for="cut">${L('Wall height','દિવાલની ઊંચાઈ')}</label><input id="cut" type="range" min="0.5" max="9.5" step="0.5" value="${S.cut}"></div>`}<button class="btn alt" data-go="flats">${L('Change flat','ફ્લેટ બદલો')}</button>`;
  if(m==='grounds'){ const o=S.hot&&D.hot[S.hot-1]; h=`<h2>${o?LL(o.name):L('Garden, gate and parking','ગાર્ડન, ગેટ અને પાર્કિંગ')}</h2>${o?`<img class="pic" src="img/${o.img}.jpg" alt=""><p>${LL(o.t)}</p>`:`<p>${L('The towers are lifted off so the whole ground level is visible.','ગ્રાઉન્ડ લેવલ જોવા માટે ટાવર હટાવ્યા છે.')}</p>`}<div class="leg">${D.hot.map(x=>`<button type="button" data-h="${x.n}" aria-pressed="${S.hot===x.n}"><i>${gd(x.n)}</i>${LL(x.name)}</button>`).join('')}</div>`; }
  b.innerHTML=h; $('#mini').innerHTML=S.walk?planSVG(true):'';
  $('#hint').textContent=S.walk?(phone?L('Tap the floor or the plan to walk there. Drag to look','ચાલવા ફ્લોર અથવા પ્લાન પર ટેપ કરો. જોવા ડ્રેગ કરો'):L('Click the floor or the plan to walk there. Drag to look. W A S D also works','ચાલવા ફ્લોર અથવા પ્લાન પર ક્લિક કરો. જોવા ડ્રેગ કરો')):m==='inside'?L('Drag to turn. Click a room to step in','ફેરવવા ડ્રેગ કરો. રૂમ પર ક્લિક કરી અંદર જાઓ'):m==='grounds'?L('Click a number to go there','નંબર પર ક્લિક કરો'):L('Drag to turn. Click a flat to pick it','ફેરવવા ડ્રેગ કરો. ફ્લેટ પર ક્લિક કરો');
  $('#title').hidden=m!=='campus';
};
const set=(o,keep)=>{ if(o.mode&&o.mode!==S.mode){ S.walk=false; S.hot=null; S.room=null; } Object.assign(S,o); if(S.mode!=='inside') S.walk=false; const sc=$('#body').scrollTop, same=!o.mode; panel(); $('#body').scrollTop=same?sc:0; if(V) V.apply(!keep); if(S.mode==='flats'||S.mode==='inside'){ try{ location.replace('#'+flat().toLowerCase()); }catch{} } };
const say=t=>{ const n=$('#toast'); n.textContent=t; n.hidden=false; clearTimeout(say.t); say.t=setTimeout(()=>n.hidden=true,2600); };
const act=e=>{ const b=e.target.closest('[data-go],[data-w],[data-f],[data-u],[data-in],[data-walk],[data-r],[data-h],[data-save],[data-open],[data-copy],[data-tour]'); if(!b) return; const d=b.dataset; if(!d.tour) stopTour();
  if(d.tour) tour(); else if(d.go) set({mode:d.go}); else if(d.w) set({wing:d.w}); else if(d.f) set({floor:+d.f}); else if(d.u) set({unit:+d.u}); else if(d.in) set({mode:'inside',room:'foyer',walk:true}); else if(d.walk) set({walk:d.walk==='1',room:null}); else if(d.h) set({hot:+d.h});
  else if(d.r){ if(S.walk&&b.tagName!=='BUTTON'&&V){ const s=b.closest('svg'), p=new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse()), o=flip(); V.walkTo(o[0](p.x),o[1](p.y)); } else if(S.walk){ S.room=d.r; mark(); V&&V.apply(false); } else set({room:d.r,walk:true}); }
  else if(d.save){ const f=flat(); S.saved=S.saved.includes(f)?S.saved.filter(x=>x!==f):[...S.saved,f]; store.set('sh-saved',S.saved); const y=$('#body').scrollTop; panel(); $('#body').scrollTop=y; }
  else if(d.open){ const f=unflat(d.open); if(f) set({mode:'flats',...f}); }
  else if(d.copy){ const t=L(`Hello, I am interested in Silvassa Heaven, Mota Varachha. Flats I liked: ${S.saved.join(', ')}. Please share price and availability.`,`નમસ્તે, મને સિલવાસા હેવન, મોટા વરાછામાં રસ છે. પસંદ કરેલા ફ્લેટ: ${S.saved.join(', ')}. ભાવ અને ઉપલબ્ધતા જણાવશો.`); navigator.clipboard?.writeText(t).then(()=>say(L('Message copied. Paste it in WhatsApp or SMS','મેસેજ કોપી થયો. WhatsApp અથવા SMS માં પેસ્ટ કરો')),()=>say(t))??say(t); } };
$('#modes').onclick=e=>{ const b=e.target.closest('[data-m]'); if(b){ stopTour(); set({mode:b.dataset.m}); } }; $('#body').onclick=act; $('#mini').onclick=act;
$('#body').addEventListener('input',e=>{ if(e.target.id==='cut'){ S.cut=+e.target.value; clearTimeout(act.t); act.t=setTimeout(()=>V&&V.apply(false),60); } });
const clock=()=>{ const h=Math.floor(S.t),m=Math.round((S.t-h)*60); $('#clock').textContent=`${(h+11)%12+1}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}`; $('#time').value=S.t; const r=$('#sunr'); if(r) r.innerHTML=sunRows(); };
$('#time').oninput=e=>{ stopTour(); S.t=+e.target.value; clock(); V&&V.setSun(); }; $('#season').value='23.4'; $('#season').onchange=e=>{ S.dec=e.target.value==='today'?today:+e.target.value; clock(); V&&V.setSun(); };
$('#full').onclick=()=>{ const s=$('#stage'); document.fullscreenElement?document.exitFullscreen():s.requestFullscreen?.()?.catch(()=>{}); };

/* ================= guided tour ================= */
const STEPS=[
  [6500,['Three 14-storey towers on the 45 m road in Mota Varachha','મોટા વરાછામાં ૪૫ મીટર રોડ પર ૧૪ માળના ત્રણ ટાવર'],()=>{ S.t=16.75; clock(); set({mode:'campus'}); setTimeout(()=>S.tour&&V.spin(true),1500); }],
  [6000,['After sunset the portal frames light up','સૂર્યાસ્ત પછી પોર્ટલ ફ્રેમ ઝળહળે છે'],()=>{ S.t=19.5; clock(); V.setSun(); V.spin(true); }],
  [5500,['Through the lit gate, past the security cabin','લાઈટવાળા ગેટમાંથી, સિક્યુરીટી કેબીન પાસેથી'],()=>set({mode:'grounds',hot:1})],
  [5500,['The garden with its pergola','પર્ગોલા સાથેનો ગાર્ડન'],()=>{ S.t=9; clock(); set({hot:4}); }],
  [5000,['A play area in the garden’s corner','ગાર્ડનના ખૂણે ચિલ્ડ્રન પ્લે એરીયા'],()=>set({hot:6})],
  [5500,['Every flat is a corner flat. This is A-1002','દરેક ફ્લેટ કોર્નરનો છે. આ છે A-1002'],()=>set({mode:'flats',wing:'A',floor:10,unit:2})],
  [6000,['The whole 2 BHK from above','ઉપરથી આખો ૨ BHK'],()=>set({mode:'inside'})],
  [4500,['Step in through the foyer','ફોયરમાંથી અંદર'],()=>set({room:'foyer',walk:true})],
  [6000,['Living room, 16′9″ × 10′','લીવીંગ રૂમ, ૧૬′૯″ × ૧૦′'],()=>set({room:'living'})],
  [6000,['Kitchen, 12′9″ × 10′, with its own wash area','કિચન, ૧૨′૯″ × ૧૦′, અલગ વોશ એરીયા સાથે'],()=>set({room:'kitchen'})],
  [6500,['Master bedroom, 11′ × 10′, with attached toilet','માસ્ટર બેડરૂમ, ૧૧′ × ૧૦′, એટેચ ટોયલેટ સાથે'],()=>set({room:'master'})],
  [7000,['Second bedroom, 10′ × 10′, on the corner','બીજો બેડરૂમ, ૧૦′ × ૧૦′, કોર્નર પર'],()=>set({room:'bed'})]];
let tt=0; const stopTour=()=>{ if(!S.tour) return; S.tour=false; clearTimeout(tt); $('#cap').hidden=true; V&&V.spin(false); };
const tour=()=>{ if(!V) return; stopTour(); S.tour=true; let i=-1; $('#cap').hidden=false; if(innerWidth<761) $('#stage').scrollIntoView({block:'start'}); const nx=()=>{ if(!S.tour) return; if(++i>=STEPS.length){ stopTour(); set({mode:'flats'}); return; } const s=STEPS[i]; $('#cap span').textContent=LL(s[1]); $('#cap i').style.width=(i+1)/STEPS.length*100+'%'; s[2](); tt=setTimeout(nx,s[0]); }; nx(); };
$('#cap button').onclick=()=>stopTour();

/* ================= page ================= */
const orig=new Map(); $$('[data-gu]').forEach(e=>orig.set(e,e.textContent));
let pl=0;
const page=()=>{ document.documentElement.lang=S.lang; $('#lang').textContent=S.lang==='gu'?'English':'ગુજરાતી'; orig.forEach((t,e)=>e.textContent=S.lang==='gu'?e.dataset.gu:t);
  $('#reel').innerHTML=D.renders.map((r,i)=>`<button type="button" data-i="${i}"><img src="img/${r[0]}.jpg" alt="" ${['dusk','look'].includes(r[0])?'width="889" height="1000"':['court','iso'].includes(r[0])?'width="1333" height="1000"':'width="1778" height="1000"'} loading="lazy" decoding="async">${L(r[1],r[2])}</button>`).join('');
  $('#pl').innerHTML=D.plans.map((r,i)=>`<button type="button" data-i="${i}"><span><img src="img/${r[0]}.jpg" alt="" loading="lazy" decoding="async"></span>${L(r[1],r[2])}</button>`).join('');
  $('#am').innerHTML=D.amen.map((a,i)=>{ const ic=`<span class="ic" style="--i:${i}"></span>`; return a[2]?`<button type="button" data-h="${a[2]}">${ic}<b>${LL(a)}</b><small>${L('See it in 3D','3D માં જુઓ')}</small></button>`:`<div>${ic}<b>${LL(a)}</b></div>`; }).join('');
  const rs=ROOMS.filter(r=>r.d), ar=r=>r.d[0]*r.d[1], tot=Math.round(rs.reduce((s,r)=>s+ar(r),0));
  $('#cmp').innerHTML=[...rs].sort((a,b)=>ar(b)-ar(a)).map(r=>`<button type="button" data-room="${r.id}"><b>${LL([r.en,r.gu])}</b><span class="bar"><i style="--w:${(ar(r)/168).toFixed(3)}"></i>${dims(r)}</span></button>`).join('');
  $('#cmpnote').textContent=tot?L(`The rooms printed on the plan add up to about ${tot} sq ft. That is a sum of room sizes, not the RERA carpet area. Choose a room to walk into it.`,`પ્લાનમાં લખેલા રૂમના માપનો સરવાળો આશરે ${gd(tot)} ચો. ફૂટ થાય છે. આ રૂમના માપનો સરવાળો છે, RERA કાર્પેટ એરીયા નથી. રૂમ પસંદ કરી અંદર જાઓ.`):'';
  $('#places').innerHTML=D.places.map((p,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===pl}">${LL(p)}</button>`).join(''); $('#notes').innerHTML=D.notes.map(n=>`<li>${LL(n)}</li>`).join(''); };
/* pan and zoom for the map and for drawings */
const panzoom=(box,inner,W,H)=>{ const P={x:0,y:0,k:1,W,H}, pts=new Map(); const min=()=>Math.min(box.clientWidth/P.W,box.clientHeight/P.H), draw=()=>{ const w=box.clientWidth,h=box.clientHeight,a=P.W*P.k,b=P.H*P.k; P.x=a<w?(w-a)/2:Math.min(0,Math.max(w-a,P.x)); P.y=b<h?(h-b)/2:Math.min(0,Math.max(h-b,P.y)); inner.style.transform=`translate(${P.x}px,${P.y}px) scale(${P.k})`; };
  P.zoom=(f,cx=box.clientWidth/2,cy=box.clientHeight/2)=>{ const k=Math.max(min(),Math.min(3,P.k*f)); P.x=cx-(cx-P.x)*k/P.k; P.y=cy-(cy-P.y)*k/P.k; P.k=k; draw(); }; P.fit=()=>{ P.k=min(); P.x=P.y=0; draw(); }; P.to=(x,y,k)=>{ P.k=Math.max(k,min()); P.x=box.clientWidth/2-x*P.k; P.y=box.clientHeight/2-y*P.k; draw(); };
  box.addEventListener('pointerdown',e=>{ box.setPointerCapture(e.pointerId); pts.set(e.pointerId,[e.clientX,e.clientY]); }); for(const n of ['pointerup','pointercancel']) box.addEventListener(n,e=>pts.delete(e.pointerId));
  box.addEventListener('pointermove',e=>{ const o=pts.get(e.pointerId); if(!o) return; const r=box.getBoundingClientRect(); if(pts.size===2){ const q=[...pts].find(p=>p[0]!==e.pointerId)[1], d0=Math.hypot(o[0]-q[0],o[1]-q[1]), d1=Math.hypot(e.clientX-q[0],e.clientY-q[1]); P.zoom(d1/(d0||1),(e.clientX+q[0])/2-r.left,(e.clientY+q[1])/2-r.top); } else { P.x+=e.clientX-o[0]; P.y+=e.clientY-o[1]; draw(); } pts.set(e.pointerId,[e.clientX,e.clientY]); });
  box.addEventListener('wheel',e=>{ if(box.id==='map'&&!e.ctrlKey&&document.activeElement!==box) return; e.preventDefault(); const r=box.getBoundingClientRect(); P.zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top); },{passive:false}); return P; };
const mapEl=$('#map'); mapEl.tabIndex=0; const MK=1740/900, mp=panzoom(mapEl,mapEl.firstElementChild,1740,2335);
const spot=(i,k)=>{ pl=i; const p=D.places[i],x=p[2]*MK,y=p[3]*MK; $('#pin').style.left=x+'px'; $('#pin').style.top=y+'px'; mp.to(x,y,k); $$('#places button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i)); };
$('#places').onclick=e=>{ const b=e.target.closest('button'); if(b) spot(+b.dataset.i,.8); }; const mro=new ResizeObserver(()=>spot(pl,mp.k===1?.55:mp.k)); mro.observe(mapEl);
const dlg=$('#dlg'), zi=$('#zoom img'), zp=panzoom($('#zoom'),zi,1,1);
const open=r=>{ $('#dt').textContent=L(r[1],r[2]); zi.src=`img/${r[0]}.jpg`; dlg.showModal(); const go=()=>{ zp.W=zi.naturalWidth; zp.H=zi.naturalHeight; zp.fit(); }; zi.complete&&zi.naturalWidth?go():zi.onload=go; };
$('#dx').onclick=()=>dlg.close(); $('#dp').onclick=()=>zp.zoom(1.4); $('#dm').onclick=()=>zp.zoom(.7);
$('#reel').onclick=e=>{ const b=e.target.closest('button'); if(b) open(D.renders[b.dataset.i]); }; $('#pl').onclick=e=>{ const b=e.target.closest('button'); if(b) open(D.plans[b.dataset.i]); };
const slide=d=>$('#reel').scrollBy({left:d*$('#reel').clientWidth*.8,behavior:still?'auto':'smooth'}); $('#rp').onclick=()=>slide(-1); $('#rn').onclick=()=>slide(1); $('#reel').addEventListener('keydown',e=>{ if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ e.preventDefault(); slide(e.key==='ArrowRight'?1:-1); } });
const toTop=()=>scrollTo({top:0,behavior:still?'auto':'smooth'});
$('#am').onclick=e=>{ const b=e.target.closest('[data-h]'); if(!b) return; stopTour(); set({mode:'grounds'},true); set({hot:+b.dataset.h}); toTop(); };
$('#cmp').onclick=e=>{ const b=e.target.closest('[data-room]'); if(!b) return; stopTour(); set({mode:'inside'},true); set({room:b.dataset.room,walk:true}); toTop(); };
$('#lang').onclick=()=>{ S.lang=S.lang==='gu'?'en':'gu'; store.set('sh-lang',S.lang); page(); panel(); V&&V.relabel(); };
const fromHash=()=>{ const f=unflat(location.hash); if(f&&(S.mode!=='flats'&&S.mode!=='inside'||flat()!==flat(f.wing,f.floor,f.unit))) set({mode:'flats',...f}); }; addEventListener('hashchange',fromHash);
const step=async p=>{ $('#load i').style.width=p+'%'; await wait(); };
page(); panel(); clock();
setTimeout(async()=>{ try{ if(!window.THREE) throw Error('no three'); await start3D(step); window.HV=V; fromHash(); }catch(err){ console.error(err); $('#load').classList.remove('off'); $('#load span').textContent=L('3D could not start on this device. The renders, plans and details below still work.','આ ડિવાઈસ પર 3D શરૂ થયું નહીં. નીચેની તસવીરો અને પ્લાન જોઈ શકો છો.'); } },40);
}
