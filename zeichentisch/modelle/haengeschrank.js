// Hängeschrank aus Kiefer. Maße aus zwei Fotos berechnet: Korpusbreite = 4 Einheiten, alles danach mal S vergrößert.
// Welt: Wand bei z=0, y oben (0 = Unterkante), +z zum Betrachter, Mitte bei x=0. Zwei Motive aus einem Modell: Tür zu und Tür offen mit Gewürzen.
{
const K=.55; // verkleinert das fertige Modell, damit auch der Wandschatten der offenen Tür ins Schattenbild passt; die Maserung bleibt
const bauSchrank=(T,auf)=>{
  const S=2.2,V=(x,y,z)=>new T.Vector3(x,y,z),V2=(x,y)=>new T.Vector2(x,y),PI=Math.PI;
  const root=new T.Group(),schrank=new T.Group(),tuer=new T.Group(),umgebung=new T.Group(),wand=new T.Group();
  const TIEFE=2.02,FRONT=1.96,ANGEL=V(1.6,0,FRONT); // Frontebene, Korpusfront, Türangel rechts
  let id=1;
  // dir = Faserrichtung: y (stehend), x (liegend), z (nach hinten). Tür-Teile werden auf die Angel bezogen.
  const add=(g,geo,o={})=>{
    const {dir='y',...u}=o;
    if(g===tuer)geo.translate(-ANGEL.x,0,-ANGEL.z);
    geo.scale(S,S,S);
    const m=new T.Mesh(geo);
    if(dir==='x'){geo.rotateZ(-PI/2);m.rotation.z=PI/2}
    if(dir==='z'){geo.rotateX(-PI/2);m.rotation.x=PI/2}
    m.userData={wood:1,map:null,...u,id:u.id||id++};g.add(m);return m};
  const box=(g,x0,x1,y0,y1,z0,z1,o)=>{const b=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);b.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return add(g,b,o)};
  const platte=(g,pts,z0,z1,o,holes=[])=>{const s=pts instanceof T.Shape?pts:new T.Shape(pts.map(p=>V2(...p)));s.holes.push(...holes);const e=new T.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false,curveSegments:40});e.translate(0,0,z0);return add(g,e,o)};
  const flach=(tris)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tris.flatMap(p=>[p.x,p.y,p.z]),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(tris.length*2).fill(0),2));g.computeVertexNormals();return g};
  // Zug zwischen zwei gleich langen Punktfolgen; geschlossen = Profil mit Deckeln
  const zug=(a,b,deckel)=>{const t=[],n=a.length;for(let i=0;i<(deckel?n:n-1);i++){const j=(i+1)%n;t.push(a[i],b[i],a[j],a[j],b[i],b[j])}
    if(deckel)for(const f of T.ShapeUtils.triangulateShape(deckel.map(p=>V2(...p)),[]))for(const q of [a,b])t.push(q[f[0]],q[f[1]],q[f[2]]);return flach(t)};
  // Umlaufende Leiste mit Gehrung: Profilpunkte [halbe Breite, Höhe]
  const leiste=p=>{
    const f=s=>p.map(([w,y])=>V(s*w,y,TIEFE+w-2)),h=s=>p.map(([w,y])=>V(s*w,y,0));
    add(schrank,zug(f(-1),f(1),p),{dir:'x'});for(const s of [-1,1])add(schrank,zug(h(s),f(s),p),{dir:'z'})};
  const bogen=(x0,y0,x1,y1,b,n=10)=>Array.from({length:n+1},(_,i)=>{const t=i/n,k=b*Math.sin(t*PI),L=Math.hypot(x1-x0,y1-y0);return[x0+(x1-x0)*t-(y1-y0)/L*k,y0+(y1-y0)*t+(x1-x0)/L*k]});

  // --- Korpus ---
  for(const s of [-1,1])box(schrank,...(s<0?[-2,-1.86]:[1.86,2]),.1,6.02,0,FRONT-.1);
  box(schrank,-1.86,1.86,.1,6.02,.02,.08);
  for(const s of [-1,1])box(schrank,...(s<0?[-2,-1.6]:[1.6,2]),.1,5.5,FRONT-.1,FRONT);
  box(schrank,-1.6,1.6,5.34,5.5,FRONT-.1,FRONT,{dir:'x'});
  box(schrank,-2,2,5.5,6.02,FRONT-.1,FRONT,{dir:'x'});          // Fries
  box(schrank,-1.86,1.86,0,.2,.02,1.88,{dir:'x'});             // Boden
  box(schrank,-1.84,1.84,2.95,3.04,.08,1.7,{dir:'x'});         // Fachböden
  box(schrank,-1.84,1.84,4.21,4.3,.08,1.7,{dir:'x'});
  box(schrank,-1.95,1.95,6.0,6.19,0,1.97,{dir:'x'});            // Deckel
  // Kranz: Platte, große Kehle, Stufe, Karnies
  leiste([[1.95,6.2],[2.41,6.2],[2.415,6.165],...bogen(2.395,6.15,2.17,6.055,.02),[2.17,6.03],...bogen(2.135,6.025,2.05,5.985,.014),[2.03,5.95],[1.95,5.95]]);
  // Gurtleiste unter dem Fries
  leiste([[1.95,5.64],[2.04,5.64],[2.13,5.6],[2.13,5.56],[2.085,5.54],[2.08,5.5],[2.03,5.465],[1.95,5.465]]);
  // Sockelleiste
  leiste([[1.86,.215],[2.045,.215],...bogen(2.06,.2,2.15,.13,.02),[2.15,.1],[2.1,.075],[2.095,.045],[2.05,0],[1.86,0]]);
  // Zinken unten
  for(const s of [-1,1])for(const z of [.28,.72,1.16,1.6])box(schrank,...(s<0?[-1.86,-1.62]:[1.62,1.86]),-.006,.02,z-.13,z+.13,{dir:'x',id:s<0?60:61});

  // --- Fries: Eckklötze, abgestuftes Brett, gedrechselte Knöpfe ---
  for(const s of [-1,1]){
    box(schrank,...(s<0?[-2,-1.57]:[1.57,2]),5.64,5.96,FRONT,TIEFE);
    const k=new T.LatheGeometry([V2(.15,0),V2(.15,.02),...Array.from({length:12},(_,i)=>V2(.135*Math.cos(i/11*PI/2),.02+.075*Math.sin(i/11*PI/2)))],48);
    k.rotateX(PI/2);k.translate(s*1.78,5.81,TIEFE);add(schrank,k)}
  platte(schrank,[[-1.5,5.96],[-1.5,5.79],[-1.27,5.79],[-1.22,5.74],[-1.22,5.64],[1.22,5.64],[1.22,5.74],[1.27,5.79],[1.5,5.79],[1.5,5.96]],FRONT,TIEFE,{dir:'x'});

  // --- Eckleisten und Zierteile ---
  const prof=[[0,4.045],[.035,4.05],[.06,4.075],[.07,4.11],[.06,4.145],[.04,4.165],[.045,4.172],[.068,4.18],[.068,4.2],[.055,4.215],[.066,4.25],[.09,4.34],[.125,4.45],[.138,4.52],[.125,4.58],[.085,4.61],[.065,4.62],[.068,4.66],[.12,4.72],[.165,4.79],[.178,4.83],[.18,4.84],[.18,4.885],[.16,4.9],[.1,4.925],[.05,4.945],[.045,4.965],[.065,4.99],[.073,5.02],[.062,5.055],[.045,5.07],[.045,5.1]];
  for(const s of [-1,1]){const x=s*1.81;
    platte(schrank,[[x-.16,.27],[x+.16,.27],...bogen(x+.16,4.09,x-.16,4.09,.09,24)],FRONT,TIEFE);
    const a=new T.LatheGeometry(prof.map(p=>V2(...p)),48,-PI/2,PI);a.translate(x,0,FRONT);add(schrank,a);
    const sh=new T.Shape();sh.moveTo(x-.2,5.47);sh.lineTo(x-.2,5.25);sh.lineTo(x-.155,5.22);sh.absarc(x,5.23,.155,PI,2*PI,false);sh.lineTo(x+.2,5.25);sh.lineTo(x+.2,5.47);
    const loch=new T.Path();loch.absarc(x,5.235,.035,0,2*PI,true);
    platte(schrank,sh,FRONT,FRONT+.09,{},[loch]);
    for(const q of [-.09,.09]){const c=x+q,z=FRONT+.09,A=V(c-.075,5.47,z),B=V(c+.075,5.47,z),C=V(c+.06,5.33,z),D=V(c-.06,5.33,z),E=V(c-.03,5.47,z+.07),F=V(c+.03,5.47,z+.07),G=V(c,5.345,z+.05);
      add(schrank,flach([A,D,E,D,G,E,E,G,F,F,G,C,F,C,B,D,C,G]),{id:s<0?62:63,wood:0})}}

  // --- Tür: auf Gehrung gerahmt, innen stumpf, Füllung mit Kehlstoß ---
  const X=1.585,Y0=.25,Y1=5.325,Xi=1.16,Yu=.63,Yo=5,zv=1.95,zm=1.86,zh=1.77;
  const R=o=>[[-Xi+o,Yu+o],[Xi-o,Yu+o],[Xi-o,Yo-o],[-Xi+o,Yo-o]],A=[[-X,Y0],[X,Y0],[X,Y1],[-X,Y1]],I=R(0);
  const richt=['x','y','x','y'];
  for(let i=0;i<4;i++){const j=(i+1)%4;platte(tuer,[A[i],A[j],I[j],I[i]],zm,zv,{dir:richt[i]})}
  box(tuer,-X,-1.1,Y0,Y1,zh,zm);box(tuer,1.1,X,Y0,Y1,zh,zm);
  box(tuer,-1.1,1.1,Y0,.76,zh,zm,{dir:'x'});box(tuer,-1.1,1.1,4.88,Y1,zh,zm,{dir:'x'});
  const kehl=[[-.005,zv],[0,zv+.035],[.03,zv+.045],[.065,zv+.035],[.075,zv],[.11,zv-.005],[.145,zv-.025],[.17,zv-.06],[.18,zv-.085],[.205,zv-.09],[.215,1.81]];
  for(let i=0;i<4;i++){const j=(i+1)%4,p=k=>kehl.map(([o,z])=>V(...R(o)[k],z));add(tuer,zug(p(i),p(j)),{dir:richt[i]})}
  box(tuer,-1.1,1.1,.76,4.88,zh+.025,1.81);

  // --- Schlossblech mit Griff ---
  const M={wood:0,can:1},lx=-1.42;
  const c1=document.createElement('canvas');c1.width=c1.height=8;const k1=c1.getContext('2d');k1.fillRect(0,0,8,8);const schwarz=new T.CanvasTexture(c1);
  const halb=[[.148,2.19],[.148,2.86],[.125,2.875],[.105,2.91],[.085,2.935],[.05,2.94],[.03,2.965],[0,2.975]];
  platte(tuer,[...halb,...halb.slice(0,-1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x+lx,y]),zv,zv+.03,M);
  const oval=new T.TorusGeometry(.095,.014,12,64);oval.scale(1,1.7,1);oval.translate(lx,2.75,zv+.03);add(tuer,oval,M);
  const kh=new T.Shape();kh.moveTo(lx-.03,2.65);kh.lineTo(lx+.03,2.65);kh.lineTo(lx+.018,2.765);kh.absarc(lx,2.79,.034,-PI/3,PI*4/3,false);kh.lineTo(lx-.018,2.765);
  platte(tuer,kh,zv+.03,zv+.034,{wood:0,map:schwarz});
  box(tuer,lx-.14,lx+.14,2.53,2.545,zv+.03,zv+.045,M);
  const nagel=id++;for(const [x,y,r] of [[-.118,2.86,.022],[.118,2.86,.022],[-.115,2.585,.02],[.115,2.585,.02]]){const b=new T.SphereGeometry(r,20,12);b.translate(lx+x,y,zv+.032);add(tuer,b,{...M,id:nagel})}
  const weg=new T.CatmullRomCurve3([V(0,2.5,zv+.03),V(0,2.5,zv+.1),V(0,2.455,zv+.165),V(0,2.36,zv+.21),V(0,2.275,zv+.18),V(0,2.25,zv+.11),V(0,2.26,zv+.03)]).getPoints(48);
  const gr=[];for(let i=0;i<48;i++){const dicke=p=>{const q=weg[Math.min(48,p+1)].clone().sub(weg[Math.max(0,p-1)]).normalize();return V(0,-q.z,q.y).multiplyScalar(.014)};
    const e=[i,i+1].map(p=>{const w=.05+.022*Math.sin(Math.min(1,p/34)*PI/2),n=dicke(p);return[[-w,1],[w,1],[w,-1],[-w,-1]].map(([x,d])=>V(lx+x,weg[p].y,weg[p].z).addScaledVector(n,d))});
    for(let k=0;k<4;k++){const l=(k+1)%4;gr.push(e[0][k],e[0][l],e[1][k],e[1][k],e[0][l],e[1][l])}}
  add(tuer,flach(gr),M);
  box(tuer,-X+.02,-1.22,2.38,2.98,zh-.05,zh,M);                 // Kastenschloss innen
  tuer.position.copy(ANGEL).multiplyScalar(S);if(auf)tuer.rotation.y=95*PI/180;schrank.add(tuer);

  // --- Gewürze in neutralen Packungen, nur bei offener Tür; Nummern ab 100, also Umgebung ---
  if(auf){
  const schild=t=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,128);x.fillStyle='#000';x.textAlign='center';x.textBaseline='middle';let s=84;do{x.font=`700 ${s}px Arial,sans-serif`}while(x.measureText(t).width>236&&--s>20);x.fillText(t,128,68);const m=new T.CanvasTexture(c);m.anisotropy=8;return m};
  const N={wood:0};
  const glas=(x,z,y,r,h,i)=>{const p=new T.LatheGeometry([V2(0,0),V2(r,0),V2(r,h*.72),V2(r*.82,h*.8),V2(r*.82,h*.82)],40);p.translate(x,y,z);add(umgebung,p,{...N,can:1,id:i});
    const d=new T.CylinderGeometry(r*.92,r*.92,h*.2,40);d.translate(x,y+h*.9,z);add(umgebung,d,{...N,id:i+1})};
  const pack=(x,z,y,w,h,t,i)=>{const d=.2;platte(umgebung,[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]],z-d,z+d,{...N,id:i});
    const a=zug([V(x-w/2,y+h,z+d),V(x-w/2,y+h+.18,z),V(x-w/2,y+h,z-d)],[V(x+w/2,y+h,z+d),V(x+w/2,y+h+.18,z),V(x+w/2,y+h,z-d)]);add(umgebung,a,{...N,can:1,id:i+1});
    const p=new T.PlaneGeometry(w*.88,w*.44);p.translate(x,y+h*.62,z+d+.008);add(umgebung,p,{...N,map:schild(t),id:i+2})};
  pack(-.95,1.35,.2,.56,1.15,'Kräuter',104);pack(-.3,1.35,.2,.56,1.15,'Kurkuma',107);pack(.35,1.35,.2,.56,1.15,'Curry',110);
  glas(1.15,1.2,.2,.34,1.1,113);
  glas(-1.25,1.35,3.04,.2,.72,115);pack(-.72,1.35,3.04,.42,.8,'Dill',117);glas(-.18,1.35,3.04,.24,.76,120);glas(.42,1.35,3.04,.23,.66,122);glas(1,1.35,3.04,.2,.6,124);
  box(umgebung,-1.3,-.3,4.3,4.68,.6,1.5,{...N,id:126});box(umgebung,-1.35,-.25,4.68,4.77,.55,1.55,{...N,can:1,id:127});
  pack(.12,1.3,4.3,.5,.6,'Ingwer',128);glas(.95,1.2,4.3,.3,.72,131);
  }
  root.add(schrank);
  // Offen gibt es keine Bauanleitung, aus der app.js die Bauteile kennt: fürs Röntgen hier ganze Bauteile bilden (jeweils letzte Nummer)
  if(auf)schrank.traverse(m=>{const i=m.userData.id;if(i)m.userData.stueck=i===62?28:i===63?31:i>59?8:[1,2,3,7,8,9,10,11,14,17,20,22,24,25,26,28,29,31,44,50,51].find(e=>i<=e)});

  // --- Wand ---
  const w=new T.BoxGeometry(160,160,1);w.translate(0,7,-.52);const wm=new T.Mesh(w);wm.userData={id:100,wood:0,map:null};wand.add(wm);
  umgebung.add(wand);root.add(umgebung);root.scale.setScalar(K);root.updateMatrixWorld(true);
  const P=(x,y,z)=>V(x,y,z).multiplyScalar(S*K);
  // Von hinten gesehen stünde die Wand im Weg, die Gewürze bleiben
  return{titel:'Hängeschrank',schluessel:auf?'haengeschrank-offen-v1':'haengeschrank-v2',datei:auf?'haengeschrank-offen':'haengeschrank',groesse:16*K,
    objekt:schrank,umgebung,umgebungSichtbar:c=>{wand.visible=c.position.z>.2;return auf||wand.visible},
    root,axes:[[P(0,-.5,1),P(0,6.75,1)],[P(-2.75,5.81,TIEFE),P(2.75,5.81,TIEFE)]]};
};
const M={format:'hoch',blatt:(w,h)=>w<h?h/w:w>h?1.22:1,roentgenGrob:1,bauBlick:[-46,16]};
(self.MODELLE??=[]).push({...M,id:'haengeschrank',name:'Hängeschrank',beschreibung:'Zeichnung des Hängeschranks, drehbar',start:'Von links',
  ansichten:{'Von links':[-36,-14,16.5],'Von rechts unten':[46,-26,16.5],'Frontal':[0,0,16],'Seite':[90,0,16],'Andere Seite':[-90,0,16],'Schräg oben':[-30,28,16.5],'Von oben':[0,88,19],'Isometrie':[45,35,16],'Froschblick':[20,-56,16.5]},
  anleitung:[['Seitenwand',2,[[1,-2.4,0,0],[2,2.4,0,0]]],['Rückwand',1,[[3,0,0,-3.9]]],['Boden',1,[['8 60 61',0,-1.7,0]]],['Fachboden',2,[[9],[10]]],['Deckel',1,[[11,0,1.3,0]]],
    ['Frontrahmen',1,[['4-7',0,0,3.9]]],['Kranz',1,[['12-14',0,2.7,0]]],['Gurtleiste',1,[['15-17',0,0,6.4]]],['Sockelleiste',1,[['18-20',0,-3,0]]],
    ['Friesbrett',1,[[25,0,0,9]]],['Eckklotz',2,[['21 22',0,0,9],['23 24',0,0,9]]],['Zierzapfen',2,[['27 28 62',0,0,9],['30 31 63',0,0,9]]],['Eckleiste',2,[[26,0,0,9],[29,0,0,9]]],
    ['Tür',1,[['32-44',0,0,14.1]]],['Schlossblech',1,[['45-50',0,0,16.9]]],['Kastenschloss',1,[[51,0,0,11.8]]]],
  bau:T=>bauSchrank(T,0)});
MODELLE.push({...M,id:'haengeschrank-offen',name:'Hängeschrank, offen',beschreibung:'Zeichnung des Hängeschranks mit offener Tür und Gewürzen, drehbar',start:'Von links',
  ansichten:{'Von links':[-36,-14,17.8],'Hineinsehen':[-18,8,17.8],'Frontal':[0,0,17.5],'Tür von innen':[-62,4,17.8],'Schräg oben':[-30,28,17.8],'Von rechts unten':[46,-26,17.8],'Isometrie':[-45,35,17.8],'Froschblick':[-20,-56,17.8]},
  bau:T=>bauSchrank(T,1)});
}
