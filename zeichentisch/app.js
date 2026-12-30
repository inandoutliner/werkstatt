{
const $=s=>document.querySelector(s),T=THREE,D=Math.PI/180;
// Eingebaute Schrift für Titel und Schriftfeld. Welche Datei dahintersteht, legt allein @font-face in index.html fest
const STANDARD={name:'Standard',familie:'Handschrift'};
let schriften=[],schrift=''; // selbst geladene Schriften [{name,familie}], schrift = Name der gewählten, leer = Standard
const familie=()=>`"${(schriften.find(f=>f.name===schrift)||STANDARD).familie}",Jost,sans-serif`;
const MODELLE=self.MODELLE||[],SS=3;
// Wechselt mit dem gewählten Modell, siehe lade()
let M,model,home,Z,VIEWS={},meshes=[];
const FORMATS={hoch:[384,512],lang:[384,640],quadrat:[384,384],quer:[576,384]};
const ARTEN={svg:'SVG',jpeg:'JPEG',png:'PNG für Phomemo'};
const FLAGS={schraffur:'Schraffur',maserung:'Maserung',fassade:'Umgebung',achsen:'Achsen',feld:'Schriftfeld'};
const neu=()=>{const v=VIEWS[M.start];return{az:v[0],el:v[1],size:v[2]*Z,basis:v[2]*Z,tx:0,ty:0,tz:0,ortho:0,line:1,stil:'architekt',format:M.format,schraffur:1,maserung:1,fassade:1,achsen:1,feld:1,title:model.titel}};
let st={},shots=[],art='jpeg',offen='stil',weg=[]; // offen: aufgeklappte Option, weg: gelöschte Motive

// --- Zeichen-Pipeline: Schattenkarte, Normalen+Teilenummer, Ton+Tinte, dann 1-Bit-Blatt ---
const gl=document.createElement('canvas');
let R;try{R=new T.WebGLRenderer({canvas:gl,preserveDrawingBuffer:true,antialias:false,alpha:true})}catch(e){$('#msg').textContent='Dieser Browser kann hier kein 3D (WebGL) anzeigen.'}
if(R){
R.outputColorSpace=T.LinearSRGBColorSpace;R.autoClear=true;
const scene=new T.Scene();scene.matrixWorldAutoUpdate=false; // Teile werden für die Bauanleitung über matrixWorld verschoben, siehe teileLegen()
const LDIR=new T.Vector3(.62,.62,.8).normalize(),lc=new T.OrthographicCamera(-15,15,15,-15,1,60);
const near={minFilter:T.NearestFilter,magFilter:T.NearestFilter},rtS=new T.WebGLRenderTarget(2048,2048,near),rtA=new T.WebGLRenderTarget(8,8,near),rtB=new T.WebGLRenderTarget(8,8,near);
const LM=new T.Matrix4();
const pack=`vec3 pk(float d){vec3 e=fract(d*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);return e;}`;
const matS=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:pack+`void main(){gl_FragColor=vec4(pk(gl_FragCoord.z),1.);}`});
const vs=`varying vec3 vN,vW,vO,vWN;varying vec2 vUv;void main(){vUv=uv;vO=position;vN=normalMatrix*normal;vWN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// Röntgen: Schichten hinter der sichtbaren Fläche einzeln abschälen, ihre Kanten sammeln sich gestrichelt in rtH
const TIEFER={value:null},PX={value:new T.Vector2()},NF={value:new T.Vector4()},rtP=[0,1].map(()=>new T.WebGLRenderTarget(8,8,{...near,depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType)})),rtH=new T.WebGLRenderTarget(8,8,{depthBuffer:false});
const TOPO={value:0},TIEF={value:new T.Vector2()},FEIN={value:1}; // FEIN: Unterpunkte je Druckpunkt, 1 = Druckauflösung mit SS 3
const mk=m=>{const u=m.userData;
  u.A=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{id:{value:u.id/255},tief:TIEF},vertexShader:vs,fragmentShader:`varying vec3 vN,vW;uniform float id;uniform vec2 tief;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float z=-(viewMatrix*vec4(vW,1.)).z;gl_FragColor=vec4(n.xy*.5+.5,clamp((z-tief.x)/tief.y+.5,0.,1.),id);}`,blending:T.NoBlending});
  // NF: nah, fern, parallel, Mindestabstand zur Schicht davor
  u.P=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{id:{value:u.id/255},tief:TIEF,vor:TIEFER,px:PX,nf:NF},vertexShader:vs,fragmentShader:`varying vec3 vN,vW;uniform float id;uniform vec2 tief,px;uniform vec4 nf;uniform sampler2D vor;float lin(float d){return nf.z>.5?nf.x+d*(nf.y-nf.x):nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
   void main(){if(lin(gl_FragCoord.z)<lin(texture2D(vor,gl_FragCoord.xy*px).r)+nf.w)discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float z=-(viewMatrix*vec4(vW,1.)).z;gl_FragColor=vec4(n.xy*.5+.5,clamp((z-tief.x)/tief.y+.5,0.,1.),id);}`,blending:T.NoBlending});
  u.B=new T.ShaderMaterial({side:T.DoubleSide,blending:T.NoBlending,uniforms:{sm:{value:rtS.texture},LM:{value:LM},L:{value:LDIR},wood:{value:u.wood},seed:{value:u.id*7.3},map:{value:u.map},useMap:{value:u.map?1:0},glass:{value:u.glass?1:0},can:{value:u.can?1:0},topo:TOPO,fein:FEIN,obj:{value:u.id<100?1:0},unit:{value:2.4/Z}},vertexShader:vs,
  fragmentShader:`varying vec3 vN,vW,vO,vWN;varying vec2 vUv;uniform sampler2D sm,map;uniform mat4 LM;uniform vec3 L;uniform float wood,seed,useMap,glass,can,topo,obj,unit,fein;
  float up(vec3 c){return dot(c,vec3(1.,1./255.,1./65025.));}
  float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.54);}
  float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){vec3 n=normalize(vWN);if(!gl_FrontFacing)n=-n;float d=dot(n,L);
    vec3 q=(LM*vec4(vW+n*.09,1.)).xyz*.5+.5;float s=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(up(texture2D(sm,q.xy+vec2(i,j)/2048.).rgb)+.0012,q.z);
    s/=9.;float t=max(d,0.)*(1.-s);if(s>.5||d<=0.)t=.12*(.5+.5*d);
    if(can>.5)t=t>.13?t+.12:t;
    float ink=0.;
    if(wood>.5){vec3 p=vO*vec3(1.,.22,1.)+seed;float f=(ns(p*.8)+.35*ns(p*1.9))*6.5+vO.x*.5+vO.z*.35;float a=abs(fract(f)-.5)/max(fwidth(f),1e-4);ink=1.-smoothstep(1.2*fein,1.7*fein,a);ink*=step(.36,ns(vO*vec3(1.1,.45,1.1)+seed+9.));if(fwidth(f)*fein>.11)ink=0.;}
    if(topo>.5&&obj>.5){float f=vW.y*unit,w=fwidth(f);ink=w*fein<.004?0.:1.-smoothstep(1.3*fein,1.8*fein,abs(fract(f)-.5)/w);if(w*fein>.3)ink=0.;}
    if(useMap>.5){ink=1.-texture2D(map,vUv).r;}
    gl_FragColor=vec4(clamp(t,0.,1.),ink,useMap,glass);}`});
};
const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,uniforms:{A:{value:rtA.texture},B:{value:rtB.texture},px:{value:new T.Vector2()},res:{value:new T.Vector2()},lw:{value:1},stil:{value:0},hatch:{value:1},grain:{value:1},k:{value:1},ss:{value:3},H:{value:rtH.texture},rx:{value:0},luft:{value:0}},
 vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D A,B,H;uniform vec2 px,res;uniform float lw,hatch,grain,stil,k,ss,rx,luft;
 float id(vec4 a){return floor(a.a*255.+.5);}
 float kind(float i){return i<.5?0.:(i<99.5?2.:1.);}
 vec3 nrm(vec4 c){vec2 n=c.xy*2.-1.;return vec3(n,sqrt(max(0.,1.-dot(n,n))));}
 float edge(vec2 p){vec4 c=texture2D(A,p*px);float ic=id(c),kc=kind(ic),e=0.;vec3 nc=nrm(c);
  float s=lw*k*ss/3.;for(int j=0;j<24;j++){if(j>11&&k<1.5)break;float a=float(j)*.5236;vec2 o=vec2(cos(a),sin(a));if(j>11)o=vec2(cos(a+.2618),sin(a+.2618))*.5;
   vec4 q=texture2D(A,(p+o*s*2.5)*px);if(kind(id(q))!=kc&&(kc>1.5||kind(id(q))>1.5))e=1.;
   vec4 r=texture2D(A,(p+o*s*1.35)*px);float ir=id(r);if(ir!=ic)e=1.;else if(ic>.5&&(dot(nc,nrm(r))<.72||ic<99.5&&abs(c.b-r.b)>.022))e=1.;}
  return e;}
 float strich(float s,float P){if(k<1.5)return mod(s,P)<1.?1.:0.;float d=abs(mod(s-(k-1.)*.5+P*k*.5,P*k)-P*k*.5);return 1.-smoothstep(k*.5-.7,k*.5+.7,d);}
 void main(){vec2 o=floor(gl_FragCoord.xy);float e=0.,g=0.,t=0.,voll=0.;
  for(int i=0;i<3;i++)for(int j=0;j<3;j++){if(float(i)>=ss||float(j)>=ss)continue;vec2 p=o*ss+vec2(i,j)+.5;e+=edge(p);voll+=min(id(texture2D(A,p*px)),1.);vec4 b=texture2D(B,p*px);g+=b.g*(b.b>.5?1.:grain);t+=b.r;}
  vec4 a=texture2D(A,(o*ss+ss*.5)*px),b=texture2D(B,(o*ss+ss*.5)*px);float nn=ss*ss;t/=nn;float i=id(a),ink=0.;
  if(k>1.5)ink=clamp(max(e,g)/nn,0.,1.);else if(e>4.4||g>4.)ink=1.;
  float y=res.y-1.-o.y;
  if(stil>2.5&&stil<3.5&&i>.5){ // Punktraster, 45 Grad gedreht
   vec2 r=vec2(o.x+y,o.x-y+2000.*k)/(7.07*k),c=fract(r)-.5;float dk=b.a>.5?.3:clamp((1.-t*1.3)*.72,0.,.62);
   float rr=sqrt(dk/3.1416)*1.02,ww=k<1.5?1e-4:.7/(7.07*k);if(hatch>.5&&dk>.05)ink=max(ink,1.-smoothstep(rr-ww,rr+ww,length(c)));}
  else if(stil>.5&&stil<1.5&&kind(i)!=1.&&(mod(o.x,32.*k)<k&&mod(y,4.*k)<k||mod(y,32.*k)<k&&mod(o.x,4.*k)<k))ink=1.;
  if(hatch>.5&&i>.5&&(stil<2.5||stil>3.5)&&!(stil>1.5&&stil<2.5&&kind(i)<1.5)){
   if(b.a>.5){ink=max(ink,strich(o.x+y,9.));}
   else if(kind(i)<1.5){if(t<.2)ink=max(ink,strich(o.x+y,5.));}
   else{if(t<.3)ink=max(ink,strich(o.x+y,6.));if(t<.075)ink=max(ink,strich(o.x-y+6000.*k,6.));}}
  if(rx>.5){float v=texture2D(H,(o+.5)/res).r;ink=max(ink,k<1.5?step(.45,v):v);}
  float a1=luft>.5?max(ink,k<1.5?step(.5,voll/nn):voll/nn):1.;gl_FragColor=vec4(vec3(1.-ink)*a1,a1);}`}));
const qs=new T.Scene();qs.add(quad);quad.frustumCulled=false;const qc=new T.Camera();
// Kanten einer verdeckten Schicht. Die Strichelung läuft längs der Kante: w sammelt deren Richtung im doppelten Winkel
const hquad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,uniforms:{A:{value:null},px:PX,k:{value:1},hs:{value:1},lw:{value:1}},
 vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D A;uniform vec2 px;uniform float k,hs,lw;
 float id(vec4 a){return floor(a.a*255.+.5);}
 void main(){vec2 p=floor(gl_FragCoord.xy)*hs+hs*.5;vec4 c=texture2D(A,p*px);float ic=id(c),e=0.;vec2 w=vec2(0.);
  for(int j=0;j<32;j++){float a=float(j)*.3927,q=j<16?1.:.45;vec4 r=texture2D(A,(p+vec2(cos(a),sin(a))*q*lw*k*hs*.62)*px);float ir=id(r);
   if(ir!=ic||ic>.5&&abs(c.b-r.b)>.05){e+=1.;w+=vec2(cos(2.*a),sin(2.*a));}}
  vec2 o=floor(gl_FragCoord.xy);float s=w.x>0.?o.y:o.x;gl_FragColor=vec4(vec3(smoothstep(1.,9.,e)*step(mod(s,7.*k),4.4*k)),1.);}`}));
const hsz=new T.Scene();hsz.add(hquad);hquad.frustumCulled=false;
const persp=new T.PerspectiveCamera(32,1,.5,200),orth=new T.OrthographicCamera(-1,1,1,-1,-60,200);

function camera(w,h,v){
  const a=v.az*D,e=v.el*D,dir=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));
  const c=v.ortho?orth:persp,tg=(v.ziel||home).clone().add(new T.Vector3(v.tx,v.ty,v.tz));
  // size = kleinere Blattseite in Modelleinheiten
  const hh=v.hh||v.size/2*M.blatt(w,h),dist=v.ortho?40*Z:hh/Math.tan(16*D);
  if(v.ortho){c.top=hh;c.bottom=-hh;c.right=hh*w/h;c.left=-c.right}else c.aspect=w/h;
  c.up.set(0,1,0);c.position.copy(dir).multiplyScalar(dist).add(tg);c.lookAt(tg);if(v.shift)c.setViewOffset(w,h,0,v.shift,w,h);else c.clearViewOffset();c.updateProjectionMatrix();c.updateMatrixWorld();return c}

// Schalter, die im jeweiligen Stil nichts bewirken
const OHNE={roentgen:['schraffur','maserung','fassade','achsen'],bau:['schraffur','maserung','fassade','achsen'],stereo:['achsen']},HINWEIS={stereo:'Schiele leicht, bis aus den zwei Punkten drei werden. Das mittlere Bild wirkt dann räumlich.'};
const STILE={architekt:'Architekt',blaupause:'Blaupause',hoehen:'Höhenlinien',punkte:'Punktraster',riss:'Dreitafelriss',roentgen:'Röntgen',bau:'Bauanleitung',stereo:'Stereokarte'},FELD=60;
let shadowKey='';
// Zeichnet eine Ansicht in gl und gibt die Kamera zurück
function render(w,h,v,K){
  const W=w*K,H=h*K,ss=K>1?2:SS;
  const c=camera(w,h,v);
  if(gl.width!==W||gl.height!==H)R.setSize(W,H,false);
  if(rtA.width!==W*ss||rtA.height!==H*ss){rtA.setSize(W*ss,H*ss);rtB.setSize(W*ss,H*ss)}
  const nackt=st.stil==='roentgen'||st.stil==='bau',an=+(st.stil==='bau');if(an!==versetzt)teileLegen(an);
  // Röntgen bei Bauten aus vielen Brettern: Kanten nur zwischen ganzen Bauteilen, sonst wird das Innere unlesbar
  const grob=+!!(M.roentgenGrob&&st.stil==='roentgen');if(grob!==vergroebert){vergroebert=grob;for(const m of meshes)m.userData.A.uniforms.id.value=m.userData.P.uniforms.id.value=(grob&&m.userData.stueck||m.userData.id)/255}
  model.umgebung.visible=!nackt&&!!st.fassade&&model.umgebungSichtbar(c);
  const key=''+model.umgebung.visible;
  if(!nackt&&key!==shadowKey){scene.overrideMaterial=matS;R.setClearColor(0xffffff,1);R.setRenderTarget(rtS);R.render(scene,lc);scene.overrideMaterial=null;shadowKey=key}
  R.setClearColor(0,0);TOPO.value=st.stil==='hoehen'?1:0;FEIN.value=K*ss/3;TIEF.value.set(c.position.distanceTo(home),model.groesse*2.2);if(v.ziel)TIEF.value.set(c.position.distanceTo(v.ziel),v.hh*4);
  for(const [k,rt] of [['A',rtA],['B',rtB]]){meshes.forEach(m=>m.material=m.userData[k]);R.setRenderTarget(rt);R.render(scene,c)}
  const u=quad.material.uniforms;u.px.value.set(1/(W*ss),1/(H*ss));u.res.value.set(W,H);u.k.value=K;u.ss.value=ss;u.lw.value=[.75,1.15,1.7][st.line]*(an?M.roentgenGrob?.7:1.05:1);u.hatch.value=nackt?0:st.schraffur;u.grain.value=nackt?0:TOPO.value||st.maserung;
  u.stil.value=Math.max(0,['architekt','blaupause','hoehen','punkte','riss'].indexOf(st.stil));u.rx.value=+(st.stil==='roentgen');u.luft.value=an;
  if(u.rx.value){schaelen(c,W,H,K);R.setRenderTarget(null)}
  R.setRenderTarget(null);R.render(qs,qc);return c}
const SCHICHTEN=3;
function schaelen(c,W,H,K){
  const hs=K>1?1:3,q=hquad.material.uniforms;if(rtH.width!==W||rtH.height!==H)rtH.setSize(W,H);for(const t of rtP)if(t.width!==W*hs||t.height!==H*hs)t.setSize(W*hs,H*hs);
  PX.value.set(1/(W*hs),1/(H*hs));NF.value.set(c.near,c.far,+!!c.isOrthographicCamera,model.groesse*.002);q.k.value=K;q.hs.value=hs;q.lw.value=[.7,.95,1.4][st.line];
  R.setRenderTarget(rtH);R.clear();meshes.forEach(m=>m.material=m.userData.A);R.setRenderTarget(rtP[0]);R.render(scene,c);meshes.forEach(m=>m.material=m.userData.P);
  for(let i=1;i<=SCHICHTEN;i++){const z=rtP[i%2];TIEFER.value=rtP[(i+1)%2].depthTexture;R.setRenderTarget(z);R.render(scene,c);
    q.A.value=z.texture;R.autoClear=false;R.setRenderTarget(rtH);R.render(hsz,qc);R.autoClear=true}
  TIEFER.value=null}

// --- Bauanleitung: M.anleitung = [[Name, Anzahl, [[Nummern, dx, dy, dz, {wo, p, von, still}], ..]], ..] ---
// Nummern sind die userData.id der Teile ('1-4 7'), wo(Mitte) wählt bei gleichen Nummern nach Lage, p sind Punkte für die Hilfslinien (von p+von nach p+Versatz), still = ohne Nummernkreis
let vergroebert=0,versetzt=0,ganz=[],stuecke=[],mass=1;
const nummern=s=>new Set((''+s).split(' ').flatMap(t=>{const [a,b]=t.split('-').map(Number);return Array.from({length:(b??a)-a+1},(_,i)=>a+i)}));
function teileBilden(){
  vergroebert=versetzt=0;stuecke=[];for(const m of meshes)m.userData.W0=m.matrixWorld.clone();
  ganz=[];for(const m of meshes)if(m.userData.id<100){const a=m.geometry.attributes.position,s=Math.max(1,Math.floor(a.count/60));for(let j=0;j<a.count;j+=s)ganz.push(new T.Vector3().fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld))}
  if(!M.anleitung)return;
  const frei=new Set(meshes.filter(m=>m.userData.id<100)),b=new T.Box3();
  M.anleitung.forEach(([name,n,L],i)=>L.forEach(([ids,x=0,y=0,z=0,o={}])=>{const N=nummern(ids),d=new T.Vector3(x,y,z),box=new T.Box3(),pts=[];let k=0;
    for(const m of [...frei]){if(!N.has(m.userData.id))continue;b.setFromObject(m,true);if(o.wo&&!o.wo(b.getCenter(new T.Vector3())))continue;
      frei.delete(m);k++;box.union(b);m.userData.d=d;m.userData.stueck=stuecke.length+1;const a=m.geometry.attributes.position,s=Math.max(1,Math.floor(a.count/60));for(let j=0;j<a.count;j+=s)pts.push(new T.Vector3().fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld).add(d))}
    if(!k)console.error('Bauanleitung',M.id,name,'ohne Teil',ids);
    stuecke.push({nr:i+1,d,pts,still:o.still,von:new T.Vector3(...(o.von||[0,0,0])),p:(o.p||[box.getCenter(new T.Vector3()).toArray()]).map(q=>new T.Vector3(...q))})}));
  if(frei.size)console.error('Bauanleitung',M.id,'nicht zugeordnet',[...new Set([...frei].map(m=>m.userData.id))].join(' '))}
function teileLegen(an){versetzt=an;for(const m of meshes){m.matrixWorld.copy(m.userData.W0);const d=m.userData.d;if(an&&d){const e=m.matrixWorld.elements;e[12]+=d.x;e[13]+=d.y;e[14]+=d.z}}}
// Ansicht so wählen, dass die Punkte aus dieser Richtung das Blatt von o bis u (Höhe) mit seitlichem Rand r füllen. Zoom und Verschieben kommen obendrauf
function einpassen(alle,w,h,r,o,u,dreh=0){
  const mitte=(o+u)/2,v={...st,az:st.az+dreh,tx:0,ty:0,tz:0,shift:h/2-mitte,hh:model.groesse,ziel:home.clone()},q=new T.Vector3();
  for(let i=0;i<5;i++){const c=camera(w,h,v);let a=1e9,b=1e9,A=-1e9,B=-1e9;for(const p of alle){q.copy(p).project(c);const X=(q.x+1)/2*w,Y=(1-q.y)/2*h;a=Math.min(a,X);A=Math.max(A,X);b=Math.min(b,Y);B=Math.max(B,Y)}
    const k=2*v.hh/h;v.ziel.addScaledVector(q.setFromMatrixColumn(c.matrixWorld,0),((a+A)/2-w/2)*k).addScaledVector(q.setFromMatrixColumn(c.matrixWorld,1),-((b+B)/2-mitte)*k);v.hh*=Math.max((A-a)/(w-2*r),(B-b)/(u-o))}
  v.hh*=st.size/(st.basis||st.size);v.ziel.add(q.set(st.tx,st.ty,st.tz));mass=2*v.hh*Math.min(w,h)/h;return v}
const rtK=new T.WebGLRenderTarget(8,8,near);
function bauanleitung(x,w,h,K){
  const F='Technik,Jost,sans-serif',L=M.anleitung,sp=w>500?3:2,zeilen=Math.ceil(L.length/sp),zh=zeilen>4?21:24,unten=zeilen*zh+16,oben=st.feld?40:0,rand=L.length>7?30:34,r=L.length>7?13:15;
  // Blatt füllen: die auseinandergezogenen Teile aus dieser Richtung einpassen, Zoom und Verschieben kommen obendrauf
  const v=einpassen(stuecke.flatMap(s=>s.pts),w,h,rand,oben+rand-4,h-unten-rand+4),q=new T.Vector3(),auf=(p,c)=>{q.copy(p).project(c);return[(q.x+1)/2*w,(1-q.y)/2*h]};
  const c=render(w,h,v,K);x.lineCap='butt';x.strokeStyle=x.fillStyle='#000';x.lineWidth=1.6;x.setLineDash([6.5,4.5]);
  for(const s of stuecke)if(s.d.lengthSq())for(const p of s.p){x.beginPath();x.moveTo(...auf(p.clone().add(s.von),c));x.lineTo(...auf(p.clone().add(s.d),c));x.stroke()}
  x.setLineDash([]);x.drawImage(gl,0,0,w,h);
  kreise(x,w,h,c,oben,h-unten,r,F);
  x.fillStyle='#fff';x.fillRect(0,h-unten,w,unten);if(oben)x.fillRect(0,0,w,oben-6);x.fillStyle='#000';x.fillRect(16,h-unten,w-32,1.5);
  const text=(t,X,Y,s,W)=>{do x.font=`500 ${s}px ${F}`;while(x.measureText(t).width>W&&--s>10);x.fillText(t,X,Y)};x.textBaseline='middle';
  const lu=20,br=(w-32-(sp-1)*lu)/sp;L.forEach(([name,n],i)=>{const X=16+i%sp*(br+lu),Y=h-unten+10+zh/2+(i/sp|0)*zh;x.textAlign='left';text(i+1,X,Y,17,30);text(name,X+23,Y,17,br-52);x.textAlign='right';text(n+'×',X+br,Y,17,40)});
  x.textAlign='left';if(oben)text(st.title,16,22,27,w-32)}
// Nummernkreise: für jedes sichtbare Stück ein freier Platz in der Nähe, ohne andere Teile oder Linien zu kreuzen
function kreise(x,w,h,c,oben,unten,r,F){
  const Q=3,W=Math.ceil(w/Q),H=Math.ceil(h/Q),g=new Uint8Array(W*H*4);if(rtK.width!==W||rtK.height!==H)rtK.setSize(W,H);
  for(const m of meshes){m.material=m.userData.A;m.material.uniforms.id.value=(m.userData.stueck||0)/255}
  R.setRenderTarget(rtK);R.render(scene,c);R.readRenderTargetPixels(rtK,0,0,W,H,g);R.setRenderTarget(null);for(const m of meshes)m.userData.A.uniforms.id.value=m.userData.id/255;
  const id=(X,Y)=>X<0||Y<0||X>=W||Y>=H?0:g[((H-1-Y)*W+X)*4+3],S=new Int32Array((W+1)*(H+1)),orte=stuecke.map(()=>[]);
  for(let Y=0;Y<H;Y++)for(let X=0,s=0;X<W;X++){const i=id(X,Y);if(i)s++;S[(Y+1)*(W+1)+X+1]=S[Y*(W+1)+X+1]+s;if(i&&Y*Q>oben&&Y*Q<unten)orte[i-1].push([X,Y])}
  // Winzige Teile treffen im groben Raster keine Zelle: dann zählt ihr erster Punkt, wenn dort nichts anderes liegt
  const q=new T.Vector3();stuecke.forEach((s,i)=>{if(orte[i].length>1||s.still)return;for(const p of s.pts){q.copy(p).project(c);const X=Math.floor((q.x+1)/2*w/Q),Y=Math.floor((1-q.y)/2*h/Q),n=id(X,Y);if((!n||n===i+1)&&X>0&&X<W&&Y*Q>oben&&Y*Q<unten){orte[i]=[[X,Y]];break}}});
  const voll=(X,Y,n)=>{const a=Math.max(0,X-n),b=Math.max(0,Y-n),A=Math.min(W,X+n+1),B=Math.min(H,Y+n+1);return S[B*(W+1)+A]-S[b*(W+1)+A]-S[B*(W+1)+a]+S[b*(W+1)+a]};
  const n=Math.ceil((r+2)/Q),fertig=[],schnitt=(a,b,c,d)=>{const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b)};
  const nah=(p,a,b)=>{const X=b[0]-a[0],Y=b[1]-a[1],t=Math.min(1,Math.max(0,((p[0]-a[0])*X+(p[1]-a[1])*Y)/(X*X+Y*Y||1)));return Math.hypot(p[0]-a[0]-t*X,p[1]-a[1]-t*Y)};
  for(const [s,P] of stuecke.map((s,i)=>[s,orte[i],i+1]).filter(([s,P])=>!s.still&&P.length).sort((a,b)=>a[1].length-b[1].length)){
    const me=stuecke.indexOf(s)+1,A=P.filter((_,i)=>i%Math.ceil(P.length/50)===0);let best=1e9,wo=null;
    for(let Y=Math.ceil(oben/Q)+n;Y<unten/Q-n;Y+=2)for(let X=n+1;X<W-n-1;X+=2){
      let d=1e9,a;for(const p of A){const e=(p[0]-X)**2+(p[1]-Y)**2;if(e<d){d=e;a=p}}d=Math.sqrt(d);let k=Math.abs(d-n-4)+voll(X,Y,n)*2;if(k>=best)continue;
      const m=[X,Y];for(const f of fertig){const e=Math.hypot(f.m[0]-X,f.m[1]-Y);if(e<2*n+1)k+=200;if(schnitt(m,a,f.m,f.a))k+=60;if(nah(f.m,m,a)<n+1||nah(m,f.m,f.a)<n+1)k+=60}
      for(let t=n;t<d&&k<best;t++){const i=id(Math.round(X+(a[0]-X)*t/d),Math.round(Y+(a[1]-Y)*t/d));if(i&&i!==me)k+=5}
      if(k<best){best=k;wo={m,a,nr:s.nr}}}
    if(wo)fertig.push(wo)}
  x.lineWidth=1.5;for(const {m,a} of fertig){x.beginPath();x.moveTo((m[0]+.5)*Q,(m[1]+.5)*Q);x.lineTo((a[0]+.5)*Q,(a[1]+.5)*Q);x.strokeStyle='#fff';x.lineWidth=4;x.stroke();x.strokeStyle='#000';x.lineWidth=1.5;x.stroke()}
  x.textAlign='center';x.textBaseline='alphabetic';x.lineWidth=2;for(const {m,nr} of fertig){const X=(m[0]+.5)*Q,Y=(m[1]+.5)*Q;x.beginPath();x.arc(X,Y,r,0,7);x.fillStyle='#fff';x.fill();x.stroke();x.fillStyle='#000';x.font=`500 ${r*1.45}px ${F}`;x.fillText(nr,X,Y+r*.51)}
  x.textAlign='left'}
// --- Stereokarte: zwei Bilder im Augenabstand. Zum Schielen, darum liegt das Bild fürs rechte Auge links ---
function stereokarte(x,w,h,K){
  const u=st.feld?40:20,qw=w/2-9,qh=h-u-8;
  // beide Augen schauen auf denselben Punkt aus demselben Abstand
  const m=einpassen(ganz,qw,qh,18,24,qh-24);[3.2,-3.2].forEach((d,i)=>{const X=6+i*(w/2-3);render(qw,qh,{...m,az:st.az+d},K);x.save();x.beginPath();x.roundRect(X,8,qw,qh,16);x.clip();x.drawImage(gl,X,8,qw,qh);x.restore();
    x.lineWidth=2;x.strokeStyle='#000';x.beginPath();x.roundRect(X,8,qw,qh,16);x.stroke();x.beginPath();x.arc(X+qw/2,h-u/2+3,4,0,7);x.fillStyle='#000';x.fill()});
  if(st.feld){let s=30;const W=w/2-30;do x.font=`${s}px ${familie()}`;while(x.measureText(st.title).width>W&&--s>11);x.textAlign='center';x.textBaseline='alphabetic';x.fillText(st.title,w/2,h-11);x.textAlign='left'}}
// K = Vergrößerung: 1 = Druckpunkte, rein schwarz-weiß. Darüber glatte Kanten für JPEG und SVG
function drawSheet(cv,K=1){
  const [w,h]=FORMATS[st.format],x=cv.getContext('2d',{willReadFrequently:cv!==view}),H=st.feld?h-FELD:h;
  if(cv.width!==w*K||cv.height!==h*K){cv.width=w*K;cv.height=h*K}
  x.setTransform(K,0,0,K,0,0);x.imageSmoothingEnabled=false;
  x.fillStyle='#fff';x.fillRect(0,0,w,h);
  if(st.stil==='bau')bauanleitung(x,w,h,K);else if(st.stil==='stereo')stereokarte(x,w,h,K);
  else if(st.stil==='riss'){
    const qw=w/2,qh=Math.floor(H/2),p={tx:0,ty:0,tz:0,ortho:1,size:model.groesse*(w>h?.95:1.05),shift:-8};
    [['Vorne',{az:0,el:0}],['Seite',{az:90,el:0}],['Oben',{az:0,el:89}],['Ansicht',{...st}]].forEach(([n,v],i)=>{
      const X=i%2*qw,Y=(i>>1)*qh,c=render(qw,qh,i<3?{...p,...v}:{...v,shift:-8},K);
      x.save();x.translate(X,Y);x.beginPath();x.rect(0,0,qw,qh);x.clip();x.drawImage(gl,0,0,qw,qh);axes(x,qw,qh,c);
      x.font='22px '+familie();x.textBaseline='alphabetic';const tw=x.measureText(n).width;x.fillStyle='#fff';x.fillRect(0,0,tw+12,25);x.fillStyle='#000';x.fillText(n,6,19);x.restore()});
    x.fillStyle='#000';x.fillRect(qw,0,1,qh*2);x.fillRect(0,qh,w,1);
  }else{const c=render(w,h,{...st,shift:st.feld?FELD/2:0},K);x.drawImage(gl,0,0,w,h);x.save();x.beginPath();x.rect(0,0,w,H);x.clip();if(st.stil!=='roentgen')axes(x,w,h,c);x.restore()}
  if(st.feld&&st.stil!=='bau'&&st.stil!=='stereo')feld(x,w,h);
  const neg=st.stil==='blaupause';
  if(K>1){if(neg){x.globalCompositeOperation='difference';x.fillStyle='#fff';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}return}
  const im=x.getImageData(0,0,w*K,h*K),d=im.data;for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=(d[i]<140)!==neg?0:255;x.putImageData(im,0,0)}

function viewName(){const n=Object.keys(VIEWS).find(k=>Math.abs(VIEWS[k][0]-st.az)<1&&Math.abs(VIEWS[k][1]-st.el)<1);return n||'Freie Ansicht'}
viewName.gleich=b=>Math.abs(b[0]-st.az)<1&&Math.abs(b[1]-st.el)<1;
function angle(){const a=Math.round(st.az),e=Math.round(st.el);return(a?Math.abs(a)+'° '+(a>0?'rechts':'links'):'0°')+', '+(e?Math.abs(e)+'° '+(e>0?'oben':'unten'):'0°')}
function axes(x,w,h,c){
  if(!st.achsen)return;
  for(const ax of model.axes){const [p,q]=ax.map(v=>{const n=v.clone().project(c);return[(n.x+1)/2*w,(1-n.y)/2*h]});if(Math.hypot(q[0]-p[0],q[1]-p[1])<12)continue;
    for(const [col,lw] of [['#fff',4],['#000',1.4]]){x.strokeStyle=col;x.lineWidth=lw;x.setLineDash([16,5,3,5]);x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke()}
    x.setLineDash([]);for(const m of [p,q]){x.beginPath();x.arc(m[0],m[1],w<300?3:4.5,0,7);x.fillStyle='#fff';x.fill();x.stroke()}}}
function feld(x,w,h){
  const F=FELD,fit=(t,s,W)=>{do{x.font=`${s}px ${familie()}`}while(x.measureText(t).width>W&&--s>11)};
  x.fillStyle='#fff';x.fillRect(0,h-F,w,F);x.fillStyle='#000';
  x.fillRect(0,h-F,w,2);x.fillRect(0,h-2,w,2);x.fillRect(0,h-F,2,F);x.fillRect(w-2,h-F,2,F);
  const m=Math.round(w*.52);x.fillRect(m,h-F,1,F);x.fillRect(m,h-F/2,w-m,1);x.textBaseline='alphabetic';
  fit(st.title,42,m-20);x.fillText(st.title,11,h-20);
  const n=st.stil==='riss'?'Drei Ansichten':viewName();fit(n,24,w-m-16);x.fillText(n,m+9,h-F/2-8);fit(angle(),24,w-m-16);x.fillText(angle(),m+9,h-9)}
const view=$('#view');let q=0;
// Ansicht in Bildschirmauflösung. Ruckelt das Drehen, wird es währenddessen gröber und danach wieder scharf
let vorher=0,takt=16,ruhe=0;
const fein=()=>Math.min(3,Math.max(2,Math.ceil(view.clientWidth*(devicePixelRatio||1)/FORMATS[st.format][0]-.05)));
const draw=()=>{if(!q)q=requestAnimationFrame(z=>{q=0;if(!M)return;const d=z-vorher;vorher=z;if(d<400)takt+=(d-takt)*.2;
  const K=fein(),grob=takt>55&&d<400&&K>2;$('#sheet').style.setProperty('--r',FORMATS[st.format][0]/FORMATS[st.format][1]);drawSheet(view,grob?2:K);clearTimeout(ruhe);if(grob)ruhe=setTimeout(()=>{vorher=0;draw()},180);sync()})};
addEventListener('resize',()=>draw());

// --- Bedienung ---
const press=(b,on)=>b.setAttribute('aria-pressed',!!on);
const mkb=(p,t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;p.append(b);return b};
let vb=[];
const fb=Object.entries(FLAGS).map(([k,n])=>[mkb($('#flags'),n,()=>{st[k]=st[k]?0:1;draw()}),k]);
const ob=[];for(const [k,o] of Object.entries({stil:Object.entries(STILE),ortho:[[0,'Perspektive'],[1,'Parallel']],line:[[0,'Fein'],[1,'Normal'],[2,'Kräftig']],format:[['hoch','Hoch'],['lang','Lang'],['quadrat','Quadrat'],['quer','Quer']]}))
  for(const [v,n] of o)ob.push([mkb($(`[data-opt=${k}]`),n,()=>{if(k==='stil')stilWechsel(v);else st[k]=v;draw()}),k,v]);
// Stereokarte braucht Platz nebeneinander, die Bauanleitung ein hohes Blatt. Beim Verlassen zurück zum alten Format
const BLATT={stereo:'quer',bau:'hoch'};
const stilWechsel=v=>{const alt=st.stil;if(v!==alt){if(BLATT[alt]&&st.vorher&&st.format===BLATT[alt])st.format=st.vorher;st.vorher='';if(BLATT[v]&&st.format!==BLATT[v]){st.vorher=st.format;st.format=BLATT[v]}}
  // Manche Bauanleitung liest sich aus einer anderen Richtung besser: M.bauBlick = [links/rechts, oben/unten]
  if(v==='bau'&&st.stil!==v&&M.bauBlick){st.blick=[st.az,st.el];[st.az,st.el]=M.bauBlick}else if(st.stil==='bau'&&v!=='bau'){if(st.blick&&M.bauBlick&&viewName.gleich(M.bauBlick))[st.az,st.el]=st.blick;st.blick=null}st.stil=v};
const merke=()=>{try{localStorage.setItem('tisch-'+M.id,JSON.stringify(st));localStorage.setItem('tisch',JSON.stringify({modell:M.id,art,offen,weg,schrift}))}catch(e){}};
const ab=Object.entries(ARTEN).map(([k,n])=>[mkb($('#art'),n,()=>{art=k;sync()}),k]);
function sync(){const ohne=OHNE[st.stil]||[];fb.forEach(([b,k])=>b.hidden=ohne.includes(k));$('#hinweis').textContent=HINWEIS[st.stil]||'';
  vb.forEach(([b,n])=>press(b,viewName()===n));fb.forEach(([b,k])=>press(b,st[k]));ob.forEach(([b,k,v])=>press(b,st[k]===v));
  ab.forEach(([b,k])=>press(b,art===k));merke()}
const zoom=f=>{st.size=Math.min(45*Z,Math.max(3*Z,st.size*f));draw()};
$('#zin').onclick=()=>zoom(.87);$('#zout').onclick=()=>zoom(1.15);
const ti=$('#title');ti.oninput=()=>{st.title=ti.value;draw()};
const turn=(dx,dy)=>{st.az=((st.az-dx+540)%360)-180;st.el=Math.max(-89,Math.min(89,st.el+dy));draw()};
const pan=(dx,dy)=>{const c=st.ortho?orth:persp,k=(st.stil==='bau'?mass/Math.min(view.clientWidth,view.clientHeight):st.stil==='stereo'?mass*2/view.clientWidth:st.size/Math.min(view.clientWidth,view.clientHeight)),r=new T.Vector3().setFromMatrixColumn(c.matrixWorld,0),u=new T.Vector3().setFromMatrixColumn(c.matrixWorld,1);
  const m=r.multiplyScalar(-dx*k).add(u.multiplyScalar(dy*k));st.tx+=m.x;st.ty+=m.y;st.tz+=m.z;draw()};
const pts=new Map(),two=()=>{const[a,b]=[...pts.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};
view.addEventListener('pointerdown',e=>{view.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY})});
view.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const n={x:e.clientX,y:e.clientY};
  if(pts.size===1){pts.set(e.pointerId,n);e.shiftKey?pan(n.x-p.x,n.y-p.y):turn((n.x-p.x)*.45,(n.y-p.y)*.45)}
  else if(pts.size===2){const a=two();pts.set(e.pointerId,n);const b=two();pan(b.x-a.x,b.y-a.y);if(a.d>0&&b.d>0)zoom(a.d/b.d)}});
for(const t of ['pointerup','pointercancel'])view.addEventListener(t,e=>pts.delete(e.pointerId));
view.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false});
view.addEventListener('keydown',e=>{const k={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(k){e.preventDefault();turn(...k)}else if(e.key==='+')zoom(.9);else if(e.key==='-')zoom(1.1)});

// --- SVG: Umrisse der Tinte als Pfade nachziehen ---
function nachziehen(cv,neg,K){
  const w=cv.width,h=cv.height,W=w+2,H=h+2,d=cv.getContext('2d').getImageData(0,0,w,h).data;
  let g=new Uint8Array(W*H),t=new Uint16Array(W*H);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=d[(y*w+x)*4];g[(y+1)*W+x+1]=neg?v:255-v}
  // 3x3-Mittel glättet die Treppen, der Rand bleibt leer
  for(let y=1;y<=h;y++)for(let x=1;x<=w;x++){const i=y*W+x;t[i]=g[i-1]+g[i]+g[i+1]}
  const f=new Uint16Array(W*H);for(let y=1;y<=h;y++)for(let x=1;x<=w;x++){const i=y*W+x;f[i]=t[i-W]+t[i]+t[i+W]}
  // Marching Squares: Tinte liegt in Laufrichtung rechts, darum hat jede Zellkante genau einen Nachfolger
  const ISO=1147,nx=new Int32Array(W*H*2).fill(-1),
    S=[[],[0,3],[1,0],[1,3],[2,1],[0,3,2,1],[2,0],[2,3],[3,2],[0,2],[1,0,3,2],[1,2],[3,1],[0,1],[3,0],[]];
  for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){const i=y*W+x,c=(f[i]>ISO)|(f[i+1]>ISO)<<1|(f[i+W+1]>ISO)<<2|(f[i+W]>ISO)<<3;
    if(!c||c===15)continue;const E=[2*i,2*(i+1)+1,2*(i+W),2*i+1],s=S[c];for(let k=0;k<s.length;k+=2)nx[E[s[k]]]=E[s[k+1]]}
  const punkt=e=>{const i=e>>1,x=i%W,y=(i/W)|0,j=e&1?i+W:i+1,u=(ISO-f[i])/(f[j]-f[i]);return e&1?[x-.5,y+u-.5]:[x+u-.5,y-.5]};
  const TOL=.3,M10=10/K;let out='',n=0;
  const duenn=p=>{ // Douglas-Peucker für einen geschlossenen Zug
    const L=p.length;let far=0,best=-1;for(let i=1;i<L;i++){const q=(p[i][0]-p[0][0])**2+(p[i][1]-p[0][1])**2;if(q>best){best=q;far=i}}
    const keep=new Uint8Array(L+1);keep[0]=keep[far]=keep[L]=1;const P=i=>p[i%L],st=[[0,far],[far,L]];
    while(st.length){const [a,b]=st.pop();if(b-a<2)continue;const A=P(a),B=P(b),X=B[0]-A[0],Y=B[1]-A[1],l=Math.hypot(X,Y)||1;let m=0,k=0;
      for(let i=a+1;i<b;i++){const q=p[i],e=Math.abs(X*(q[1]-A[1])-Y*(q[0]-A[0]))/l;if(e>m){m=e;k=i}}
      if(m>TOL){keep[k]=1;st.push([a,k],[k,b])}}
    return p.filter((_,i)=>keep[i])};
  for(let s=0;s<nx.length;s++){if(nx[s]<0)continue;
    let p=[],e=s,A=0;while(nx[e]>=0){p.push(punkt(e));const z=nx[e];nx[e]=-1;e=z}
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]}
    if(Math.abs(A)<4)continue; // Staub
    p=duenn(p);if(p.length<3)continue;
    let X=0,Y=0;p.forEach(([x,y],i)=>{const a=Math.round(x*M10),b=Math.round(y*M10);out+=(i?'l':'M')+(i?a-X:a)+' '+(i?b-Y:b);X=a;Y=b});out+='z';n++}
  return out}
function alsSvg(cv,K){
  const w=cv.width/K,h=cv.height/K,neg=st.stil==='blaupause',esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  // 8 Druckpunkte je mm: 384 Punkte sind 48 mm
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w/8}mm" height="${h/8}mm" viewBox="0 0 ${w*10} ${h*10}"><title>${esc(st.title||M.name)}, ${esc(viewName())}</title><rect width="100%" height="100%" fill="${neg?'#000':'#fff'}"/><path fill="${neg?'#fff':'#000'}" fill-rule="evenodd" d="${nachziehen(cv,neg,K)}"/></svg>`}

// --- Screenshots ---
let dl=null;
const say=t=>{$('#msg').textContent=t},MIME={svg:'image/svg+xml',jpeg:'image/jpeg',png:'image/png'};
const daten=s=>{if(s.svg)return new Blob([s.svg],{type:MIME.svg});const bin=atob(s.url.split(',')[1]),a=new Uint8Array(bin.length);for(let k=0;k<a.length;k++)a[k]=bin.charCodeAt(k);return new Blob([a],{type:MIME[s.art]})};
function shotEl(s){
  const f=document.createElement('figure'),i=new Image(),c=document.createElement('figcaption');i.src=s.svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.svg):s.url;i.alt='Screenshot '+s.name;c.textContent=s.name;f.append(i,c);
  const row=document.createElement('div');row.className='row';
  const sv=mkb(row,'Sichern',async()=>{try{await dl.save({filename:s.file,data:daten(s)});say('Gesichert.')}catch(e){say(s.svg?'Nicht gesichert. Mit „Code kopieren“ kannst du die SVG in eine Textdatei einfügen.':'Nicht gesichert. Halte das Bild gedrückt und wähle „In Fotos sichern“.')}});
  sv.className='sv';sv.hidden=!dl;
  if(s.svg)mkb(row,'Code kopieren',async()=>{try{await navigator.clipboard.writeText(s.svg);say('SVG-Code kopiert.')}catch(e){say('Kopieren hat nicht geklappt.')}});
  const x=mkb(f,'×',()=>{shots=shots.filter(z=>z!==s);f.remove();hint()});x.className='x';x.setAttribute('aria-label','Screenshot löschen');f.append(row);$('#shots').prepend(f)}
function hint(){$('#hint').textContent=shots.length?'JPEG und PNG: Bild gedrückt halten und in Fotos sichern. SVG: „Sichern“ antippen. Für den Phomemo nimm PNG, das passt Punkt für Punkt.':'Noch keiner da. Such dir oben eine Perspektive aus und nimm sie auf.'}
function aufnehmen(){
  const s={art,name:`${M.name}, ${STILE[st.stil]}, ${viewName()} (${angle()}), ${art.toUpperCase()}`,file:`${model.datei}-${Math.round(st.az)}-${Math.round(st.el)}.${art==='jpeg'?'jpg':art}`};
  if(art==='png'){
    const b=document.createElement('canvas');let c=b;drawSheet(b);
    if(st.format==='quer'){c=document.createElement('canvas');c.width=b.height;c.height=b.width;const x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(b,0,0)}
    s.url=c.toDataURL('image/png');
  }else{
    const K=3,c=document.createElement('canvas');drawSheet(c,K);
    if(art==='svg')s.svg=alsSvg(c,K);else s.url=c.toDataURL('image/jpeg',.92);
  }
  draw();shots.push(s);shotEl(s);hint();say('')}
$('#shoot').onclick=()=>{const b=$('#shoot');if(b.disabled||!M)return;b.disabled=true;b.textContent='Zeichne …';
  // erst die Beschriftung zeigen, dann rechnen
  setTimeout(()=>{let t;try{aufnehmen();t='Aufgenommen, liegt unten ('+shots.length+')'}catch(e){console.error(e);t='Hat nicht geklappt'}
    b.disabled=false;b.textContent=t;clearTimeout(b.t);b.t=setTimeout(()=>b.textContent='Screenshot aufnehmen',1600)},40)};

// --- Modellwahl ---
// Gelöschte Motive bleiben als Datei liegen und lassen sich am Ende der Leiste zurückholen
const da=()=>MODELLE.filter(m=>!weg.includes(m.id)),wahl=m=>{lade(m);try{history.replaceState(null,'','#'+m.id)}catch(_){}};
let zeigeWeg=false;
function leiste(){
  const n=$('#modelle'),pos=n.scrollLeft,sicht=da();n.textContent='';
  const karte=(m,f)=>{const d=document.createElement('div'),a=document.createElement('a'),i=new Image();a.href='#'+m.id;i.src=`bilder/${m.id}.png`;i.alt='';a.append(i,m.name);a.onclick=e=>{e.preventDefault();f()};d.append(a);n.append(d);return[d,a]};
  for(const m of sicht){const [d,a]=karte(m,()=>{if(m!==M)wahl(m)});a.setAttribute('aria-current',m===M);
    if(sicht.length>1){const x=mkb(d,'×',()=>{const k=sicht.indexOf(m);weg.push(m.id);if(m===M)wahl(sicht[k+1]||sicht[k-1]);else{leiste();merke()}});x.className='x';x.setAttribute('aria-label',m.name+' löschen')}}
  if(!weg.length)zeigeWeg=false;
  else{const b=mkb(n,zeigeWeg?'Gelöschte ausblenden':`Gelöschte zeigen (${weg.length})`,()=>{zeigeWeg=!zeigeWeg;leiste()});b.className='korb';b.setAttribute('aria-expanded',zeigeWeg);
    if(zeigeWeg)for(const m of MODELLE.filter(m=>weg.includes(m.id))){const [d,a]=karte(m,()=>{weg=weg.filter(k=>k!==m.id);leiste();merke()});d.className='weg';a.append(' zurückholen')}}
  n.scrollLeft=pos}
// Optionen: Überschrift antippen öffnet, nochmal antippen schließt
const reiter=[...document.querySelectorAll('.opt')].map(o=>{const b=mkb($('#reiter'),o.dataset.name,()=>{offen=offen===o.id.slice(2)?'':o.id.slice(2);klapp();merke();b.scrollIntoView({block:'nearest',inline:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});b.setAttribute('aria-controls',o.id);return[b,o]});
const klapp=()=>reiter.forEach(([b,o])=>{const an=o.id==='o-'+offen;o.hidden=!an;b.setAttribute('aria-expanded',an)});
function lade(m,stand){
  if(model){scene.remove(model.root);meshes.forEach(o=>{o.userData.map?.dispose();o.geometry.dispose();o.userData.A.dispose();o.userData.B.dispose();o.userData.P.dispose()})}
  M=m;model=m.bau(T);VIEWS=m.ansichten;Z=model.groesse/16;meshes=[];shadowKey='';
  home=new T.Box3().setFromObject(model.objekt).getCenter(new T.Vector3());
  lc.position.copy(LDIR).multiplyScalar(30).add(home);lc.lookAt(home);lc.updateMatrixWorld();LM.multiplyMatrices(lc.projectionMatrix,lc.matrixWorldInverse);
  scene.add(model.root);model.root.traverse(o=>{if(o.isMesh){mk(o);meshes.push(o)}});teileBilden();
  // Bauanleitung nur bei Dingen, die wirklich aus Teilen zusammengebaut sind
  ob.find(o=>o[1]==='stil'&&o[2]==='bau')[0].hidden=!M.anleitung;
  st=neu();try{Object.assign(st,JSON.parse(localStorage.getItem('tisch-'+m.id)||'{}'))}catch(e){}
  if(stand)Object.assign(st,stand);if(!FORMATS[st.format])st.format=m.format;if(!STILE[st.stil]||st.stil==='bau'&&!M.anleitung)st.stil='architekt';
  $('#views').textContent='';vb=Object.entries(VIEWS).map(([n,v])=>[mkb($('#views'),n,()=>{[st.az,st.el]=v;st.size=st.basis=v[2]*Z;st.tx=st.ty=st.tz=0;draw()}),n]);
  $('#name').textContent=m.name;view.setAttribute('aria-label',m.beschreibung);ti.value=st.title;
  leiste();draw()}
const suche=id=>da().find(m=>m.id===id),ausHash=()=>suche(location.hash.slice(1));
addEventListener('hashchange',()=>{const m=ausHash();if(m&&m!==M)lade(m)});
// --- Eigene Schriften: bleiben nur in diesem Browser (IndexedDB), nichts wird hochgeladen ---
const kiste=(art,f)=>new Promise((ja,nein)=>{const o=indexedDB.open('tisch-schriften',1);o.onupgradeneeded=()=>o.result.createObjectStore('s',{keyPath:'name'});o.onerror=()=>nein(o.error);
  o.onsuccess=()=>{const t=o.result.transaction('s',art),a=f(t.objectStore('s'));t.oncomplete=()=>{ja(a.result);o.result.close()};t.onerror=t.onabort=()=>{nein(t.error);o.result.close()}}});
let nr=0;
async function schriftLaden(name,data){const f=new FontFace('Eigene'+ ++nr,data);await f.load();document.fonts.add(f);const alt=schriften.find(s=>s.name===name);if(alt){document.fonts.delete(alt.face);schriften=schriften.filter(s=>s!==alt)}schriften.push({name,familie:f.family.replace(/["']/g,''),face:f})}
function schriftwahl(){
  const n=$('#schriften');n.textContent='';
  for(const f of [{name:''},...schriften]){const d=document.createElement('span');d.className='schrift';const b=mkb(d,f.name||STANDARD.name,()=>{schrift=f.name;schriftwahl();draw()});b.style.fontFamily=f.name?`"${f.familie}",Jost`:`"${STANDARD.familie}",Jost`;
    press(b,schriften.some(s=>s.name===schrift)?schrift===f.name:!f.name);
    if(f.name){const x=mkb(d,'×',()=>{document.fonts.delete(f.face);schriften=schriften.filter(s=>s!==f);if(schrift===f.name)schrift='';kiste('readwrite',k=>k.delete(f.name)).catch(e=>console.error('IDB',e));schriftwahl();draw()});x.className='xs';x.setAttribute('aria-label',f.name+' entfernen')}
    n.append(d)}
  document.documentElement.style.setProperty('--schrift',familie())}
$('#datei').onchange=async e=>{const L=[...e.target.files],m=$('#schriftmsg');e.target.value='';m.textContent='';
  for(const f of L){const name=f.name.replace(/\.[^.]+$/,'').slice(0,40);
    try{const data=await f.arrayBuffer();await schriftLaden(name,data.slice(0));schrift=name;m.textContent=`„${name}“ geladen.`;
      try{await kiste('readwrite',k=>k.put({name,data}))}catch(_){m.textContent=`„${name}“ geladen, aber nur bis du die Seite schließt.`}
    }catch(_){m.textContent=`„${f.name}“ ist keine lesbare Schriftdatei. Es gehen TTF, OTF, WOFF und WOFF2.`}}
  schriftwahl();draw()};
function start(d){
  let g={};try{g=JSON.parse(localStorage.getItem('tisch')||'{}')}catch(e){}
  if(ARTEN[d?.art||g.art])art=d?.art||g.art;offen=d?.offen??g.offen??'stil';weg=(d?.weg||g.weg||[]).filter(id=>MODELLE.some(m=>m.id===id));if(!da().length)weg=[];klapp();shots=d?.shots||[];shots.forEach(shotEl);hint();
  const alt=suche(d?.modell);lade(alt||ausHash()||suche(g.modell)||da()[0],alt&&d.st);
  schrift=d?.schrift??g.schrift??'';schriftwahl();
  document.fonts?.load(`26px "${STANDARD.familie}"`).then(draw,()=>{});document.fonts?.load('500 17px Technik').then(draw,()=>{});
  kiste('readonly',k=>k.getAll()).then(async L=>{for(const f of L)await schriftLaden(f.name,f.data).catch(()=>{});schriftwahl();draw()}).catch(()=>{})}
window.claude?.hot?.snapshot(()=>({modell:M?.id,st,shots,art,offen,weg,schrift}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
const sichernGeht=d=>{dl=d;if(d)document.querySelectorAll('.sv').forEach(b=>b.hidden=false)};
if(window.claude?.use)window.claude.use('downloads').then(sichernGeht).catch(()=>{});
else if(self===top)sichernGeht({async save({filename,data}){ // eigene Webseite ohne Claude: am Handy das Teilen-Menü, sonst ein Download
  const f=new File([data],filename,{type:data.type});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}});
window.__tisch={get st(){return st},get shots(){return shots},get Z(){return Z},get VIEWS(){return VIEWS},draw,lade,MODELLE,drawSheet,stilWechsel};
}
}
