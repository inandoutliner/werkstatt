// Gartenpavillon. Maße aus drei Fotos zurückgerechnet, 1 Einheit = 1/9 des Abstands vom ersten zum letzten Holzpfosten.
// x längs (Tank links bei x=0), y oben (Deck bei y=0), +z zur Straße, -z zum Garten.
(self.MODELLE??=[]).push({id:'gartenpavillon',name:'Gartenpavillon',beschreibung:'Zeichnung des Gartenpavillons, drehbar',start:'Von der Tankseite',format:'quer',
  blatt:(w,h)=>w<h?1.1*h/w:w>h?.9:1.05, // Zoomfaktor je Blattformat
  ansichten:{'Von der Tankseite':[-37,3,16],'Straßenseite':[9,8,16.2],'Von der Stirnseite':[72,5,17],'Vom Garten':[148,12,16.5],'Frontal':[0,0,16],'Rechte Seite':[90,0,15],'Linke Seite':[-90,0,15],'Rückseite':[180,0,16.8],'Von oben':[0,88,18.5],'Isometrie':[45,35,19],'Unters Dach':[52,-6,15.5]}, // Winkel links/rechts, oben/unten, Bildgröße
  roentgenGrob:1,bauBlick:[-37,18],
  anleitung:[['Wellblechdach',1,[['26-29',0,5.6,0,{p:[[-.5,4.4,1],[9.4,4.4,1],[-.5,4.9,-3],[9.4,4.9,-3]]}]]],['Dachrahmen',1,[['21-25',0,4.2,0,{p:[]}]]],['Doppelzange',4,[['12-19 36',0,2.6,0,{p:[[0,3.9,1],[3.06,3.9,1],[5.95,3.9,1],[9,3.9,1],[0,4.9,-5.3],[3.06,4.9,-5.3],[5.95,4.6,-3.9],[9,4.6,-3.9]]}]]],['Querbalken',3,[[20,0,1.2,0,{p:[[1.66,4,.4],[4.49,4,.4],[7.47,4,.4]]}]]],
    ['Holzpfosten',7,[['1-7']]],['Stahlrohr',4,[['8-11']]],['Lattenfeld',6,[['30-35',0,0,2.4,{p:[[.8,1.8,.1],[2.4,2,.1],[3.8,1.8,.1],[5.2,3,.1],[6.7,1.8,.1],[8.2,2,.1]]}]]],['Deckfeld',6,[['50-75',0,-1.7,0,{p:[[0,0,0],[3.06,0,0],[5.95,0,0],[9,0,0]]}]]],['Regentank',1,[['37-44',-2,0,0]]]],
  bau(T){
  const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,P=a=>a.map(([r,y])=>new T.Vector2(r,y));
  const root=new T.Group(),obj=new T.Group(),env=new T.Group();
  const add=(g,id,geo,o={})=>{const m=new T.Mesh(geo);m.userData={id,wood:0,map:null,glass:0,can:0,...o};g.add(m);return m};
  const box=(g,id,x0,x1,y0,y1,z0,z1,o)=>{const b=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);b.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return add(g,id,b,o)};
  // Balken von a nach b: Breite w quer (entlang q), Dicke d. Maserung läuft längs.
  const stab=(g,id,a,b,w,d,q=V(1,0,0),o={wood:1})=>{const y=b.clone().sub(a),L=y.length();y.normalize();const z=q.clone().cross(y).normalize(),x=y.clone().cross(z);
    const m=add(g,id,new T.BoxGeometry(w,L,d),o);m.applyMatrix4(new T.Matrix4().makeBasis(x,y,z).setPosition(a.clone().add(b).multiplyScalar(.5)));return m};
  const rohr=(id,pts,r,o)=>{const c=new T.CurvePath();for(let i=0;i<pts.length-1;i++)c.add(new T.LineCurve3(pts[i],pts[i+1]));
    // Ecken gerundet
    const k=new T.CurvePath();let p=pts[0];for(let i=1;i<pts.length-1;i++){const A=pts[i].clone().add(p.clone().sub(pts[i]).setLength(r*1.6)),B=pts[i].clone().add(pts[i+1].clone().sub(pts[i]).setLength(r*1.6));k.add(new T.LineCurve3(p,A));k.add(new T.QuadraticBezierCurve3(A,pts[i],B));p=B}
    k.add(new T.LineCurve3(p,pts[pts.length-1]));add(obj,id,new T.TubeGeometry(k,160,r,40),o)
    for(const e of [0,pts.length-1]){const n=pts[e?e-1:1].clone().sub(pts[e]).normalize().negate(),g=new T.CircleGeometry(r,40);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),n));g.translate(...pts[e]);add(obj,id,g,o)}};

  const X=[0,1.656,3.061,4.488,5.954,7.467,9],W=.144,D=.281,LP=.082,LR=-.088; // Pfosten kippen zur Straße, Rohre zum Garten
  const yb=z=>4.08-.158*z,yr=z=>4.46-.158*z,HB=.317,TB=.094,GR=-.3;
  // Holzpfosten
  X.forEach((x,i)=>{const t=i%2?3.83:4.14;stab(obj,1+i,V(x,0,0),V(x,t,LP*t),W,D)});
  // Stahlrohre und Doppelzangen
  [[0,-5.975,-4.946,5.41],[2,-6.095,-4.932,5.4],[4,-4.569,-3.466,5.5],[6,-4.548,-3.504,5.59]].forEach(([i,zr,zp,t],k)=>{
    const x=X[i],y0=i===6?GR:0,g=new T.LatheGeometry(P([[0,0],[.094,0],[.094,t-y0],[.08,t-y0+.02],[0,t-y0+.02]]),40);
    g.applyMatrix4(new T.Matrix4().makeShear(0,0,0,LR,0,0));g.translate(x,y0,zp+LR*y0);
    {const p=g.attributes.position;for(let n=0;n<p.count;n++)p.setZ(n,zp+LR*p.getY(n)+(p.getZ(n)-zp-LR*p.getY(n)))}
    g.computeVertexNormals();add(obj,8+k,g,{can:1});
    for(const s of [-1,1]){const bx=x+s*(W/2+TB/2);stab(obj,12+k*2+(s+1)/2,V(bx,yb(1.543),1.543),V(bx,yb(zr),zr),TB,HB);
      const fx=x+s*(W/2+TB+.012),zb=.328,zq=zp+LR*yb(zp-.4);
      for(const [z,rot] of [[zb,0],[zq,PI/4]])for(const u of [-.075,.075]){const b=new T.BoxGeometry(.024,.085,.085);b.rotateX(rot);b.translate(fx,yb(z)+u,z);add(obj,36,b,{can:1})}}});
  // Rähm über den Pfosten, zwischen den Zangen unterbrochen
  const luecken=[];for(let i=0;i<6;i+=2)luecken.push([X[i]+.2,X[i+2]-.2]);
  luecken.forEach(([a,b])=>stab(obj,20,V(a,4.1,.395),V(b,4.1,.395),.52,.12,V(0,1,0)));
  // Pfetten, Ortbretter, Traufe mit Rinne, Wellblech
  [-.5,-1.4,-2.3,-3.05].forEach((z,i)=>stab(obj,i<3?25:24,V(-.54,yr(z)-.13,z),V(9.5,yr(z)-.13,z),.16,.09,V(0,1,0)));
  for(const [id,x] of [[22,-.59],[23,9.55]])stab(obj,id,V(x,yr(1.03)-.12,1.03),V(x,yr(-3.12)-.12,-3.12),.1,.235);
  box(obj,21,-.64,9.6,4.14,4.27,1.05,1.2);box(obj,19+10,-.64,9.6,4.27,4.345,1.05,1.215);
  const TE=.41,N=Math.round(10.24/TE);
  for(let i=0;i<N;i++){const pos=[],idx=[],n=12,w=10.24/N;for(let j=0;j<=n;j++){const t=j/n,x=-.64+(i+t)*w,h=.02+.045*Math.sin(t*PI);for(const z of [1.08,-3.28])pos.push(x,yr(z)+h,z)}
    for(let j=0;j<n;j++){const a=j*2;idx.push(a,a+2,a+1,a+2,a+3,a+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(pos.length/3*2).fill(0),2));g.setIndex(idx);g.computeVertexNormals();add(obj,26+i%2,g)}
  {const g=new T.BufferGeometry(),q=[];for(const [x,z] of [[-.54,1.05],[9.5,1.05],[9.5,-3.1],[-.54,-3.1]])q.push(x,yr(z)-.03,z); // glatte Unterseite
    g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(8).fill(0),2));g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();add(obj,28,g)}

  // Lattenfelder: Oberkante, Anzahl
  [[2.08,3],[2.31,5],[2.08,3],[3.44,5],[2.08,3],[2.29,5]].forEach(([top,n],i)=>{const a=X[i]+W/2,b=X[i+1]-W/2,bot=top-(n-1)*.218-.145;
    for(let k=0;k<n;k++){const y=top-.0725-k*.218;stab(obj,30+k,V(a+.04,y,LP*y),V(b-.04,y,LP*y),.145,.05,V(0,1,LP))}
    for(const x of [a+.02,b-.02])stab(obj,35,V(x,bot-.03,LP*bot+.03),V(x,top+.03,LP*top+.03),.04,.15,V(1,0,0),{can:1})});

  // Deck: Felder mit wechselnder Dielenrichtung [x0,x1,z0,z1,längs]
  [[7.68,9.31,-2.37,.58,1],[6.17,7.68,-3.3,1.74,0],[4.66,6.17,-5.1,1.84,1],[3.13,4.66,-5.9,1.84,0],[1.61,3.13,-5.9,1.05,0],[-.09,1.61,-6.2,.7,1]].forEach(([x0,x1,z0,z1,l],f)=>{
    const L=l?z1-z0:x1-x0,n=Math.round(L/.38),w=L/n,o=50+f*3;
    for(let i=0;i<n;i++)l?box(obj,o+i%3,x0,x1,-.05,0,z0+i*w,z0+(i+1)*w):box(obj,o+i%3,x0+i*w,x0+(i+1)*w,-.05,0,z0,z1);
    box(obj,70+f,x0+(f<5?0:.03),x1-(f?0:.03),GR,-.05,z0+.03,z1-.03,{can:1})});

  // Regentank aus Wellblech
  const tx=-.673,tz=.453,R=.535,ring=(id,p)=>{const g=new T.LatheGeometry(P(p),72);g.translate(tx,0,tz);add(obj,id,g,{can:1})};
  const Y0=-.12,Y1=2.75,NW=13,hw=(Y1-Y0)/NW;
  for(let i=0;i<NW;i++)ring(i===NW-2?39:37+i%2,Array.from({length:13},(_,j)=>[R+(i===NW-2?.03:.045*Math.sin(j/12*PI)),Y0+hw*(i+j/12)]));
  ring(40,[[R,Y1],[R+.03,Y1],[R+.03,Y1+.03],[R-.02,Y1+.03],[0,Y1+.05]]);
  rohr(42,[V(0,4.16,1.12),V(0,3.72,.53),V(0,2.89,.53),V(-.85,2.89,.45)],.065);
  rohr(43,[V(-.16,2.6,.5),V(.06,2.6,.5),V(.06,.82,.5),V(.02,.1,1.12)],.08);
  rohr(44,[V(-.14,2.42,.72),V(-.1,2.42,.76),V(-.1,.3,.76)],.016);
  root.add(obj);

  // Umgebung: Boden, Pflanzkübel, Tafel
  box(env,100,-3.2,11.6,-.5,GR,-8,5.2);
  box(env,101,-1.4,-.1,GR,-.12,-.25,1.15);
  for(const [x,z,k] of [[5.4,-5.75,0],[-.6,-5.7,1]]){const g=new T.LatheGeometry(P([[0,GR],[.42,GR],[.5,.05],[.54,.38],[.48,.38],[.46,.3],[0,.3]]),56);g.translate(x,0,z);add(env,102+k,g);
    for(const y of [-.02,.22]){const b=new T.LatheGeometry(P([[.505+(y>0?.02:-.01),y],[.515+(y>0?.02:-.01),y+.07]]),56);b.translate(x,0,z);add(env,104,b,{can:1})}}
  const tafel=new T.Group(),c=document.createElement('canvas');c.width=1024;c.height=800;{const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,800);x.fillStyle='#fff';x.textAlign='center';
    x.font='600 60px "Arial Narrow",Arial,sans-serif';x.fillText('Welcome to the',512,100);x.font='700 150px "Arial Narrow",Arial,sans-serif';x.fillText('DISCOVERY',512,245,940);x.fillText('GARDEN',512,390,940);
    x.fillRect(60,440,904,10);x.font='700 92px "Arial Narrow",Arial,sans-serif';x.fillText('2027 KIDS EXPLORER DAYS',512,560,900);x.font='600 80px "Arial Narrow",Arial,sans-serif';x.fillText('WEDNESDAYS 10AM - 2PM',512,690,900)}
  const map=new T.CanvasTexture(c);map.anisotropy=8;
  for(const s of [-1,1])box(tafel,110,s*.88-.075,s*.88+.075,GR,.79,-.08,.06,{wood:1});
  box(tafel,111,-.955,.955,.79,.94,-.09,.09);box(tafel,111,-.955,.955,2.26,2.41,-.09,.09);box(tafel,112,-.955,-.81,.94,2.26,-.09,.09);box(tafel,112,.81,.955,.94,2.26,-.09,.09);
  box(tafel,113,-.81,.81,.94,2.26,-.06,.0);
  const bl=new T.PlaneGeometry(1.62,1.32);bl.translate(0,1.6,.01);add(tafel,114,bl,{map});
  const pl=new T.CylinderGeometry(.17,.17,.04,48);pl.rotateX(PI/2);pl.translate(-.02,2.4,.12);add(tafel,115,pl,{can:1});
  tafel.position.set(3.53,0,3.79);tafel.rotation.y=.038;env.add(tafel);
  root.add(env);root.updateMatrixWorld(true);
  return{titel:'Gartenpavillon',schluessel:'gartenpavillon-v1',datei:'gartenpavillon',groesse:12.4,objekt:obj,umgebung:env,
    // Tafel nur zeigen, wenn man von der Straße schaut
    umgebungSichtbar:c=>{tafel.visible=c.position.z>5;return c.position.y>.1},
    root,axes:[[V(-1.7,0,0),V(10.6,0,0)],[V(0,0,2.6),V(0,0,-7)],[V(9,0,2.6),V(9,0,-5.4)]]};
}});
