// Wasserspiel mit Kippeimern. Maße aus vier Fotos zurückgerechnet: Rohrpfosten stehen 2 Einheiten von der Mitte.
// y oben, Wasserspiegel bei y=0 (Gruppen um HOCH verschoben, im Code liegt der Flansch bei y=-.72). Pfosten: b vorn (+z), c rechts (+x), d hinten, a links.
(self.MODELLE??=[]).push({id:'wasserspiel',name:'Wasserspiel',beschreibung:'Zeichnung des Wasserspiels mit Kippeimern, drehbar',start:'Von vorne links',format:'lang',
  blatt:(w,h)=>w<h?1.31:1.45,
  ansichten:{'Von vorne links':[-25,-3,13.6],'Von vorne':[-7,0,13.6],'Von vorne rechts':[15,4,13.6],'Von rechts':[105,2,13.6],'Von hinten':[200,10,13.7],'Von links':[-90,0,13.6],'Über Eck':[45,0,13.6],'Isometrie':[-45,35,14.4],'Von oben':[-25,88,11],'Von unten':[-25,-30,13.7]},
  // Jede Halterung bleibt an ihrem Pfosten, die Eimer bleiben in der Mitte
  anleitung:(()=>{const w=2.3,P=[[7,-w,0,0],[8,0,0,w],[9,w,0,0],[10,0,0,-w]],H=['43 46 52 53 60 61','40 41 45 47 49 51 57 59','42 50 55 58 63','44 48 54 56 62 64'],oben=[[-2,7,0],[0,7,2],[2,7,0],[0,7,-2]],unten=[[-1.1,2.58,0],[0,2.58,1.1],[1.1,2.58,0],[0,2.58,-1.1]];
    return[['Kugel mit Antenne',1,[['14-16',0,3.4,0]]],['Oberteil',1,[['11-13 17 18',0,1.8,0]]],['Rohrpfosten',4,P.map(([i,x,y,z],k)=>[i,x,y,z,{p:[unten[k]],still:k>1}])],['Halterung',25,P.map(([,x,y,z],k)=>[H[k],x,y,z,{p:[],still:k>1}])],['Kippeimer',13,Array.from({length:13},(_,i)=>[20+i,0,0,0,{still:i!==3&&i!==12}])],
      ['Querrohr',1,[['70 71',-2.6,-.9,-2.6]]],['Nabe',1,[['2-6']]],['Sockel',1,[[1,0,-1.4,0]]],['Fallrohr',1,[['72 73',0,-1.2,2.2]]],['Zulaufrohr',1,[['74-76',0,-1.2,-3]]]]})(),
  bau(T){
  const {V,lerp,add,box,rohr}=HILFE(T),HOCH=2.5,root=new T.Group(),obj=new T.Group(),env=new T.Group(),Y=V(0,1,0);
  const P={a:V(-2,0,0),b:V(0,0,2),c:V(2,0,0),d:V(0,0,-2)};
  const am=(p,y,r=2)=>P[p].clone().multiplyScalar(r/2).setY(y); // Punkt am Pfosten p in Höhe y
  const stell=(g,p,d)=>{g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,d.clone().normalize()));g.translate(p.x,p.y,p.z);return g};
  const stab=(id,a,b,r,r2=r,seg=32)=>{const d=b.clone().sub(a);return add(obj,id,stell(new T.CylinderGeometry(r2,r,d.length(),seg),a.clone().add(b).multiplyScalar(.5),d))};
  const kugel=(id,p,r)=>{const g=new T.SphereGeometry(r,24,16);g.translate(p.x,p.y,p.z);return add(obj,id,g)};
  const zug=(id,pts,r)=>pts.slice(1).forEach((p,i)=>{stab(id,pts[i],p,r);if(i<pts.length-2)kugel(id,p,r)});
  const dreh=(g,id,prof,p,d=Y,seg=72)=>add(g,id,stell(new T.LatheGeometry(prof.map(q=>new T.Vector2(q[0],q[1])),seg),p,d));
  const scheibe=(id,p,d,r,t)=>dreh(obj,id,[[0,-t/2],[r,-t/2],[r,t/2],[0,t/2]],p,d,48);
  const schrauben=(id,p,d,R,r,t,n)=>{const y=d.clone().normalize(),x=(Math.abs(y.y)>.9?V(1,0,0):V(0,1,0)).cross(y).normalize(),z=x.clone().cross(y);
    for(let i=0;i<n;i++){const w=(i+.5)/n*2*Math.PI,q=p.clone().addScaledVector(x,Math.cos(w)*R).addScaledVector(z,Math.sin(w)*R);stab(id,q.clone().addScaledVector(y,-t/2),q.clone().addScaledVector(y,t/2),r,r,12)}};
  // Offene Haut aus Ringen
  const haut=(g,id,R)=>{const n=R[0].length,pos=[],ix=[];R.forEach(r=>r.forEach(p=>pos.push(p.x,p.y,p.z)));
    for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));q.setIndex(ix);q.computeVertexNormals();return add(g,id,q)};

  // Sockel, Flansch, Nabe
  dreh(obj,1,[[0,-HOCH-.05],[.485,-HOCH-.05],[.485,-.99],[.455,-.94],[0,-.94]],V(0,0,0));
  dreh(obj,2,[[0,-.95],[.27,-.95],[.27,-.8],[0,-.8]],V(0,0,0));
  dreh(obj,3,[[0,-.84],[.43,-.84],[.43,-.745],[0,-.745]],V(0,0,0));dreh(obj,4,[[0,-.725],[.43,-.725],[.43,-.63],[0,-.63]],V(0,0,0));
  dreh(obj,3,[[0,-.75],[.36,-.75],[.36,-.72],[0,-.72]],V(0,0,0));schrauben(5,V(0,-.735,0),Y,.36,.035,.34,12);
  dreh(obj,6,[[0,-.64],[.27,-.64],[.27,-.42],[.24,-.3],[0,-.3]],V(0,0,0));
  // Vier Rohrpfosten: unten aus der Nabe, oben zurück zur oberen Nabe
  const lauf=[[.12,-.5],[.3,-.41],[.6,-.2],[1.1,.08],[1.5,.24],[1.75,.42],[1.92,.7],[1.99,1.05],[2,1.6],[2,3.5],[2,5.4],[2,6.8],[1.98,7.2],[1.89,7.6],[1.7,7.87],[1.4,8.03],[.95,8.25],[.5,8.48],[.25,8.6]];
  'abcd'.split('').forEach((p,i)=>add(obj,7+i,rohr(lauf.map(q=>[am(p,q[1],q[0]),.09]),220,32)));
  // Obere Nabe, Topf, Rahmen und Streben unter der Kugel
  dreh(obj,11,[[0,8.42],[.14,8.43],[.27,8.48],[.35,8.57],[.37,8.68],[.37,8.78],[0,8.78]],V(0,0,0));
  dreh(obj,12,[[0,8.78],[.34,8.78],[.4,9.2],[.46,9.62],[0,9.62]],V(0,0,0));
  box(obj,13,-.4,.4,9.6,9.82,-.4,.4);
  dreh(obj,14,Array.from({length:49},(_,i)=>{const w=-Math.PI/2+i/48*Math.PI/2;return[Math.cos(w)*.906,10.55+Math.sin(w)*.906]}),V(0,0,0),Y,96);
  dreh(obj,15,Array.from({length:49},(_,i)=>{const w=i/48*Math.PI/2;return[Math.cos(w)*.906,10.55+Math.sin(w)*.906]}),V(0,0,0),Y,96);
  stab(16,V(0,11.4,0),V(0,12.58,0),.012,.012,12);
  const eck=(k,r,y)=>{const w=Math.PI/4+k*Math.PI/2;return V(Math.sin(w)*r,y,Math.cos(w)*r)};
  [6.55,7.55,7.1,7.1].forEach((y,k)=>{zug(17,[eck(k,.53,9.75),eck(k,.87,8.5),eck(k,1.28,y)],.042);stab(18,eck(k,.87,8.5),eck(k+1,.87,8.5),.028)});

  // Eimer: Schaufel mit steiler Rückwand und langem Ausguss. Lage [x,y,z, Drehung um y,z,x, ln Länge], 1 = Länge
  const F=[.45,.449,.215,.011,1.0,1.0,2.1,.812],FG=[.378,.522,.231,0,1.1,1.037,2.135,1.0];
  const LAGE={
    y1:[.966,2.516,.850,2.320,.068,-.073,.795],
    r1:[-1.028,2.909,-1.060,-.745,-.045,.053,.759],
    y2:[-.995,3.618,.968,.870,.133,.102,.684],
    y3:[1.467,4.595,1.508,2.381,.035,-.058,.502],
    y4:[-.958,5.530,-.955,5.395,-.259,-.085,.481],
    n1:[.448,4.139,-.344,3.247,-.208,-.149,.476],
    r2:[-1.205,6.923,-1.278,5.519,-.101,-.081,.282],
    r3:[-.894,5.663,.862,.822,-.090,.014,.515],
    r4:[1.378,7.385,-1.350,3.907,-.073,-.022,.337],
    r5:[.525,5.870,-.512,3.901,-.216,.046,.347],
    n2:[.937,6.320,.881,-.780,.010,.042,.343],
    y5:[-1.326,6.903,1.358,.730,-.086,-.093,.313],
    g0:[-.386,1.596,.023,.265,-.167,-.023,1.047]};
  const E={};Object.entries(LAGE).forEach(([k,L],nr)=>{
    const [W,D,cx,tap,pb,ps,pt,e]=k==='g0'?FG:F,n=96,m=28,s=Math.exp(L[6]),M=new T.Matrix4().makeRotationFromEuler(new T.Euler(L[5],L[3],L[4],'YZX')).scale(V(s,s,s)).setPosition(L[0],L[1],L[2]);
    const ort=(x,y,z)=>V(x-.4,y,z).applyMatrix4(M),sg=(v,p)=>Math.sign(v)*Math.abs(v)**p,d=.022/s*1.2;
    const ring=(t,i)=>Array.from({length:n},(_,j)=>{const w=j/n*2*Math.PI,c=Math.cos(w),q=Math.sin(w),X=.5+.5*sg(c,e),Z=W/2*sg(q,e)*(1-tap*X),p=ps+(c>0?pt-ps:pb-ps)*c*c,C=t>=1?0:Math.cos(t*Math.PI/2)**p,S=Math.sin(t*Math.PI/2)**p;
      const k1=i?1-2*d:1,X1=cx+(X-cx)*k1*C;return ort(X1,-(D-(i?d:0))*S,Z*(i?1-2*d/W:1)*C)});
    const id=20+nr,A=[],I=[];for(let t=0;t<=m;t++){A.push(ring(t/m,0));I.push(ring(t/m,1))}
    haut(obj,id,A.slice().reverse());haut(obj,id,I);haut(obj,id,[A[0],I[0]].reverse());
    // Lagerzapfen beidseits; quer zeigt nach außen
    const y=-.12*D,hw=W/2*Math.cos(Math.asin(Math.min(1,.12**(1/ps))))**ps,za=[1,-1].map(v=>({innen:ort(.5,y,v*hw*.94),p:ort(.5,y,v*hw).addScaledVector(V(0,0,v).transformDirection(M),.13),quer:V(0,0,v).transformDirection(M)}));
    za.forEach(z=>stab(id,z.innen,z.p,.055));E[k]={id,ort,za,laengs:V(1,0,0).transformDirection(M)}});
  // Griffrohre an den Rückwänden
  const griff=(k,x,y,z,b,r)=>{const e=E[k],a=e.ort(x,y,z);stab(e.id,a,b,r);const d=b.clone().sub(a).normalize();stab(e.id,b.clone().addScaledVector(d,-.12),b,r*1.35)};
  griff('y5',.05,-.1,0,V(-1.99,6.7,2.06),.05);griff('g0',.03,-.06,0,V(-2.12,1.52,.6),.085);
  for(const k of['r2','r4','r5'])griff(k,.05,-.1,0,E[k].ort(-.2,-.08,0),.045);

  // Halterung: Flansch am Pfosten p in Höhe y, Rohr zum Hebel, Hebel zum Zapfen
  let nr=40;const arm=(k,p,y,via=[],r=.05)=>{const id=nr++,e=E[k],o=am(p,y),z=e.za.slice().sort((a,b)=>a.p.distanceTo(o)-b.p.distanceTo(o))[0],aus=z.p.clone().addScaledVector(z.quer,-.03),dy=y-z.p.y;
    const pts=[o,...via.map(v=>V(...v))];if(Math.abs(dy)>.2&&!via.length)pts.push(aus.clone().setY(y));
    const hebel=pts.length>1&&pts.at(-1).distanceTo(aus)<1.1;if(!hebel)pts.push(aus);zug(id,pts,r);
    const d=pts[1].clone().sub(o),l=d.length();d.normalize();
    // Muffe am Pfosten, Flanschpaar
    stab(id,am(p,y-.14),am(p,y+.14),.118);stab(id,o,o.clone().addScaledVector(d,.2),.075);
    if(l>.55)for(const s of[.24,.31])scheibe(id,o.clone().addScaledVector(d,s),d,.15,.05);
    if(hebel){const a=pts.at(-1),u=aus.clone().sub(a),L=u.length();u.normalize();const q=z.quer.clone().addScaledVector(u,-z.quer.dot(u)).normalize(),g=new T.BoxGeometry(.15,L+.16,.05);
      g.applyMatrix4(new T.Matrix4().makeBasis(u.clone().cross(q),u,q).setPosition(a.clone().add(aus).multiplyScalar(.5)));add(obj,id,g)}};
  arm('g0','b',1.04,[[-.3,1.04,.8]],.085);
  arm('y1','b',2.5,[[.56,2.5,1.5]]);arm('y1','c',2.6);
  arm('r1','a',2.75);arm('r1','d',2.75);
  arm('y2','b',3.2,[[-.55,3.19,1.36]]);arm('y2','a',3.37);
  arm('n1','b',3.96);arm('n1','d',4.06);
  arm('y3','b',4.45,[[.57,4.5,1.4]]);arm('y3','c',4.72);
  arm('r3','b',4.9,[[-.55,4.9,1.4]]);arm('r3','a',5.03,[[-1.42,4.85,.62]]);
  arm('y4','a',5.3);arm('y4','d',5.26);
  arm('r5','c',5.67);arm('r5','d',5.84);
  arm('n2','b',5.95);arm('n2','c',6.2);
  arm('y5','b',6.27,[[-.19,6.39,1.83],[-.67,6.67,2.1]],.04);arm('y5','a',6.95);
  arm('r2','a',6.64);arm('r2','d',6.4);
  arm('r4','c',7.2);arm('r4','d',7.2);
  // Querrohr mit Anschlag für den großen Eimer
  stab(70,am('a',1.1),am('d',1.1),.075);for(const p of['a','d']){stab(70,am(p,.96),am(p,1.24),.125);const o=am(p,1.1),d=P[p==='a'?'d':'a'].clone().sub(P[p]).normalize();for(const s of[.24,.31])scheibe(70,o.clone().addScaledVector(d,s),d,.17,.05)}
  {const g=new T.BoxGeometry(.5,.24,.05);g.translate(-1.68,1.24,.1);add(obj,71,g)}
  // Edelstahl-Fallrohr am vorderen Pfosten, Zulauf mit Bogen und Kunststoffrohr am hinteren
  stab(72,V(0,.02,.9),V(0,-.34,.9),.1);stab(73,V(0,-.34,.9),V(0,-HOCH-.05,.9),.072);
  zug(74,[am('d',0,.93),am('d',-.55,.93),am('d',-.98,.61)],.075);stab(74,am('d',-.1,.93),am('d',-.3,.93),.1);stab(74,am('d',-.42,.93),am('d',-.56,.93),.095);
  stab(75,am('d',-1.0,.6),am('d',-1.16,.6),.115);stab(76,am('d',-1.14,.6),am('d',-HOCH-.05,.6),.09);

  // Becken: Wasserfläche und Einfassung, Umriss aus den Fotos, im eigenen Winkel zum Rohrgestell
  const U=[[-.75,-3.5],[-.75,-8.3],[8,-8.3],[8,1.9],[4.1,1.9],[4.1,5],[-6.9,5],[-6.9,-3.5]].map(([a,b])=>[a*.81-b*.586,a*.586+b*.81]),flach=(pts,y0,y1,loch)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])));if(loch)s.holes.push(new T.Path(loch.map(p=>new T.Vector2(p[0],-p[1]))));const g=new T.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y0,0);return g};
  // Umriss parallel nach außen
  const aussen=(Q,w)=>Q.map((p,i)=>{const a=Q.at(i-1),b=Q[(i+1)%Q.length],n=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y);return[y/l,-x/l]},A=n(a,p),B=n(p,b),k=1+A[0]*B[0]+A[1]*B[1];return[p[0]+(A[0]+B[0])/k*w,p[1]+(A[1]+B[1])/k*w]});
  const fl=U.reduce((s,p,i)=>{const q=U[(i+1)%U.length];return s+p[0]*q[1]-q[0]*p[1]},0),R=fl>0?U:U.slice().reverse();
  add(env,100,flach(R,-HOCH-.1,-HOCH));add(env,101,flach(aussen(R,.8),-HOCH-.1,-HOCH+.4,R));
  obj.position.y=env.position.y=HOCH;root.add(obj,env);root.updateMatrixWorld(true);
  return{titel:'Wasserspiel',datei:'wasserspiel',groesse:16,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.3,root,axes:[[V(0,-.6,0),V(0,14.75,0)]]}}});
