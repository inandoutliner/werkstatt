// Kameramast mit Schaltschrank, Maße in Metern aus zwölf Fotos zurückgerechnet. Mastachse bei x=z=0, y oben, Boden bei y=0,
// Schranktür zeigt nach +z, Zaun steht bei +x. Zwei Motive aus derselben Geometrie: ganzer Mast und Mastkopf allein.
{// Alles rückt vom Mast weg in seine eigene Blickrichtung, w = Winkel um den Mast, r = Weg, h = Weg nach oben, in Metern
const anleitungMast=kopf=>{const M=kopf?3:1.3,G=Math.PI/180,R=kopf?.62:1.15,H=kopf?0:1.1,weg=(w,r=1,h=0)=>[Math.sin(w*G)*r*R*M,(H+h)*M,Math.cos(w*G)*r*R*M],
    l=y=>({p:[[0,y*M,0]],von:[0,H*M,0]}),K=(w,wo)=>[15,...weg(w),{still:1,p:[],wo}], // l: Hilfslinie von der Mastachse, K: Kabel
    L=[[kopf?'Mast':'Mast, oben',1,[['1-6 56 58-60',0,H*M,0,kopf?{}:{p:[[0,3.05*M,0]]}]]],['Richtantenne',1,[['10-14',...weg(226),l(10.31)],K(226,c=>c.y>9.9*M)]],['LED-Strahler',2,[['20-23',...weg(137),l(9.69)],['25-28',...weg(53),l(9.45)]]],
      ['Boxkamera',3,[['30-34',...weg(250),l(9.1)],K(250,c=>c.z<0),['36-42',...weg(-30),l(8.96)],K(-30)]],['Dome-Kamera',1,[['45-49',...weg(98),l(8.655)]]],['Schwenkkamera',1,[['50-55 57',...weg(-70),l(8.14)]]],['Großer Strahler',1,[['65-72',...weg(271),l(6.9)]]]];
    if(!kopf)L.push(['Mast, unten',1,[['80-83']]],['Schild',1,[['84 85',...weg(-86,1,-H),{p:[[0,3.365*M,0]]}]]],['Schaltschrank',1,[['87-92',.9*M,.45*M,.6*M,{von:[.9*M,0,.6*M]}]]],['Betonsockel',1,[[86,.9*M,0,.6*M]]]);return L};
const bauMast=kopf=>T=>{
  const {V,lerp,add,kurve,blech}=HILFE(T),M=kopf?3:1.3,root=new T.Group(),obj=new T.Group(),env=new T.Group(),Y=V(0,1,0),R0=.061,RM=.0633,RU=.0945,G=Math.PI/180;
  const dir=(az,el=0)=>V(Math.sin(az*G)*Math.cos(el*G),Math.sin(el*G),Math.cos(az*G)*Math.cos(el*G));
  const pol=(az,y,r)=>V(Math.sin(az*G)*r,y,Math.cos(az*G)*r);
  const stell=(g,p,d)=>{g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,d.clone().normalize()));g.translate(p.x,p.y,p.z);return g};
  const dreh=(id,prof,p,d=Y,o,seg=64)=>add(obj,id,stell(new T.LatheGeometry(prof.map(q=>new T.Vector2(q[0],q[1])),seg),p,d),o);
  const stab=(id,a,b,r,r2=r,seg=32,g=obj)=>{const d=b.clone().sub(a);return add(g,id,stell(new T.CylinderGeometry(r2,r,d.length(),seg),a.clone().add(b).multiplyScalar(.5),d))};
  const rohr=(id,pts,r,n=60,r2=r)=>{const c=new T.CatmullRomCurve3(pts,false,'centripetal'),g=new T.TubeGeometry(c,n,1,20,false),p=g.attributes.position,q=g.attributes.normal;
    for(let i=0;i<=n;i++){const m=c.getPointAt(i/n),w=lerp(r,r2,i/n);for(let j=0;j<=20;j++){const k=i*21+j;p.setXYZ(k,m.x+q.getX(k)*w,m.y+q.getY(k)*w,m.z+q.getZ(k)*w)}}return add(obj,id,g)};
  // Quader im eigenen Achsenkreuz: Mitte p, Achsen x,y,z, Größe
  const quader=(id,p,x,y,z,a,b,c,g=obj,o)=>add(g,id,new T.BoxGeometry(a,b,c).applyMatrix4(new T.Matrix4().makeBasis(x,y,z).setPosition(p)),o);
  const kiste=(id,x0,x1,y0,y1,z0,z1,g=obj,o)=>quader(id,V((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),V(1,0,0),Y,V(0,0,1),x1-x0,y1-y0,z1-z0,g,o);
  // Flachstahl entlang von Punkten, breite Seite in Richtung b
  const flach=(id,pts,b,w,d,g=obj)=>{const P=[],n=pts.length,ring=pts.map((p,i)=>{const t=pts[Math.min(n-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize(),q=b.clone().addScaledVector(t,-b.dot(t)).normalize(),s=t.clone().cross(q);
      return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>p.clone().addScaledVector(q,u*w/2).addScaledVector(s,v*d/2))});
    const f=(a,b,c,e)=>{for(const p of[a,b,c,a,c,e])P.push(p.x,p.y,p.z)};
    for(let i=0;i<n-1;i++)for(let j=0;j<4;j++){const k=(j+1)%4;f(ring[i][j],ring[i][k],ring[i+1][k],ring[i+1][j])}
    f(...ring[0]);f(...ring[n-1]);const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));h.computeVertexNormals();return add(g,id,h)};
  const prisma=(id,pts,ursprung,ex,ey,dicke,g=obj)=>{const h=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),{depth:dicke,bevelEnabled:false});h.translate(0,0,-dicke/2);
    return add(g,id,h.applyMatrix4(new T.Matrix4().makeBasis(ex,ey,ex.clone().cross(ey)).setPosition(ursprung)))};
  const bild=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=x.strokeStyle='#000';f(x);const m=new T.CanvasTexture(c);m.anisotropy=8;return m};
  const ring=(id,y0,y1,r)=>dreh(id,[[R0-.01,y0],[r,y0],[r,y1],[R0-.01,y1]],V(0,0,0));
  // Kabel: Punkte [Winkel, Höhe, Abstand von der Achse], weich um den Mast geführt
  const kabel=(id,L,r,n=120)=>{const k=kurve(L.map((q,i)=>[i,...q]));return rohr(id,Array.from({length:L.length*6-5},(_,i)=>pol(...k(i/6))),r,n)};
  const scheibe=(id,p,n,r,map)=>{const g=new T.CircleGeometry(r,64),z=n.clone().normalize(),x=Y.clone().cross(z).normalize();return add(obj,id,g.applyMatrix4(new T.Matrix4().makeBasis(x,z.clone().cross(x),z).setPosition(p)),{map})};

  // --- Mast ---
  dreh(1,[[0,10.205],[.0405,10.205],[.0405,10.478],[.036,10.488],[0,10.488]],V(0,0,0));
  dreh(2,[[0,7.45],[R0,7.45],[R0,10.18],[.055,10.215],[.04,10.225],[0,10.225]],V(0,0,0));
  dreh(3,[[0,kopf?6.3:3.05],[RM,kopf?6.3:3.05],[RM,7.452],[0,7.452]],V(0,0,0));
  // Kabelbinder und Manschetten, weiße Bänder, Schlauchschellen
  for(const y of[10.08,9.82,8.87,8.36,8.03,7.74,7.47])ring(4,y-.004,y+.004,R0+.004);
  for(const y of[8.774,8.643,8.25,8.127])ring(5,y-.011,y+.011,R0+.005);for(const y of[8.5,7.86,7.63])ring(5,y-.005,y+.005,R0+.004);
  for(const y of[9.13,9.072,9.002,8.948]){ring(6,y-.007,y+.007,R0+.004);quader(6,pol(125,y,R0+.012),dir(215),Y,dir(125),.028,.018,.02)}
  for(const y of[10.35,10.27]){dreh(6,[[.035,y-.007],[.045,y-.007],[.045,y+.007],[.035,y+.007]],V(0,0,0));quader(6,pol(110,y,.052),dir(200),Y,dir(110),.026,.016,.018)}

  // --- Antenne: Gitterspiegel, zeigt vom Mast weg ---
  {const N=dir(226,3),C=V(-.289,10.413,-.3),x=Y.clone().cross(N).normalize(),y=N.clone().cross(x),RA=.222,tief=.055,am=(u,v,w=0)=>C.clone().addScaledVector(x,u).addScaledVector(y,v).addScaledVector(N,w);
    const s=kopf?.066:.1,h=s*Math.sqrt(3)/2,wabe=(u,v)=>{let a=1e9,b=1e9;const j0=Math.round(v/h);for(let j=j0-1;j<=j0+1;j++){const o=(j&1)*s/2,i0=Math.round((u-o)/s);for(let i=i0-1;i<=i0+1;i++){const d=Math.hypot(u-o-i*s,v-j*h);if(d<a){b=a;a=d}else if(d<b)b=d}}return(b-a)/2};
    add(obj,10,blech({pos:(u,v)=>am(u,v,-tief*(1-(u*u+v*v)/RA/RA)),F:(u,v)=>{const r=Math.hypot(u,v);return Math.min(RA-r,Math.max(.0075-wabe(u,v),.055-r))},u:[-.224,.224],v:[-.224,.224],nu:kopf?170:110,nv:kopf?170:110,d:.006}));
    const t=new T.TorusGeometry(RA,.006,12,96);add(obj,11,t.applyMatrix4(new T.Matrix4().makeBasis(x,y,N).setPosition(C)));
    // Halter mit Sendekopf vor dem Spiegel
    const w=a=>am(Math.cos(a*G)*RA,Math.sin(a*G)*RA),K=am(.05,.03,.17),q=y.clone().multiplyScalar(-1).add(x).normalize();
    flach(12,[w(160),am(-.06,.085,.13),K],q.clone().cross(N),.03,.02);flach(12,[w(-75),am(.055,-.09,.12),K],q.clone().cross(N),.04,.028);
    quader(12,K,x,y,N,.06,.06,.035);stab(12,K,K.clone().addScaledVector(N,-.05),.016);
    // Rohr am Mast und Kippgelenk
    rohr(13,[pol(222,10.31,.045),pol(222,10.31,.12),pol(222,10.325,.185),pol(222,10.37,.222),pol(222,10.44,.229),pol(222,10.61,.229)],.0165);
    quader(14,pol(222,10.31,.056),dir(312),Y,dir(222),.05,.1,.03);
    quader(14,pol(222,10.44,.249),x,Y,N,.045,.12,.03);quader(14,am(0,0,-tief-.022),x,y,N,.07,.09,.04);
    for(const y of[10.4,10.48])dreh(14,[[.014,y-.006],[.021,y-.006],[.021,y+.006],[.014,y+.006]],pol(222,0,.229),Y,{},32);
    rohr(15,[am(.045,-.2,.05),V(-.37,10.12,-.32),V(-.31,10.05,-.27),V(-.2,10.08,-.17),pol(215,10.2,.066)],.0045,80)}

  // --- LED-Strahler ---
  const led=(id,C,n,yo,yu,az)=>{const R=.18,u=n.clone().cross(Y).normalize(),b=n.clone().negate();
    dreh(id,[[R*.955,.006],[R*.96,0],[R,.004],[R,.055],[R*.96,.085],[R*.8,.1],[R*.76,.125],[R*.55,.14],[0,.145]],C,b);
    scheibe(id+1,C.clone().addScaledVector(b,.007),n,R*.957,bild(1024,1024,x=>{x.beginPath();x.arc(512,512,512,0,7);x.arc(512,512,372,0,7,true);x.fill();x.lineWidth=13;
      for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++){const p=(i+(j&1)/2)*108,q=j*94;if(Math.hypot(p,q)<325){x.beginPath();x.arc(512+p,512+q,38,0,7);x.stroke()}}}));
    // Schelle mit Laschen
    ring(id+2,yu,yo,R0+.012);ring(id+2,yo-.03,yo-.008,R0+.021);ring(id+2,yu+.008,yu+.03,R0+.021);
    for(const y of[yo-.019,yu+.019])for(const w of[az+65,az-65]){quader(id+2,pol(w,y,R0+.026),dir(w+90),Y,dir(w),.05,.026,.028);stab(id+2,pol(w-14,y,R0+.034),pol(w+14,y,R0+.034),.008)}
    // Bügel mit Rastscheiben
    const m=pol(az,(yo+yu)/2,R0+.016),hin=dir(az),quer=dir(az+90),s0=Math.sign(quer.dot(u))||1;
    for(const s of[1,-1]){const p=C.clone().addScaledVector(b,.05).addScaledVector(u,s*(R+.004)),a=p.clone().addScaledVector(u,s*.022);stab(id+3,p.clone().addScaledVector(u,-s*.01),a,.034);stab(id+3,a,a.clone().addScaledVector(u,s*.006),.012);
      const e=m.clone().addScaledVector(quer,s*s0*.04),k=p.clone().addScaledVector(u,s*.006),f=e.clone().addScaledVector(quer,s*s0*.07).addScaledVector(hin,.035);
      const c=new T.CatmullRomCurve3([e,f,f.clone().lerp(k,.55).addScaledVector(u,s*.02),k],false,'centripetal');flach(id+3,c.getPoints(16),Y,.036,.008)}
    quader(id+3,m,quer,Y,hin,.1,.05,.012);
    const h=C.clone().addScaledVector(b,.13);rohr(id+2,[h,h.clone().add(V(0,.05,0)).addScaledVector(hin,-.03),pol(az+25,yo+.06,R0+.05),pol(az+35,yo+.02,R0+.006)],.0045,50)};
  led(20,V(.227,9.637,-.246),dir(137,-58),9.788,9.6,137);led(25,V(.283,9.4,.206),dir(53,-59),9.555,9.352,53);

  // --- Boxkameras mit Wetterdach ---
  const boxkamera=(id,C,az,neig)=>{const z=dir(az,-neig),x=Y.clone().cross(z).normalize(),y=z.clone().cross(x),at=(a,b,c)=>C.clone().addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,c);
    quader(id,at(0,-.004,0),x,y,z,.094,.084,.2);
    prisma(id+1,[[-.11,.0],[-.11,.05],[.145,.05],[.13,.018],[.075,.018],[.055,0]],at(-.0505,0,0),z,y,.006);prisma(id+1,[[-.11,.0],[-.11,.05],[.145,.05],[.13,.018],[.075,.018],[.055,0]],at(.0505,0,0),z,y,.006);
    quader(id+1,at(0,.05,.0175),x,y,z,.107,.008,.255);
    quader(id,at(0,-.004,.1005),x,y,z,.07,.06,.002);dreh(id+1,[[.018,0],[.024,0],[.024,.004],[.018,.004]],at(0,-.004,.101),z,{},32);
    dreh(id,[[0,0],[.022,0],[.02,.02],[.014,.045],[0,.045]],at(0,-.012,-.1),z.clone().negate(),{},24);return at};
  const saule=(id,az,y0,r,y1)=>{rohr(id,[pol(az,y0,R0),pol(az,y0+.005,r-.05),pol(az,y0+.022,r-.013),pol(az,y0+.065,r),pol(az,y1-.01,r),pol(az,y1,r)],.0165);dreh(id,[[0,-.002],[.018,-.002],[.018,.004],[0,.004]],pol(az,y1,r),Y,{},32);
    quader(id+1,pol(az,y0-.005,R0+.014),dir(az+90),Y,dir(az),.05,.085,.03)};
  saule(30,234,9.1,.232,9.42);{const at=boxkamera(32,V(-.318,9.284,-.196),-112,11),p=pol(234,9.36,.232);dreh(34,[[.015,-.018],[.024,-.018],[.024,.018],[.015,.018]],p,Y,{},32);stab(34,p,at(0,.035,-.07),.014);stab(34,p.clone().addScaledVector(dir(158),-.03),p.clone().addScaledVector(dir(158),.03),.013);
    const h=at(0,-.012,-.14);rohr(15,[h,h.clone().add(V(-.0,-.1,.0)),V(-.19,9.09,-.13),V(-.12,9.05,-.1),pol(222,9.02,.067),pol(205,8.93,.066),pol(228,8.82,.066)],.0045,90)}
  saule(36,-35,8.96,.232,9.3);{const p=pol(-35,9.19,.232),q=pol(-35,9.1,.232),a=boxkamera(38,V(-.076,9.19,.262),-17,11),b=boxkamera(40,V(-.24,9.058,.205),-40,11);
    for(const [o,k,s] of[[p,a,-1],[q,b,1]]){dreh(42,[[.015,-.016],[.024,-.016],[.024,.016],[.015,.016]],o,Y,{},32);stab(42,o,k(s*.045,0,-.02),.014);stab(42,k(s*.03,.066,-.12),k(s*.03,.066,.0),.015)}
    for(const [k,w] of[[a,-20],[b,-62]]){const h=k(0,-.012,-.14);rohr(15,[h,h.clone().add(V(0,-.05,0)),pol(w,8.93,.1),pol(w-10,8.86,.066)],.0045,50)}}

  // --- Schwarze Dome-Kamera ---
  {const az=98,q=dir(az),s=dir(az+90),r=.347;
    quader(45,pol(az,8.655,.083),s,Y,q,.075,.3,.045);quader(45,pol(az,8.655,.108),s,Y,q,.06,.13,.02);dreh(46,[[0,0],[.05,0],[.05,.012],[.04,.03],[0,.03]],pol(az,8.66,.115),q);
    rohr(46,[pol(az,8.66,.13),pol(az,8.662,.2),pol(az,8.66,.27),pol(az,8.64,.315),pol(az,8.6,.34),pol(az,8.55,r)],.028);
    const o=pol(az,0,r);dreh(47,[[0,8.565],[.04,8.562],[.1,8.55],[.137,8.532],[.145,8.52],[.152,8.43],[.146,8.424],[.108,8.445]],o);
    dreh(48,[[.147,8.426],[.104,8.43],[.1,8.43]],o);dreh(49,Array.from({length:17},(_,i)=>{const w=i/16*Math.PI/2;return[Math.cos(w)*.1,8.43-Math.sin(w)*.072]}),o,Y,{glass:1})}
  // --- Helle Schwenkkamera am Bogenarm ---
  {const az=-59.6,q=dir(az),s=dir(az+90),r=.612,o=pol(az,0,r);
    quader(50,pol(az,8.14,.082),s,Y,q,.08,.3,.045);for(const y of[8.25,8.127])quader(5,pol(az,y,.093),s,Y,q,.083,.022,.03);
    prisma(51,[[.105,8.0],[.105,8.265],[.12,8.275],[.245,8.275],[.252,8.265],[.252,8.05],[.2,7.985],[.12,7.985]],V(0,0,0),q,Y,.155);
    for(const y of[8.07,8.255])for(const v of[.06,-.06])stab(51,pol(az,y,.25).addScaledVector(s,v),pol(az,y,.258).addScaledVector(s,v),.009);
    rohr(52,[pol(az,8.155,.245),pol(az,8.185,.3),pol(az,8.232,.38),pol(az,8.247,.45),pol(az,8.23,.53),pol(az,8.19,.585),pol(az,8.145,r)],.044,70,.024);
    dreh(53,[[0,8.163],[.055,8.16],[.092,8.148],[.108,8.125],[.119,8.07],[.123,8.015],[.131,8.0],[.131,7.99],[.108,7.988]],o);dreh(54,[[.108,7.99],[.106,7.95],[.098,7.934],[.08,7.93]],o);
    dreh(55,Array.from({length:17},(_,i)=>{const w=i/16*Math.PI/2;return[Math.cos(w)*.085,7.931-Math.sin(w)*.087]}),o,Y,{glass:1});
    kabel(57,[[az,7.99,.185],[az-2,7.93,.17],[az-6,7.85,.12],[az-8,7.77,.09],[az-8,7.66,.082],[az-12,7.5,.08]],.013,60)}

  // --- Leitungen am Mast ---
  kabel(56,[[113,8.76,.09],[118,8.7,.09],[154,8.6,.08],[204,8.45,.08],[229,8.32,.08],[244,8.21,.082],[238,8.03,.08],[236,7.82,.08],[232,7.62,.08],[216,7.53,.082],[182,7.44,.08],[142,7.4,.1],[112,7.38,.155],[98,7.335,.175],[98,7.285,.155],[110,7.255,.11]],.0135,220);
  {const p=V(.1,7.255,-.042),q=dir(113);quader(58,p,dir(203),Y,q,.05,.085,.05);stab(58,p,V(0,7.255,0),.018);stab(58,p.clone().add(V(0,-.04,0)),p.clone().add(V(0,-.08,0)),.016)}
  for(const d of[0,8])kabel(59,[[205,10.17,.067],[234,10.06,.066],[270,9.88,.085],[272,9.45,.085],[270,9.32,.07],[276,9.06,.069],[268,8.81,.068],[249,8.68,.067],[250,8.53,.067],[276,8.35,.067],[288,8,.067],[284,7.7,.068],[258,7.5,.069],[222,7.35,.07],[183,7.24,.072],[140,7.18,.085]].map(([a,y,r])=>[a+d,y,r]),.005,260);
  for(const d of[0,.012])kabel(60,[[113,7.18,.1+d],[114,7.1,.125+d],[122,7.03,.125+d],[145,7.0,.1+d],[175,7.02,.082+d],[196,7.1,.075+d],[200,7.18,.072+d],[180,7.24,.075+d],[145,7.23,.09+d]],.005,110);

  // --- Großer Strahler am unteren Ring ---
  {const C=V(-.43,6.663,-.011),n=dir(271,-55),b=n.clone().negate(),u=V(0,0,1);
    dreh(65,[[0,-.012],[RM-.01,-.012]].slice(0,0).concat([[RM-.01,6.8],[.079,6.8],[.079,6.984],[RM-.01,6.984]]),V(0,0,0));for(const y of[6.83,6.955]){dreh(65,[[.07,y-.018],[.088,y-.018],[.088,y+.018],[.07,y+.018]],V(0,0,0));for(const w of[205,25]){quader(65,pol(w,y,.094),dir(w+90),Y,dir(w),.055,.03,.03);stab(65,pol(w-17,y,.105),pol(w+17,y,.105),.009)}}
    dreh(66,[[.15,.004],[.15,-.004],[.166,-.004],[.169,.004],[.169,.022],[.158,.028],[.152,.035],[.1,.205],[.093,.215]],C,b);
    dreh(67,[[.09,.205],[.096,.21],[.096,.222],[.089,.226],[.086,.35],[.078,.362],[0,.366]],C,b);
    scheibe(68,C.clone().addScaledVector(b,.004),n,.151,bild(1024,1024,x=>{x.lineWidth=16;x.beginPath();x.arc(512,512,440,0,7);x.stroke();x.beginPath();x.arc(512,512,430,0,7);x.clip();x.lineWidth=3;for(let i=60;i<1024;i+=34){x.beginPath();x.moveTo(i,0);x.lineTo(i,1024);x.stroke()}}));
    const v=n.clone().cross(u);for(let k=0;k<4;k++){const w=(10+k*90)*G,d=u.clone().multiplyScalar(Math.cos(w)).addScaledVector(v,Math.sin(w)),p=C.clone().addScaledVector(d,.174).addScaledVector(b,.012);quader(69,p,d,n.clone().cross(d),n,.022,.022,.028);stab(69,p,p.clone().addScaledVector(n,.022),.009)}
    // Bügel mit Drehscheiben
    const P=C.clone().addScaledVector(b,.2),e=s=>P.clone().add(V(0,0,s*.122)),k=s=>V(-.14,6.888,s*.122-.008);
    flach(70,[e(1),k(1)],Y,.05,.01);flach(70,[k(1).add(V(0,0,.004)),k(-1).add(V(0,0,-.004))],Y,.05,.01);flach(70,[e(-1),k(-1)],Y,.05,.01);stab(70,V(-.142,6.888,0),V(-.07,6.888,0),.02);
    for(const s of[1,-1]){stab(71,e(s).add(V(0,0,-s*.03)),e(s).add(V(0,0,s*.018)),.034);stab(71,e(s),e(s).add(V(0,0,s*.024)),.012)}
    stab(72,V(-.05,7.245,-.006),V(-.095,7.245,-.006),.013);rohr(72,[V(-.09,7.245,-.006),V(-.14,7.235,-.006),V(-.2,7.17,-.008),V(-.212,7.08,-.01),V(-.19,7.0,-.012),V(-.2,6.94,-.012)],.0055,60)}

  if(!kopf){
    // --- Unterer Mast ---
    dreh(80,[[0,3.0],[.105,3.0],[.112,3.012],[.112,3.05],[.1,3.066],[.07,3.075],[0,3.075]],V(0,0,0));dreh(81,[[0,0],[RU,0],[RU,3.0],[0,3.0]],V(0,0,0));
    kiste(82,-.17,.17,0,.02,-.17,.17);for(let k=0;k<4;k++)prisma(82,[[.09,.02],[.165,.02],[.165,.035],[.1,.2],[.09,.2]],V(0,0,0),dir(k*90),Y,.012);
    for(const [a,b] of[[1,1],[1,-1],[-1,1],[-1,-1]])stab(82,V(a*.135,.02,b*.135),V(a*.135,.05,b*.135),.014);
    // Mastklappe
    {const g=new T.CylinderGeometry(.102,.102,.54,24,1,false,(-119-28)*G,56*G);g.translate(0,1.05,0);add(obj,83,g);const h=new T.CylinderGeometry(.112,.112,.018,24,1,false,(-119-34)*G,68*G);h.translate(0,1.328,0);add(obj,83,h);stab(83,pol(-119,.83,.1),pol(-119,.83,.108),.009)}
    // Schild
    {const n=dir(-86),z=dir(4),w=.4,h=.51,c=pol(-86,3.365,RM+.03).addScaledVector(z,-.05),r=.02,s=new T.Shape();
      const a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI);
      const mat=new T.Matrix4().makeBasis(z,Y,n).setPosition(c),g=new T.ExtrudeGeometry(s,{depth:.004,bevelEnabled:false});add(obj,84,g.applyMatrix4(mat));
      const f=new T.PlaneGeometry(w-.03,h-.03);f.translate(0,0,.0055);add(obj,85,f.applyMatrix4(mat),{map:bild(740,960,x=>{x.save();x.translate(70,30);x.scale(1.25,1.25);
        // Kamera-Piktogramm
        x.fillRect(40,20,190,20);x.fillRect(40,48,170,62);x.beginPath();x.moveTo(222,48);x.lineTo(268,38);x.lineTo(268,120);x.lineTo(222,110);x.fill();x.fillRect(0,100,18,130);x.fillRect(0,170,95,18);x.fillRect(82,110,18,78);x.restore();
        x.font='700 118px Jost,Arial,sans-serif';x.fillText('Cameras',40,450,660);x.fillText('operating',40,560,660);x.font='500 52px Jost,Arial,sans-serif';['Crime prevention and','safety cameras are','operating in this area.'].forEach((t,i)=>x.fillText(t,40,660+i*62,660));x.fillRect(40,865,250,10);x.fillRect(40,890,190,10);x.fillRect(420,865,260,10);x.fillRect(420,890,200,10)})});
      for(const y of[3.2,3.53]){dreh(5,[[RM-.01,y-.01],[RM+.004,y-.01],[RM+.004,y+.01],[RM-.01,y+.01]],V(0,0,0));quader(84,pol(-86,y,RM+.015),z,Y,n,.05,.03,.03)}}
    // --- Schaltschrank ---
    const [x0,x1,y0,y1,z0,z1]=[-.136,.541,.355,1.362,.232,.697];
    kiste(86,-.259,.677,0,.227,.137,.808);kiste(87,x0+.05,x1-.05,.22,y0,z0+.05,z1-.05);kiste(87,x0+.0,x1-.0,.227,.234,z0+.02,z1-.02);
    kiste(88,x0,x1,y0,y1,z0,z1);kiste(89,x0+.075,x1,y0+.012,y1-.02,z1+.004,z1+.026);
    // Deckel mit flachem Walm
    {const o=.022,X0=x0-o,X1=x1+o,Z0=z0-o,Z1=z1+o+.02;kiste(90,X0,X1,y1-.004,y1+.034,Z0,Z1);const m=(Z0+Z1)/2,a=[V(X0,y1+.034,Z0),V(X1,y1+.034,Z0),V(X1,y1+.034,Z1),V(X0,y1+.034,Z1)],f=V(X0+.2,y1+.066,m),g=V(X1-.2,y1+.066,m),P=[];for(const t of[[a[3],a[2],g],[a[3],g,f],[a[1],a[0],f],[a[1],f,g],[a[2],a[1],g],[a[0],a[3],f]])for(const p of t)P.push(p.x,p.y,p.z);
      const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));h.computeVertexNormals();add(obj,90,h)}
    for(const y of[1.25,.47]){stab(91,V(x0+.037,y,z1),V(x0+.037,y,z1+.018),.017);kiste(91,x0+.029,x0+.045,y-.032,y+.032,z1+.012,z1+.024)}
    for(const [a,b] of[[.07,.175],[.23,.335]])for(let i=0;i<6;i++){const y=.405+i*.036;prisma(92,[[0,0],[.014,.002],[.012,.012],[0,.02]],V((a+b)/2,y,z1+.026),V(0,0,1),Y,b-a)}
    for(const y of[.42,.46])for(const x of[x0+.025,x1-.025])stab(91,V(x,y,z0-.006),V(x,y,z0),.009);
    // --- Umgebung: Kiesweg, Stahlzaun mit Stufen, Poller ---
    const e=(...a)=>kiste(...a,env);
    e(100,-.95,1.45,-.05,0,-1.75,2.2);e(101,1.02,1.32,-.05,.07,-1.7,2.15);
    const F=1.2;[[-1.6,-.05,.47],[-.05,1.4,.96],[1.4,2.1,.5]].forEach(([a,b,h],i)=>{e(102+i,F-.01,F+.01,.03,h-.02,a+.012,b-.012);e(106,F-.03,F+.09,h-.012,h,a-.02,b+.02);e(107,F-.028,F-.01,h-.13,h-.01,a+.01,b-.01);
      for(const z of[a+.35,b-.35])stab(108,V(F-.045,h-.075,z),V(F-.02,h-.075,z),.016,.016,16,env)});
    for(const [z,h] of[[-1.6,.45],[-.05,.94],[1.4,.94],[2.1,.48]]){e(109,F-.055,F+.02,.06,h,z-.012,z+.012);prisma(110,[[.02,.085],[.2,.085],[.18,.1],[.07,.36],[.02,.36]],V(F-.03,0,z),V(-1,0,0),Y,.014,env);e(110,F-.24,F-.03,.07,.086,z-.05,z+.05)}
    const p=new T.LatheGeometry([[0,0],[.085,0],[.085,.24],[.07,.245],[.07,.262],[.112,.265],[.115,.3],[.1,.32],[0,.325]].map(q=>new T.Vector2(...q)),48);p.translate(.32,0,1.02);add(env,112,p)}
  root.add(obj,env);root.scale.setScalar(M);root.updateMatrixWorld(true);
  return{titel:kopf?'Mastkopf':'Kameramast',datei:kopf?'mastkopf':'kameramast',groesse:16,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.2,root,axes:[]}};
(self.MODELLE??=[]).push({id:'kameramast',name:'Kameramast',beschreibung:'Zeichnung eines Kameramasts mit Schaltschrank und Zaun, drehbar',start:'Vom Weg aus',format:'lang',blatt:(w,h)=>w<h?1.31:1.45,
  ansichten:{'Vom Weg aus':[-35,8,13.4],'Schranktür':[10,5,13.4],'Vom Zaun aus':[80,8,13.4],'Rückseite':[-162,6,13.4],'Von links':[-90,4,13.4],'Isometrie':[-45,35,12.6],'Von unten':[-28,-35,12.4],'Von oben':[-35,75,8]},anleitung:anleitungMast(false),bau:bauMast(false)},
{id:'mastkopf',name:'Mastkopf',beschreibung:'Zeichnung der Kameras, Strahler und Antenne oben am Mast, drehbar',start:'Vom Boden, vorn',format:'lang',blatt:(w,h)=>w<h?1.31:1.45,
  ansichten:{'Vom Boden, hinten':[-156,-27,11.3],'Vom Boden, vorn':[17,-27,11.3],'Direkt darunter':[-28,-62,8.5],'Von vorn':[0,0,11.7],'Von hinten':[180,0,11.7],'Von links':[-90,0,11.7],'Von rechts':[90,0,11.7],'Isometrie':[-135,35,11.2],'Von oben':[-150,80,7.5]},anleitung:anleitungMast(true),bauBlick:[17,14],bau:bauMast(true)})}
