/* MECHAKX 3D view: small built-in WebGL engine (no libraries, works offline) + 3D scenes for the Engine bench and Grease Hardness.
   The 2D lab keeps running underneath; the 3D scene only reads its state. Falls back to 2D if WebGL is missing, Lite mode is on, or 3D is Off in Settings. */
(()=>{'use strict';
const B=document.body,PI=Math.PI,cl=(a,b,c)=>Math.min(c,Math.max(b,a));
const M={id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
mul:(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
T:(x,y,z)=>{const m=M.id();m[12]=x;m[13]=y;m[14]=z;return m},S:k=>{const m=M.id();m[0]=m[5]=m[10]=k;return m},
RX:a=>{const c=Math.cos(a),s=Math.sin(a),m=M.id();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},
RZ:a=>{const c=Math.cos(a),s=Math.sin(a),m=M.id();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m},
P:(f,a,n,r)=>{const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(r+n)/(n-r);o[11]=-1;o[14]=2*r*n/(n-r);return o},
L:(e,c)=>{let z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],l=Math.hypot(...z);z=z.map(v=>v/l);let x=[z[2],0,-z[0]];l=Math.hypot(...x);x=x.map(v=>v/l);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-d(x,e),-d(y,e),-d(z,e),1])}};
/* geometry: arrays of [pos,normal] triangles */
const G={cyl:(r0,r1,h,n=28,cap=1)=>{const v=[],H=h/2,sl=(r0-r1)/h;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=[Math.cos(a),Math.sin(a)],Bb=[Math.cos(b),Math.sin(b)],nm=p=>{const l=Math.hypot(p[0],sl,p[1]);return[p[0]/l,sl/l,p[1]/l]};
const p=(q,r,y)=>[q[0]*r,y,q[1]*r],na=nm(A),nb=nm(Bb);v.push(p(A,r0,-H),na,p(Bb,r0,-H),nb,p(Bb,r1,H),nb,p(A,r0,-H),na,p(Bb,r1,H),nb,p(A,r1,H),na);
if(cap){v.push([0,H,0],[0,1,0],p(Bb,r1,H),[0,1,0],p(A,r1,H),[0,1,0],[0,-H,0],[0,-1,0],p(A,r0,-H),[0,-1,0],p(Bb,r0,-H),[0,-1,0])}}return v},
box:(w,h,d)=>{const x=w/2,y=h/2,z=d/2,v=[],F=(n,a,b,c,e)=>v.push(a,n,b,n,c,n,a,n,c,n,e,n);
F([0,0,1],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]);F([0,0,-1],[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]);F([1,0,0],[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]);F([-1,0,0],[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]);F([0,1,0],[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]);F([0,-1,0],[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]);return v},
sph:(r,n=16)=>{const v=[],q=(i,j)=>{const a=i/n*PI,b=j/(2*n)*2*PI,p=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];return[p.map(t=>t*r),p]};for(let i=0;i<n;i++)for(let j=0;j<2*n;j++){const a=q(i,j),b=q(i+1,j),c=q(i+1,j+1),d=q(i,j+1);v.push(...a,...b,...c,...a,...c,...d)}return v}};
const VS='attribute vec3 p;attribute vec3 n;uniform mat4 uM,uV;varying vec3 vN,vP;void main(){vec4 w=uM*vec4(p,1.);vN=(uM*vec4(n,0.)).xyz;vP=w.xyz;gl_Position=uV*w;}';
const FS='precision mediump float;varying vec3 vN,vP;uniform vec3 uC,uE;uniform float uA,uS;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 L=normalize(vec3(.5,.9,.6)),V=normalize(uE-vP),H=normalize(L+V);float d=max(dot(n,L),0.),sp=pow(max(dot(n,H),0.),48.)*uS,rim=pow(1.-max(dot(n,V),0.),3.)*.22;vec3 c=uC*(.34+.14*n.y+.78*d)+sp+rim*vec3(.35,.55,1.);gl_FragColor=vec4(c,uA);}';
function start(cv,build){
 const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)return null;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
 const U=n=>gl.getUniformLocation(pr,n),aP=gl.getAttribLocation(pr,'p'),aN=gl.getAttribLocation(pr,'n'),ms=[];
 const S={yaw:.8,pitch:.35,dist:6,tg:[0,.6,.9],d0:6,y0:.8,p0:.35,idle:performance.now(),
  add(v,c,o={}){const f=new Float32Array(v.flat()),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);const m={b,n:v.length/2,c,a:o.a??1,sp:o.sp??.35,m:M.id()};ms.push(m);return m},
  reset(){S.yaw=S.y0;S.pitch=S.p0;S.dist=S.d0;S.idle=performance.now()}};
 const upd=build(S);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 const dpr=()=>B.dataset.q3=='low'?1:Math.min(2,devicePixelRatio||1),pt=new Map();let pd=0;
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);S.idle=performance.now()};
 cv.onpointerup=cv.onpointercancel=e=>{pt.delete(e.pointerId);pd=0};
 cv.onpointermove=e=>{if(!pt.has(e.pointerId))return;const o=pt.get(e.pointerId);S.idle=performance.now();if(pt.size==2){const q=[...pt.values()],d=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]);if(pd)S.dist=cl(S.dist*pd/d,2.5,12);pd=d;pt.set(e.pointerId,[e.clientX,e.clientY]);return}
  S.yaw-=(e.clientX-o[0])*.01;S.pitch=cl(S.pitch+(e.clientY-o[1])*.01,-.2,1.4);pt.set(e.pointerId,[e.clientX,e.clientY])};
 cv.addEventListener('wheel',e=>{e.preventDefault();S.dist=cl(S.dist*(1+Math.sign(e.deltaY)*.08),2.5,12);S.idle=performance.now()},{passive:false});
 const col=new Float32Array(3);let raf=0;
 const frame=t=>{if(!cv.isConnected){return}raf=requestAnimationFrame(frame);if(document.hidden||cv.offsetParent===null)return;
  const k=dpr(),w=Math.round(cv.clientWidth*k),h=Math.round(cv.clientHeight*k);if(!w||!h)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);
  if(t-S.idle>4000&&!B.classList.contains('nomo'))S.yaw+=.003;upd(t/1000);
  const cp=Math.cos(S.pitch),e=[S.tg[0]+Math.sin(S.yaw)*cp*S.dist,S.tg[1]+Math.sin(S.pitch)*S.dist,S.tg[2]+Math.cos(S.yaw)*cp*S.dist],V=M.mul(M.P(.8,w/h,.1,60),M.L(e,S.tg));
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(U('uV'),false,V);gl.uniform3fv(U('uE'),e);
  for(const pass of [0,1]){gl.depthMask(!pass);for(const m of ms){if(m.hide||(m.a<1)!=!!pass)continue;gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(aP);gl.enableVertexAttribArray(aN);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aN,3,gl.FLOAT,false,24,12);
   gl.uniformMatrix4fv(U('uM'),false,m.m);gl.uniform3fv(U('uC'),m.c);gl.uniform1f(U('uA'),m.a);gl.uniform1f(U('uS'),m.sp);gl.drawArrays(gl.TRIANGLES,0,m.n)}}gl.depthMask(true)};
 raf=requestAnimationFrame(frame);return S}
const num=s=>parseFloat(String(s).replace(/[^\d.\-]/g,''))||0,rot=e=>{const m=/rotate\((-?[\d.]+)deg/.exec(e?e.style.transform:'');return m?+m[1]*PI/180:0};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
/* ---------- Engine scene ---------- */
function eng(S){S.tg=[0,.75,.9];S.d0=S.dist=7;const R=.28,Lr=.95,a=(v,c,o)=>S.add(v,c,o);
 a(G.box(3.4,.1,3.2),[.1,.16,.3]).m=M.T(0,-.75,.9);const cs=a(G.box(1.1,.9,.9),[.45,.5,.6],{a:.3});cs.m=M.T(0,-.15,0);
 a(G.cyl(.27,.27,1.0,32,0),[.7,.85,1],{a:.38}).m=M.T(0,1.1,0);const hd=a(G.cyl(.36,.36,.26,28),[.5,.52,.58]);hd.m=M.T(0,1.72,0);
 for(let i=0;i<3;i++)a(G.cyl(.43,.43,.04,28),[.42,.44,.5]).m=M.T(0,1.64+i*.1,0);
 const pis=a(G.cyl(.24,.24,.34,28),[.82,.84,.88],{sp:.9}),rod=a(G.box(.08,Lr,.1),[.6,.62,.68],{sp:.8}),arm=a(G.box(.12,.62,.08),[.55,.58,.64]),pin=a(G.sph(.07),[.9,.7,.2]),fl=a(G.sph(.2),[1,.55,.1],{a:0});
 a(G.cyl(.07,.07,2.8,16),[.7,.72,.78],{sp:.9}).m=M.mul(M.T(0,0,1.1),M.RX(PI/2));
 const fw=a(G.cyl(.62,.62,.12,36),[.95,.62,.12],{sp:.7}),mk=a(G.box(.16,.22,.16),[1,1,1]),dh=a(G.cyl(.52,.52,.62,32),[.15,.4,1],{a:.35}),dr=a(G.cyl(.4,.4,.14,32),[.8,.85,.95],{sp:.8}),dm=a(G.box(.12,.2,.12),[1,.4,.1]),ta=a(G.box(1.1,.08,.1),[.8,.8,.85]);
 dh.m=M.mul(M.T(0,0,1.9),M.RX(PI/2));ta.m=M.T(.8,.52,1.9);
 return t=>{const th=rot(document.getElementById('fw')),on=document.getElementById('lamp')&&document.getElementById('lamp').getAttribute('fill')=='#22C55E',ex=cl((num(document.getElementById('o7').textContent)-200)/450,0,1),ld=cl(num(document.getElementById('lv').textContent)/100,0,1);
  const px=R*Math.sin(th),py=R*Math.cos(th),ppy=py+Math.sqrt(Lr*Lr-px*px),ang=Math.atan2(-px,ppy-py);
  pis.m=M.T(0,ppy+.1,0);rod.m=M.mul(M.T(px/2,(py+ppy)/2,0),M.RZ(ang));arm.m=M.mul(M.T(0,0,0),M.RZ(-th));pin.m=M.T(px,py,.02);
  fw.m=M.mul(M.T(0,0,.9),M.mul(M.RZ(-th),M.RX(PI/2)));mk.m=M.mul(M.T(0,0,.9),M.mul(M.RZ(-th),M.T(0,.6,0)));dr.m=M.mul(M.T(0,0,1.9),M.mul(M.RZ(-th),M.RX(PI/2)));dm.m=M.mul(M.T(0,0,1.9),M.mul(M.RZ(-th),M.T(0,.36,.09)));
  hd.c=mix([.5,.52,.58],[1,.35,.1],ex);dh.c=mix([.15,.4,1],[1,.5,.15],ld);
  const w=((th%(2*PI))+2*PI)%(2*PI),d=Math.min(w,2*PI-w),f=on?cl(1-d/.9,0,1):0;fl.a=f*.85;fl.m=M.mul(M.T(0,ppy+.4,0),M.S(.6+f*.6))}}
/* ---------- Hardness scene ---------- */
function hard(S){S.tg=[-.3,.8,0];S.d0=S.dist=6;S.y0=S.yaw=.6;S.p0=S.pitch=.3;const a=(v,c,o)=>S.add(v,c,o);
 a(G.cyl(2.2,2.2,.08,40),[.1,.16,.3]).m=M.T(0,-.5,0);const cup=a(G.cyl(.95,.95,.9,40,0),[.8,.9,1],{a:.18});cup.m=M.T(0,0,0);
 const gr=a(G.cyl(.9,.9,.7,40),[.96,.62,.06],{sp:.7});gr.m=M.T(0,-.08,0);
 const dent=a(G.cyl(.3,.3,.01,32),[.4,.2,.03]),cone=a(G.cyl(0,.32,.6,32),[.2,.45,1],{sp:.9}),rod=a(G.cyl(.05,.05,1.6,12),[.75,.77,.82],{sp:.9}),top=a(G.box(.5,.25,.5),[.32,.35,.42]);
 a(G.box(.16,3,.16),[.32,.35,.42]).m=M.T(-1.5,.9,0);a(G.box(1.6,.14,.16),[.32,.35,.42]).m=M.T(-.75,2.3,0);
 return t=>{const dp=cl(rot0(document.getElementById('cn'))/70*400,0,500),tip=.62-dp/400*.85;cone.m=M.T(0,tip+.3,0);rod.m=M.T(0,tip+1.4,0);top.m=M.T(0,tip+2.3,0);
  const sd=Math.max(0,.27-tip);dent.hide=sd<=0;dent.m=M.mul(M.T(0,.279,0),M.S(Math.max(.05,sd/.6*.32/.3)))}}
const rot0=e=>{const m=/translateY\((-?[\d.]+)px/.exec(e?e.style.transform:'');return m?+m[1]:0};
/* ---------- Mount ---------- */
let f2=0;
const og=go;go=function(k){og(k);if(k!='eng'&&k!='hard')return;const q=S.get().q3d||(B.classList.contains('lite')?'off':'high');B.dataset.q3=q;if(q=='off')return;
 const sv=$$('#view .card svg')[0];if(!sv)return;const w=document.createElement('div');w.className='gl3';w.innerHTML='<canvas></canvas><div class="g3t"><b>3D view</b><button type="button" class="btn g" data-a="r">Reset view</button><button type="button" class="btn g" data-a="f">2D</button></div><p class="g3h">Drag to rotate · scroll or pinch to zoom</p>';
 sv.parentNode.insertBefore(w,sv);const sc=start($('canvas',w),k=='eng'?eng:hard);if(!sc){w.remove();return}sv.style.display='none';
 $('[data-a=r]',w).onclick=()=>sc.reset();$('[data-a=f]',w).onclick=e=>{const o=w.classList.toggle('flat');sv.style.display=o?'':'none';e.target.textContent=o?'3D':'2D'}};
/* Settings */
const sh=V.set.h,si=V.set.i;V.set.h=()=>sh()+'<div class="card" style="margin-top:16px"><h3>3D view</h3><label>3D quality (Engine bench, Grease hardness)</label><select id="q3"><option value="high">High (sharp)</option><option value="low">Low (faster)</option><option value="off">Off (2D only)</option></select><p class="note">The 3D view is drawn by your device GPU. Choose Low or Off on older phones. It is switched off automatically in Lite mode.</p></div>';
V.set.i=()=>{si();const e=$('#q3');e.value=S.get().q3d||(B.classList.contains('lite')?'off':'high');e.onchange=()=>up({q3d:e.value})};
})();
