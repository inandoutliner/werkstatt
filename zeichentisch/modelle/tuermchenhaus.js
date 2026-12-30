// Haus mit Türmchen: weißes Holzhäuschen mit rotem Walmdach und Bank-Nische. Maße aus vier Fotos zurückgerechnet.
// 1 Einheit = 1/9 der Hausbreite. x längs (0 bis 9), y oben (Boden bei 0), Front mit Nische bei z=0, Rückwand bei z=-5.91.
(self.MODELLE??=[]).push({id:'tuermchenhaus',name:'Haus mit Türmchen',beschreibung:'Zeichnung des Holzhäuschens mit Türmchen, drehbar',start:'Bank und rechte Seite',format:'quer',
  blatt:(w,h)=>w<h?1.12*h/w:w>h?1.1:1.12,
  ansichten:{'Bank und rechte Seite':[43,4,18],'Bank und linke Seite':[-42,4,18],'Frontal':[0,3,16.4],'Rückseite rechts':[137,20,19],'Rückseite links':[-138,21,19],'Rückseite':[180,3,16.4],'Rechte Seite':[90,3,16.4],'Linke Seite':[-90,3,16.4],'Von oben':[0,88,14],'Isometrie':[45,35,19.5],'In die Nische':[14,-3,16.4]},
  roentgenGrob:1,bauBlick:[43,14],
  anleitung:[['Haus',1,[['1-9 12-21 26-29']]],['Bank',1,[['22-25',0,-.3,4.4,{p:[[1,.6,-1.6],[8,.6,-1.6]]}]]],['Stütze',1,[['10 11',0,0,2]]],['Dachrinne',1,[['35-37',0,1.5,0,{p:[[-.7,3.9,.7],[9.7,3.9,.7],[9.7,3.9,-6.6]]}]]],['Dach',1,[['34 38-44',0,3.2,0,{p:[[-.7,3.9,.7],[9.7,3.9,.7],[9.7,3.9,-6.6]]}]]],['Türmchen',1,[['55-65',0,4.4,0]]],['Turmdach',1,[['66-73',0,5.9,0]]],
    ['Solarplatte',1,[['45-48',-.6,5.2,0]]],['Lüftungsrohr',4,[[49,-.8,4.7,0,{still:1}],[50,0,4.7,0,{still:1}],[51,.6,4.6,0],[52,0,4.7,-.8,{still:1}]]],['Fallrohr',2,[['53 54',-1.6,.3,1,{wo:c=>c.x<5}],['53 54',1.9,.3,-.6]]],['Rankgitter',1,[['30-33',0,0,-4,{p:[[3,3,-6],[6.6,3,-6]]}]]]],
  bau(T){
  const {V,add,box,loft}=HILFE(T),PI=Math.PI,root=new T.Group(),obj=new T.Group(),env=new T.Group();
  const W=9,D=5.913,C=-D/2,B0=.17,B1=3.74,ZR=-1.93,WD=.15; // Breite, Tiefe, Mitte, Wandunterkante, Wandoberkante, Nischenrückwand, Wanddicke
  // Fläche aus Vierecken [a,b,c,d]
  const flaeche=(id,qs,o)=>{const p=[],ix=[];qs.forEach(q=>{const n=p.length/3;q.forEach(v=>p.push(v.x,v.y,v.z));ix.push(n,n+1,n+2);if(q.length>3)ix.push(n,n+2,n+3)});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return add(obj,id,g,o)};
  const stab=(id,a,b,w,d,q,o)=>{const y=b.clone().sub(a),L=y.length();y.normalize();const z=q.clone().cross(y).normalize(),x=y.clone().cross(z);
    const m=add(obj,id,new T.BoxGeometry(w,L,d),o);m.applyMatrix4(new T.Matrix4().makeBasis(x,y,z).setPosition(a.clone().add(b).multiplyScalar(.5)));return m};
  const drehteil=(id,pts,x,y,z,n=48,o)=>{const g=new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r,h)),n);g.translate(x,y,z);return add(obj,id,g,o)};
  // Rohr mit runden Bögen
  const rohr=(id,pts,r)=>{const k=new T.CurvePath();let p=pts[0];for(let i=1;i<pts.length-1;i++){const e=r*2,A=pts[i].clone().add(p.clone().sub(pts[i]).setLength(e)),B=pts[i].clone().add(pts[i+1].clone().sub(pts[i]).setLength(e));k.add(new T.LineCurve3(p,A));k.add(new T.QuadraticBezierCurve3(A,pts[i],B));p=B}
    k.add(new T.LineCurve3(p,pts[pts.length-1]));add(obj,id,new T.TubeGeometry(k,140,r,40))};

  // Die vier Seiten: s(u,y,a) mit u längs der Wand, a = Abstand nach außen
  const S={v:(u,y,a)=>V(u,y,a),h:(u,y,a)=>V(u,y,-D-a),r:(u,y,a)=>V(W+a,y,-u),l:(u,y,a)=>V(-a,y,-u)};
  // Stülpschalung, Bretter schräg überlappend; e0/e1 = 1 zieht das Ende auf Gehrung über die Hausecke
  const TB=.1623,schalung=(s,u0,u1,y0,y1,e0=0,e1=0)=>{const f=S[s];
    for(let i=0;i<22;i++){const o=B0+i*TB,a=Math.max(y0,o),b=Math.min(y1,o+TB);if(b-a<.01)continue;
      const w=y=>.05-.042*(y-o)/TB,p=(u,e,y,t)=>f(u+e*t,y,t),wa=w(a),wb=w(b);
      flaeche(1+i%2,[[p(u0,-e0,a,wa),p(u1,e1,a,wa),p(u1,e1,b,wb),p(u0,-e0,b,wb)],[p(u0,-e0,a,wa),p(u1,e1,a,wa),p(u1,0,a,0),p(u0,0,a,0)],
        [p(u0,-e0,a,wa),p(u0,-e0,b,wb),p(u0,0,b,0),p(u0,0,a,0)],[p(u1,e1,a,wa),p(u1,e1,b,wb),p(u1,0,b,0),p(u1,0,a,0)]])}};
  const leiste=(id,s,u0,u1,y0,y1,a0,a1,o)=>{const p=S[s](u0,y0,a0),q=S[s](u1,y1,a1);return box(obj,id,Math.min(p.x,q.x),Math.max(p.x,q.x),y0,y1,Math.min(p.z,q.z),Math.max(p.z,q.z),o)};

  // Sockel und Kern, seitlich je eine Türöffnung zu den Toiletten
  const T0=2.2,T1=2.93,TH=3.05,TT=1.3; // Tür: Anfang, Ende, Höhe, Tiefe des sichtbaren Raums
  for(const [x0,x1] of [[-.04,WD],[W-WD,W+.04]])box(obj,3,x0,x1,0,B0,-T0,.04);
  box(obj,3,-.04,W+.04,0,B0,-D-.04,-T1);box(obj,3,TT,W-TT,0,B0,-T1,ZR-.04);
  box(obj,4,TT,W-TT,B0,B1,-D,ZR-.04);
  for(const [x0,x1] of [[0,TT],[W-TT,W]]){box(obj,4,x0,x1,B0,B1,-D,-T1);box(obj,4,x0,x1,TH,B1,-T1,ZR-.04);box(obj,4,x0,x1,0,TH,-T0,ZR-.04);box(obj,5,x0,x1,0,.05,-T1,-T0)}
  for(const [a,b] of [[TT-.02,TT],[W-TT,W-TT+.02]])box(obj,6,a,b,.05,TH,-T1,-T0,{glass:1});
  // Seitenwände der Nische
  box(obj,4,0,WD,B0,B1,ZR-.04,-.02);box(obj,4,W-WD,W,B0,B1,ZR-.04,-.02);

  // Front: Schalung neben der Nische, Eckleisten mit Laibung, Sturzfeld
  const A0=.36,A1=.56,LU=3.46;
  schalung('v',0,A0,B0,B1,1,0);schalung('v',W-A0,W,B0,B1,0,1);
  for(const s of [0,1]){const m=(a,b)=>s?[W-b,W-a]:[a,b];
    box(obj,7,...m(A0,A1),.1,B1,-.24,.07);box(obj,4,...m(WD,A0),0,B1,-.24,-.01)}
  for(let i=0;i<3;i++)box(obj,8+i%2,A1,W-A1,LU+(i?.13+(i-1)*.08:0),i===2?B1:LU+.13+i*.08,-.12,.03-i*.008);
  for(const x of [3.29,6.75])box(obj,7,x,x+.17,LU+.13,B1,-.1,.07);
  box(obj,10,4.1,4.34,.09,LU,-.34,-.1);box(obj,11,4.16,4.28,.04,.09,-.28,-.16);

  // Nische: Boden, Betonkante, senkrechte Nutbretter, Fenster, Schild
  box(obj,12,WD,W-WD,0,.04,ZR-.04,.02);
  box(obj,3,WD,W-WD,.04,.14,ZR,ZR+.03);for(const [a,b] of [[WD,WD+.03],[W-WD-.03,W-WD]])box(obj,3,a,b,.04,.14,ZR,-.24);
  const YC=3.13,nb=50,bw=(W-2*WD)/nb;for(let i=0;i<nb;i++)box(obj,13+i%2,WD+i*bw,WD+(i+1)*bw,.14,YC,ZR-.04,ZR);
  const ns=10,sw=(-.24-ZR)/ns;for(let i=0;i<ns;i++)for(const [a,b] of [[WD,WD+.015],[W-WD-.015,W-WD]])box(obj,13+i%2,a,b,.14,YC,ZR+i*sw,ZR+(i+1)*sw);
  box(obj,15,WD,W-WD,YC,YC+.07,ZR-.04,ZR+.045);for(const [a,b] of [[WD,WD+.045],[W-WD-.045,W-WD]])box(obj,15,a,b,YC,YC+.07,ZR,-.24);
  for(const [a,b] of [[2.23,4.03],[4.58,6.2]]){box(obj,16,a,b,3.2,3.66,ZR-.06,ZR-.01,{glass:1});for(const x of [a-.12,b])box(obj,17,x,x+.12,3.2,B1,ZR-.04,ZR+.03);box(obj,17,a,b,3.66,B1,ZR-.04,ZR+.03)}
  const bild=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';f(x);const m=new T.CanvasTexture(c);m.anisotropy=8;return m};
  const tafel=(id,x0,x1,y0,y1,z,map)=>{const g=new T.PlaneGeometry(x1-x0,y1-y0);g.translate((x0+x1)/2,(y0+y1)/2,z);add(obj,id,g,{map})};
  box(obj,18,5.6,6.5,2.49,3.08,ZR,ZR+.025);
  tafel(19,5.61,6.49,2.5,3.07,ZR+.03,bild(1056,684,x=>[['EQUIPMENT FOR USE',118,96],['BY CHILDREN',232,96],['14 YEARS AND UNDER',346,96],['IN THE EVENT OF',452,68],['DAMAGE OR ACCIDENT',540,68]].forEach(([t,y,s])=>{x.font=`600 ${s}px "Arial Narrow",Arial,sans-serif`;x.fillText(t,528,y,970)})));
  // WC-Schilder: links Männer, rechts Frauen
  for(const [f,a] of [[0,.39],[1,W-.54]])tafel(20+f,a,a+.15,3,3.2,.075,bild(300,400,x=>{x.beginPath();x.arc(150,62,30,0,7);x.fill();
    if(f){x.beginPath();x.moveTo(120,105);x.lineTo(180,105);x.lineTo(222,250);x.lineTo(78,250);x.fill()}else x.fillRect(105,105,90,150);x.fillRect(118,240,26,120);x.fillRect(156,240,26,120)}));
  // Bank: drei Bretter, Vorderkante, Streben
  for(let i=0;i<3;i++)box(obj,22+i%2,WD,W-WD,.63,.69,ZR+.02+i*.19,ZR+.2+i*.19);
  box(obj,24,WD+.02,W-WD-.02,.55,.63,ZR+.42,ZR+.5);
  for(const x of [.65,2.4,4.1,6.08,7.9]){box(obj,25,x-.05,x+.05,.13,.63,ZR,ZR+.09);box(obj,25,x-.05,x+.05,.56,.63,ZR,ZR+.5);stab(25,V(x,.2,ZR+.05),V(x,.58,ZR+.46),.09,.07,V(1,0,0))}

  // Seitenwände: Schalung, Türrahmen, Bretterfeld neben der Tür
  for(const s of ['r','l']){
    schalung(s,0,T0-.18,B0,B1,1,0);schalung(s,T0-.18,3.45,TH+.18,B1);schalung(s,3.45,3.66,B0,B1);schalung(s,3.86,D,B0,B1,0,1);
    leiste(7,s,T0-.18,T0,.05,B1,-.1,.08);leiste(7,s,T0,3.45,TH,TH+.18,-.1,.07);leiste(7,s,3.66,3.86,.05,B1,-.02,.08);
    for(let i=0;i<4;i++)leiste(26+i%2,s,T1+i*.13,T1+(i+1)*.13,.12,TH,-.1,.03+(i%2)*.02)}

  // Rückwand mit Lüftungsgitter und Rankgitter
  schalung('h',0,6.68,B0,B1,1,0);schalung('h',7.45,W,B0,B1,0,1);schalung('h',6.68,7.45,B0,2.9);
  leiste(7,'h',6.68,6.8,2.98,B1,-.02,.08);leiste(7,'h',7.33,7.45,2.98,B1,-.02,.08);leiste(7,'h',6.62,7.51,2.9,2.98,-.02,.13);
  for(let i=0;i<5;i++){const y=2.98+i*.152,f=S.h;flaeche(28+i%2,[[f(6.8,y,.07),f(7.33,y,.07),f(7.33,y+.15,-.01),f(6.8,y+.15,-.01)]])}
  const G0=2.93,G1=6.69,H0=.12,H1=3.5;
  for(const u of [G0,G1-.17])leiste(30,'h',u,u+.17,.02,H1,.06,.26,{wood:1});
  leiste(31,'h',G0+.17,G1-.17,H0,H0+.12,.08,.24,{wood:1});leiste(31,'h',G0+.17,G1-.17,H1-.12,H1,.08,.24,{wood:1});
  for(let i=0,n=11;i<n;i++){const u=G0+.17+(i+.5)*(G1-G0-.34)/n;leiste(32,'h',u-.055,u+.055,H0+.12,H1-.12,.12,.145)}
  for(let i=0,n=10;i<n;i++){const y=H0+.12+(i+.5)*(H1-H0-.24)/n;leiste(33,'h',G0+.17,G1-.17,y-.055,y+.055,.15,.175)}

  // Dach: Untersicht, Rinne, Wellblech, Gratkappen
  const E=.78,YE=3.95,YF=6.092,RX=2.829,SF=(YF-YE)/(D/2+E),SS=(YF-YE)/(RX+E),P1=V(RX,YF,C),P2=V(W-RX,YF,C);
  const ring=(o,y)=>[V(-o,y,o),V(W+o,y,o),V(W+o,y,-D-o),V(-o,y,-D-o)];
  flaeche(34,[ring(E,B1)]);
  {const R=[[-.02,B1],[E,B1],[E,3.8],[E,3.92],[-.02,3.92]].slice(1,4);const q=[];for(let i=0;i<R.length-1;i++){const a=ring(...R[i]),b=ring(...R[i+1]);for(let k=0;k<4;k++)q.push([a[k],a[(k+1)%4],b[(k+1)%4],b[k]])}flaeche(35,q)}
  {const R=[[.75,3.79],[.82,3.79],[.86,3.83],[.86,3.9],[.89,3.92],[.89,3.975],[.86,3.975],[.86,3.93],[.77,3.93]];for(let i=0;i<R.length-1;i++){const a=ring(...R[i]),b=ring(...R[i+1]),q=[];for(let k=0;k<4;k++)q.push([a[k],a[(k+1)%4],b[(k+1)%4],b[k]]);flaeche(i<3?36:37,q)}}
  // Wellen laufen vom First zur Traufe; am Grat schräg abgeschnitten
  const wellen=(L,n,oben,pkt)=>{const w=L/n,m=10;for(let i=0;i<n;i++){const q=[];for(let j=0;j<m;j++){const u=[i+j/m,i+(j+1)/m].map(t=>t*w),h=[j/m,(j+1)/m].map(t=>.012+.042*Math.sin(t*PI));
      q.push([pkt(u[0],0,h[0]),pkt(u[1],0,h[1]),pkt(u[1],oben(u[1]),h[1]),pkt(u[0],oben(u[0]),h[0])])}flaeche(38+i%2,q)}};
  const LX=W+2*E,LZ=D+2*E;
  for(const s of [0,1])wellen(LX,48,u=>Math.min(1,u/(RX+E),(LX-u)/(RX+E)),(u,t,h)=>V(-E+u,YE+t*(YF-YE)+h,s?-D-E+t*LZ/2:E-t*LZ/2));
  for(const s of [0,1])wellen(LZ,34,u=>Math.min(1,u/(LZ/2),(LZ-u)/(LZ/2)),(u,t,h)=>V(s?W+E-t*(RX+E):-E+t*(RX+E),YE+t*(YF-YE)+h,E-u));
  // Kappe über einer Kante a-b, na/nb = waagerechte Richtungen in die beiden Dachflächen mit Gefälle
  const kappe=(id,a,b,da,db)=>{const r=.2,h=.085,t=V(0,h+.03,0),k=(p,d)=>p.clone().addScaledVector(d,r).add(V(0,h-.02,0)),q=[];
    for(const d of [da,db]){q.push([a.clone().add(t),b.clone().add(t),k(b,d),k(a,d)]);const u=V(0,-.07,0);q.push([k(a,d),k(b,d),k(b,d).add(u),k(a,d).add(u)])}
    flaeche(id,q);flaeche(id,[[k(a,da),a.clone().add(t),k(a,db),a.clone()]])};
  const fv=V(0,-SF,1).normalize(),fh=V(0,-SF,-1).normalize(),fr=V(1,-SS,0).normalize(),fl=V(-1,-SS,0).normalize();
  const quer=(d,g)=>d.clone().addScaledVector(g,-d.dot(g)).normalize(); // Anteil quer zum Grat
  for(const [i,o,p,d,e] of [[40,V(-E,YE,E),P1,fv,fl],[41,V(W+E,YE,E),P2,fv,fr],[42,V(W+E,YE,-D-E),P2,fh,fr],[43,V(-E,YE,-D-E),P1,fh,fl]]){const g=p.clone().sub(o).normalize();kappe(i,o,p,quer(d,g),quer(e,g))}
  kappe(44,P1,P2,fv,fh);

  // Aufbauten: Solarplatte links, Lüftungsrohre, Kappen
  const yl=x=>YE+SS*(x+E),yh=z=>YE+SF*(z+D+E);
  {const f=(x,z,h)=>V(x,yl(x)+h,z),X=[.03,1.88],Z=[-3.5,-2.3],h=.17;stab(45,f(X[0],(Z[0]+Z[1])/2,h-.03),f(X[1],(Z[0]+Z[1])/2,h-.03),Z[1]-Z[0],.06,V(0,0,1));
    const n=9,m=5,q=[[],[]],g=.05,dx=(X[1]-X[0]-2*g)/n,dz=(Z[1]-Z[0]-2*g)/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=X[0]+g+i*dx,z=Z[0]+g+j*dz;q[(i+j)%2].push([f(x,z,h+.008),f(x+dx,z,h+.008),f(x+dx,z+dz,h+.008),f(x,z+dz,h+.008)])}
    q.forEach((a,i)=>flaeche(46+i,a));for(const x of [.4,1.5])for(const z of [-3.3,-2.5])box(obj,48,x-.04,x+.04,yl(x)-.02,yl(x)+h-.04,z-.04,z+.04)}
  drehteil(49,[[0,0],[.13,0],[.13,.08],[.09,.1],[.09,.2],[.07,.24],[0,.25]],-.14,yl(-.14),-4.21);
  drehteil(50,[[0,0],[.12,0],[.12,.09],[.08,.11],[.05,.11],[0,.11]],.51,yh(-6.05),-6.05);
  drehteil(51,[[0,-.1],[.14,-.1],[.14,.1],[.085,.13],[.085,.78],[.065,.78],[.065,.7],[0,.7]],9.16,YE+SS*(W+E-9.16),-5.62);
  drehteil(52,[[0,-.1],[.13,-.1],[.13,.09],[.07,.12],[.07,.62],[.05,.62],[.05,.55],[0,.55]],4.67,yh(-5.93),-5.93);
  // Fallrohre
  rohr(53,[V(.17,3.82,.79),V(.17,3.6,.79),V(.17,3.5,.13),V(.17,.06,.13)],.066);drehteil(54,[[.066,0],[.085,0],[.085,.3],[.066,.3]],.17,.02,.13);
  rohr(53,[V(9.8,3.82,-5.6),V(9.8,3.68,-5.6),V(9.13,3.55,-5.6),V(9.13,.04,-5.6)],.072);drehteil(54,[[.072,0],[.1,0],[.1,.12],[.072,.12]],9.13,2.56,-5.6);

  // Türmchen
  const tx=4.492,q4=(id,rs,o)=>{const p=[];for(let i=0;i<rs.length-1;i++){const [r,y]=rs[i],[s,z]=rs[i+1],a=[[-1,1],[1,1],[1,-1],[-1,-1]];for(let k=0;k<4;k++){const l=(k+1)%4;p.push([V(tx+a[k][0]*r,y,C+a[k][1]*r),V(tx+a[l][0]*r,y,C+a[l][1]*r),V(tx+a[l][0]*s,z,C+a[l][1]*s),V(tx+a[k][0]*s,z,C+a[k][1]*s)])}}flaeche(id,p,o)};
  const R4=[(x,y,a)=>V(tx+x,y,C+a),(x,y,a)=>V(tx+a,y,C-x),(x,y,a)=>V(tx-x,y,C-a),(x,y,a)=>V(tx-a,y,C+x)];
  // Blechkragen auf dem Dach
  for(const s of [1,-1]){const p=(x,d)=>V(tx+x,YF-SF*d+.075,C+s*d);flaeche(55,[[p(-.68,.1),p(.68,.1),p(.68,.86),p(-.68,.86)]])}
  q4(56,[[.435,5.6],[.435,6.27]]);q4(57,[[.435,6.27],[.485,6.29],[.485,6.34],[.44,6.37],[.411,6.37]]);
  const PA=.268,PY0=6.49,PY1=7.455,sh=.411;
  // Schaft: Eckpfosten, Riegel, rote Füllung mit Schildform
  const platte=(r,pts,a0,a1,id)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:a1-a0,bevelEnabled:false,curveSegments:24});
    const f=R4[r],o=f(0,0,0),ex=f(1,0,0).sub(o),ey=V(0,1,0),ez=f(0,0,1).sub(o);g.applyMatrix4(new T.Matrix4().makeBasis(ex,ey,ez).setPosition(f(0,0,a0)));add(obj,id,g)};
  const eck=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const schild=[[-.21,PY1-.05],[-.21,6.76],[-.175,6.74],[-.165,6.69]];for(let i=1;i<20;i++){const a=PI+i/20*PI;schild.push([.16*Math.cos(a),6.69+.15*Math.sin(a)])}schild.push([.165,6.69],[.175,6.74],[.21,6.76],[.21,PY1-.05]);
  const fluegel=s=>{const p=[[.07,5.99],[.4,5.99],[.34,6.05],[.24,6.14],[.14,6.215],[.1,6.215],[.085,6.17],[.09,6.1]].map(([x,y])=>[s*x,y]);return s<0?p.reverse():p};
  for(let r=0;r<4;r++){
    platte(r,eck(-PA,PA,PY0,PY1),.3,sh-.035,58);platte(r,schild,sh-.036,sh-.02,59);
    for(const s of [-1,1])platte(r,s<0?eck(-sh,-PA,6.37,7.58):eck(PA,sh,6.37,7.58),sh-.13,sh,60);
    platte(r,eck(-PA,PA,6.37,PY0),.3,sh,60);platte(r,eck(-PA,PA,PY1,7.58),.3,sh,60);
    for(let i=0;i<7;i++){const x=-.36+i*.12;platte(r,eck(x-.03,x+.03,7.49,7.56),sh,sh+.04,62)}
    if(r%2===0){platte(r,fluegel(1),.435,.455,63);platte(r,fluegel(-1),.435,.455,63);
      {const p=R4[r](0,0,.45),g=new T.LatheGeometry([[0,5.98],[.018,5.99],[.03,6.03],[.048,6.08],[.044,6.12],[.025,6.14],[.02,6.17],[0,6.2]].map(a=>new T.Vector2(...a)),40);g.translate(p.x,0,p.z);add(obj,64,g)}}
    else for(const s of [-1,1]){const y=YF+.1,p=[[0,y],[s*.435,y-SF*.435],[s*.435,y+.1-SF*.435],[0,y+.1]];platte(r,s<0?p.reverse():p,.435,.46,65)}}
  // Turmdach: Schindelreihen, Gratbleche, Spitze
  flaeche(66,[[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>V(tx+a*.6,7.57,C+b*.6))]);q4(67,[[.6,7.57],[.61,7.61]]);
  const n=6,Y0=7.6,Y1=8.264,rr=.635;
  for(let i=0;i<n;i++){const a=rr*(1-i/n),b=rr*(1-(i+1)/n)+.004,y=Y0+(Y1-Y0)*i/n,z=y+(Y1-Y0)/n,k=Math.max(2,Math.round(a*2/.17)),off=i%2*.5;
    for(let r=0;r<4;r++)for(let j=-1;j<k+1;j++){const t0=Math.max(0,(j+off)/k),t1=Math.min(1,(j+1+off)/k);if(t1-t0<.01)continue;
      const f=(t,w,yy,l)=>R4[r]((t*2-1)*w,yy+l,w),u=a*2*t0-a,v=a*2*t1-a,cl=(x,w)=>Math.min(w,Math.max(-w,x)),g=(x,w,yy)=>R4[r](cl(x,w),yy,w);
      flaeche(68+(j+2)%2+2*(i%2),[[g(u,a,y+.03),g(v,a,y+.03),g(v,b,z+.006),g(u,b,z+.006)],[g(u,a,y),g(v,a,y),g(v,a,y+.03),g(u,a,y+.03)]],{can:0})}}
  for(const [a,b] of [[1,1],[1,-1],[-1,-1],[-1,1]]){const e=r=>V(tx+a*r,Y0+(Y1-Y0)*(1-r/rr)+.045,C+b*r);stab(72,e(.64),e(.03),.07,.02,V(b,0,-a).normalize())}
  drehteil(73,[[0,0],[.075,0],[.07,.05],[.05,.12],[.045,.2],[.06,.23],[.045,.26],[.04,.3],[.075,.35],[.08,.4],[.05,.46],[.03,.5],[.035,.53],[.015,.58],[0,.6]].map(([r,y])=>[r,y]),tx,8.2,C);

  root.add(obj);box(env,100,-2,11,-.12,-.002,-7.9,2.6);root.add(env);root.updateMatrixWorld(true);
  return{titel:'Haus mit Türmchen',schluessel:'tuermchenhaus-v1',datei:'haus-mit-tuermchen',groesse:12,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.1,root,
    axes:[[V(tx,-.2,C),V(tx,9.1,C)]]};
}});
