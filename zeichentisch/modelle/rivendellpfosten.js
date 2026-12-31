// Geschnitzter Holzpfosten mit Pyramidendach und drei Tafeln. Maße aus sieben Fotos zurückgerechnet.
// Einheit = halbe Pfostenbreite, y oben, Boden y=0. Seiten im Pfosten: B +z, A -x, C -z, D +x (glatt, ohne Feld).
// Am Ende um 90 Grad gedreht, damit die beiden Schauseiten A (jetzt vorn) und B (jetzt rechts) im Licht liegen.
(self.MODELLE??=[]).push({id:'rivendellpfosten',name:'Rivendell-Pfosten',beschreibung:'Zeichnung des geschnitzten Rivendell-Pfostens, drehbar',start:'Schräg von rechts',format:'lang',
  blatt:(w,h)=>w<h?1.2:w>h?1.3:1.12,
  ansichten:{'Schräg von rechts':[48,8,16],'Vorne':[0,2,16],'Rechte Seite':[90,2,16],'Rückseite schräg':[-130,8,16],'Glatte Seite':[142,6,16],'Froschblick':[56,-22,15.4],'Von oben':[50,42,15],'Isometrie':[45,35,15.4]},
  bau(T){
  const {V,lerp,add,box,kurve}=HILFE(T),PI=Math.PI,root=new T.Group(),obj=new T.Group(),env=new T.Group(),H=18.43,W={wood:1};
  const TF=.17,TK=.32; // Tiefe der Felder und des Kopfes
  // Maserung feiner und senkrechter: Punkte gestreckt ablegen, das Teil gleicht es wieder aus. Seiten C und D einfach statt doppelt schraffiert
  const KX=2.17,KY=.437,DREH=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-PI/2)),SCHATTEN=V(.62,.74,-.26).normalize().applyMatrix3(DREH);
  const holz=m=>{if(!m.userData.wood)return m;const g=m.geometry,n=g.attributes.normal,q=V(0,0,0);
    if(m.userData.id<10)for(let i=0;i<n.count;i++){q.fromBufferAttribute(n,i);if(q.x>.99||q.z<-.99){q.copy(SCHATTEN)}n.setXYZ(i,q.x,q.y,q.z)}
    for(let i=0;i<n.count;i++)n.setXYZ(i,n.getX(i)*KX,n.getY(i)*KY,n.getZ(i)*KX);
    const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*KX,p.getY(i)*KY,p.getZ(i)*KX);m.scale.set(1/KX,1/KY,1/KX);return m};
  // Seite: u nach rechts, y hoch, z nach außen (z=0 ist die Oberfläche). Geometrie wird direkt in Weltmaße umgerechnet
  const SEITE={A:[V(0,0,1),V(-1,0,0)],B:[V(1,0,0),V(0,0,1)],C:[V(-1,0,0),V(0,0,-1)],D:[V(0,0,-1),V(1,0,0)]};
  const an=(s,id,geo,o)=>{const [U,N]=SEITE[s];geo.applyMatrix4(new T.Matrix4().makeBasis(U,V(0,1,0),N).setPosition(N));return holz(add(obj,id,geo,o))};
  const P2=p=>p.map(([x,y])=>new T.Vector2(x,y)),form=p=>new T.Shape(P2(p));
  const platte=(s,id,sh,z0,z1,o)=>{const g=new T.ExtrudeGeometry(sh,{depth:z1-z0,bevelEnabled:false});g.translate(0,0,z0);return an(s,id,g,o)};
  const spiegel=p=>[...p,...p.slice().reverse().map(([x,y])=>[-x,y])];
  const glatt=(p,n)=>new T.CatmullRomCurve3(p.map(([x,y])=>V(x,y,0)),false,'centripetal').getPoints(n).map(q=>[q.x,q.y]);

  // Feld: Spitzbogen oben, unten zwei Nasen, darunter schmaler bis zur Schwelle. Rechte Hälfte von oben nach unten
  const bogen=glatt([[0,15.52],[.09,15.3],[.23,15],[.4,14.5],[.505,14],[.57,13.5],[.6,12.9]],40);
  const feld=spiegel([...bogen,[.6,4.27],[.5,4.27],...glatt([[.45,4.24],[.4,4.16],[.4,4.07]],8),...glatt([[.4,4.07],[.31,4.03],[.265,3.91],[.29,3.78],[.36,3.7],[.44,3.68]],20),[.44,2.5]]);
  // Kopf: Öffnung hinter dem Rankenwerk, die unteren Ränder liegen unter den Ranken
  const kopf=spiegel([...glatt([[0,17.86],[.12,17.85],[.2,17.79]],8),[.6,17.7],[.6,15.2],[.57,15.04],[.42,15.22],[.25,15.42],[.1,15.6],[0,15.66]]);
  const loch=(p,...l)=>{const s=form(p);l.forEach(q=>s.holes.push(new T.Path(P2(q))));return s};
  const re=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];

  holz(box(obj,3,-.68,.68,0,H,-.68,.68,W));holz(box(obj,5,.68,1.006,0,H,-.997,.997,W));
  for(const s of['A','B','C']){platte(s,1,loch(re(-1,1,0,H),feld,kopf),-TF,0,W);platte(s,2,loch(re(-.83,.83,0,H),kopf),-TK,-TF,W)}
  // Dach
  {const e=[[-1,1],[1,1],[1,-1],[-1,-1]],p=[];e.forEach(([x,z],i)=>{const [a,b]=e[(i+1)%4];p.push(x,H,z,a,H,b,0,H+.84,0)});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();add(obj,4,g)}

  // Ranken: vier geschnitzte Stränge, die abwechselnd über- und untereinander laufen. Punkte [u,y,Tiefe der Oberkante,halbe Breite]
  const innen=o=>[[-.3,18.05,-.09,.1],[-.27,17.72,-.05,.1],[-.2,17.3,-.04,.105],[0,16.85,o?0:-.12,.115],[.24,16.33,o?-.13:0,.115],[.47,15.88,-.05,.1],[.6,15.5,-.03,.1],[.67,15.05,-.02,.08],[.7,14.7,-.06,.05]];
  const aussen=o=>[[-.5,18.05,-.09,.1],[-.5,17.6,-.04,.1],[-.47,17.1,-.03,.11],[-.39,16.67,-.03,.115],[-.24,16.27,o?0:-.13,.12],[0,15.78,o?-.12:.02,.125],[.2,15.42,o?-.03:.012,.12],[.36,15.1,-.02,.115],[.48,14.75,-.03,.1],[.56,14.4,-.08,.07]];
  const ranke=(s,id,pts,sp)=>{const n=110,m=28,d=.12,P=[],I=[],k=kurve(pts.map(([u,y,z,b],i)=>[i/(pts.length-1),u,y,z,b]));
    for(let i=0;i<=n;i++){const t=i/n,[u,y,z,b]=k(t),q=k(Math.min(1,t+.004)),r=k(Math.max(0,t-.004)),l=Math.hypot(q[0]-r[0],q[1]-r[1]),nx=(q[1]-r[1])/l,ny=-(q[0]-r[0])/l;
      for(let j=0;j<m;j++){const a=j/m*2*PI,c=Math.cos(a)*b,h=z-d+Math.sin(a)*d;P.push(sp*(u+nx*c),y+ny*c,h)}}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;sp>0?I.push(a,a+m,b,b,a+m,b+m):I.push(a,b,a+m,b,b+m,a+m)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return an(s,id,g)};
  ['A','B','C'].forEach((s,i)=>{const n=10+i*4;ranke(s,n,innen(1),1);ranke(s,n+1,innen(0),-1);ranke(s,n+2,aussen(0),1);ranke(s,n+3,aussen(1),-1)});

  // Risse, Äste und Beilhiebe als schmale schwarze Bänder dicht über der Fläche
  const sw=(()=>{const c=document.createElement('canvas');c.width=c.height=4;c.getContext('2d').fillRect(0,0,4,4);return new T.CanvasTexture(c)})();
  const TINTE={wood:0,map:sw},E=.005;
  const band=(P,I,z,ps,b,spitz=1)=>{const n=ps.length;ps.forEach((p,i)=>{const q=ps[Math.min(n-1,i+1)],r=ps[Math.max(0,i-1)],l=Math.hypot(q[0]-r[0],q[1]-r[1])||1,w=b/2*(spitz?Math.min(1,.25+4*Math.min(i,n-1-i)/n):1),k=P.length/3;
      P.push(p[0]-(q[1]-r[1])/l*w,p[1]+(q[0]-r[0])/l*w,z,p[0]+(q[1]-r[1])/l*w,p[1]-(q[0]-r[0])/l*w,z);if(i)I.push(k-2,k-1,k,k-1,k+1,k)})};
  const zeichne=(s,id,z,f)=>{const P=[],I=[];f({
      riss:(p,b=.022)=>band(P,I,z,glatt(p,p.length*8),b),
      ast:(u,y,a,b,r=2)=>{for(let k=0;k<r;k++){const e=1-k*.42;band(P,I,z,Array.from({length:33},(_,i)=>[u+Math.cos(i/16*PI)*a*e,y+Math.sin(i/16*PI)*b*e]),.013,0)}},
      punkt:(u,y,a,b)=>{const k=P.length/3;P.push(u,y,z);for(let i=0;i<24;i++)P.push(u+Math.cos(i/12*PI)*a,y+Math.sin(i/12*PI)*b,z);for(let i=0;i<24;i++)I.push(k,k+1+i,k+1+(i+1)%24)},
      hieb:(p,b)=>band(P,I,z,p,b)});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();an(s,id,g,TINTE)};
  const F=-TF+E;
  zeichne('A',2,F,z=>{z.riss([[0,11.55],[-.02,10.97],[.05,10.6],[0,9.83],[-.05,9.1],[-.15,8.6],[-.2,8.1],[-.09,7.5],[-.06,7],[-.09,6.4],[-.06,5.9],[-.07,5.27],[-.13,4.55]],.03);
    z.riss([[.41,6],[.375,5.5],[.4,5.1]]);z.riss([[.16,6],[.135,5],[.1,4.5],[.07,4.1]]);z.riss([[.47,10.9],[.5,9.6],[.5,8.2],[.52,6.9]],.018);
    z.ast(-.23,9.17,.12,.12);z.ast(.17,7.5,.1,.13);z.ast(.4,6.55,.09,.13);
    // Beilhiebe: quer laufende, leicht hängende Kerben, immer wieder unterbrochen
    const h=(i,j)=>{const s=Math.sin(i*12.98+j*78.23)*43758.5;return s-Math.floor(s)};
    for(let i=0;i<46;i++){const y=4.35+i*.138;for(let j=0;j<4;j++){if(h(i,j)<.16)continue;const a=-.36+j*.225+h(i,j+9)*.04,b=a+.19+h(i+5,j)*.05;
      if([[-.23,9.17],[.17,7.5],[.4,6.55]].some(([u,v])=>Math.abs((a+b)/2-u)<.19&&Math.abs(y-v)<.15))continue;
      z.hieb(Array.from({length:9},(_,k)=>{const u=lerp(a,b,k/8);return[u,y+.05*Math.sin((u+.4)*3.2)+.005*Math.sin(k*1.1+i)+h(i,1)*.03]}),.016)}}});
  zeichne('A',1,E,z=>{z.punkt(.75,13.97,.045,.05);z.riss([[-.21,2.05],[-.2,1.2],[-.22,.3]]);z.riss([[.12,2.05],[.13,1.1],[.1,.2]]);z.ast(-.8,9.6,.05,.06,1);z.riss([[-.3,18.4],[-.31,18.1],[-.3,17.92]]);z.riss([[-.05,18.4],[-.06,18.15]],.016)});
  zeichne('B',2,F,z=>{z.riss([[-.3,9.6],[-.29,8.5],[-.2,7.43],[-.15,6.3]]);z.riss([[.04,6.5],[.05,5.8],[0,5.6],[-.02,5.27],[-.03,4.55],[0,4.1],[-.02,3.4],[-.03,2.6]],.03);
    z.riss([[-.36,6.1],[-.43,5.6],[-.35,5.2],[-.32,4.55]]);z.riss([[-.2,6.4],[-.18,5.8],[-.12,5.5]],.016);z.riss([[-.2,3.6],[-.21,2.6]]);z.riss([[.17,3.5],[.16,2.6]]);z.riss([[.26,6.2],[.27,4.6]],.016);z.ast(-.28,5.45,.075,.09);z.ast(-.2,8.53,.07,.09)});
  zeichne('B',1,E,z=>{z.riss([[-.21,2.44],[-.22,1.4],[-.2,.5]]);z.riss([[.17,2.44],[.19,1.4],[.18,.25]],.026);z.riss([[.44,2.44],[.45,1.6],[.43,.7]],.016);z.riss([[-.73,3],[-.71,1.9],[-.74,1]],.016);z.ast(-.88,10.4,.06,.1);z.riss([[.05,18.4],[.06,18.05]],.02);z.riss([[-.62,15.6],[-.6,14.4],[-.61,13.3]],.016)});
  zeichne('C',2,F,z=>{z.riss([[-.23,11.55],[-.27,10.8],[-.32,9.97],[-.4,8.97],[-.48,8.1],[-.5,7.1]],.026);z.riss([[.07,11.55],[.02,9.83],[-.05,8.7],[-.11,8.1],[-.18,6.8],[-.25,6],[-.31,5.15]],.03);
    z.riss([[.4,11.3],[.39,8.97],[.27,8.1],[.2,7.4],[.13,6],[.07,5.27],[.075,4.85],[0,4.55],[.005,3.88]],.034);z.riss([[.17,4.67],[.12,4.4],[.16,4.06],[.19,3.45],[.08,2.97],[.075,2.6]],.034);z.riss([[-.16,5.5],[-.145,4.8],[-.27,4.5],[-.27,4]]);
    z.riss([[-.47,5.3],[-.52,4.95],[-.58,4.7]]);z.riss([[-.2,3.1],[-.19,2.7]],.016);z.ast(-.33,4.72,.12,.13);z.ast(-.1,3.4,.12,.15);z.ast(.11,8.63,.07,.1)});
  zeichne('C',1,E,z=>{z.riss([[.075,2.44],[.09,1.9],[.075,1.1]],.028);z.riss([[-.47,2.44],[-.48,1.6],[-.46,.8]],.024);z.riss([[.475,2.44],[.48,1.7],[.5,.8]],.024);z.riss([[-.8,3],[-.78,2.1],[-.77,1.4]]);z.riss([[-.93,3.8],[-.96,3.45]]);
    z.ast(.68,4.03,.17,.2,3);z.ast(.74,4.78,.07,.1);z.ast(-.87,3.35,.09,.1);z.riss([[.62,4.14],[.7,4.02],[.75,3.88]],.018)});
  zeichne('D',5,E,z=>{z.riss([[.27,12.4],[.25,10],[.23,8.4],[.18,6.2],[.2,4.6]],.018);z.riss([[.62,11.4],[.61,10.3],[.62,9.5]],.022);z.riss([[.62,9.2],[.63,8],[.65,6.6],[.66,5.2]],.022);z.riss([[-.13,16.5],[-.11,14.2],[-.1,12.6]],.016);z.riss([[-.35,5],[-.33,3.2],[-.36,1.6]],.018);z.riss([[.1,3.6],[.12,2],[.1,.7]],.018);
    z.ast(.86,13.6,.08,.1);z.punkt(.86,13.6,.035,.05);z.ast(.62,9.35,.09,.12);z.punkt(.63,9.33,.04,.07);z.punkt(-.1,8.6,.06,.07);z.punkt(.25,13.05,.03,.04);z.ast(-.64,11.7,.08,.08);z.ast(-.47,6.75,.07,.08);z.punkt(-.93,7.6,.03,.05)});

  // Tafeln: eigene Zeichnungen, Text nur angedeutet, keine Fotos und keine Personen
  const u0=-.58,y0=11.6,yo=15.42,PX=230,rand=[...bogen.filter(p=>p[1]<15.44).map(([x,y])=>[Math.max(0,x-.028),y-.03])];
  const tafel=spiegel([[0,yo],...rand.slice(1),[.572,y0]]);
  const blatt=mal=>{const c=document.createElement('canvas');c.width=Math.round(1.16*PX);c.height=Math.round((yo-y0)*PX);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.setTransform(PX,0,0,-PX,-u0*PX,yo*PX);x.strokeStyle=x.fillStyle='#000';x.lineCap=x.lineJoin='round';
    const linie=(ps,b=.016)=>{x.lineWidth=b;x.beginPath();ps.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()};
    const text=(y,zeilen,l=-.48,r=.48,ab=.105)=>{for(let i=0;i<zeilen;i++){const e=i===zeilen-1?lerp(l,r,.55):r-((i*37)%11)*.008;for(let a=l;a<e;){const b=Math.min(e,a+.06+((i*7+Math.round(a*90)+90)%5)*.028);linie([[a,y-i*ab],[b,y-i*ab]],.026);a=b+.05}}};
    mal(x,linie,text);const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
  const kringel=(linie,cx,cy,r)=>linie(Array.from({length:41},(_,i)=>[cx+Math.cos(i/20*PI)*r,cy+Math.sin(i/20*PI)*r]));
  const doppel=(linie,y)=>{linie([[-.6,y],[.6,y]],.02);linie([[-.6,y-.05],[.6,y-.05]],.02)};
  const TAFEL={
    B:(x,linie,text)=>{for(const s of[-1,1])for(const d of[0,.035])linie(glatt([[0,15.08-d],[s*(.17-d),14.97],[s*(.2-d),14.8],[s*(.1-d),14.55],[-s*(.1+d),14.3],[-s*(.33+d),14.02]],40),.012);
      text(13.92,5,-.44,.44,.1);doppel(linie,13.38);text(13.2,8,-.5,.5,.092);doppel(linie,12.46);text(12.28,6)},
    A:(x,linie,text)=>{linie([[-.42,14.3],[-.26,14.72],[-.18,14.58],[0,15.02],[.12,14.66],[.2,14.78],[.42,14.3]],.02);linie([[-.1,14.76],[-.03,14.68],[.03,14.78],[.09,14.7]],.014);
      for(let i=0;i<9;i++){const a=-.42+i*.105,h=.14+((i*5)%4)*.035;linie([[a-.04,14.02],[a,14.02+h],[a+.04,14.02],[a-.04,14.02]],.014)}linie([[-.6,13.96],[.6,13.96]],.02);
      x.fillRect(-.6,13.45,1.2,.36);x.strokeStyle='#fff';text(13.68,1,-.46,.9,.1);linie([[-.3,13.54],[.3,13.54]],.02);x.strokeStyle='#000';
      text(13.27,8,-.48,.48,.094);linie([[-.6,12.5],[.6,12.5]],.02);linie(re(-.34,.34,11.86,12.34).concat([[-.34,11.86]]),.016);
      linie([[-.3,11.92],[-.3,12.1],[-.2,12.24],[-.1,12.1],[-.1,11.92]],.014);linie([[-.02,11.92],[-.02,12.16],[.1,12.29],[.22,12.16],[.22,11.92]],.014);linie([[.06,11.92],[.06,12.06],[.1,12.12],[.14,12.06],[.14,11.92]],.012)},
    C:(x,linie,text)=>{linie([[-.5,14.0],[-.34,14.36],[-.24,14.22],[-.08,14.72],[.06,14.4],[.18,14.55],[.5,14.0]],.02);kringel(linie,.1,14.86,.07);linie([[-.6,13.9],[-.2,13.96],[.2,13.88],[.6,13.94]],.016);linie([[-.6,13.74],[-.1,13.8],[.3,13.72],[.6,13.78]],.016);
      doppel(linie,13.46);text(13.22,7,-.5,.5,.098);linie([[-.6,12.5],[.6,12.5]],.02);
      linie([[-.44,11.84],[-.44,12.16],[-.36,12.38],[-.28,12.16],[-.28,11.84]],.016);linie([[-.28,12.08],[-.04,12.3],[.2,12.08],[.2,11.84]],.016);linie([[-.16,11.84],[-.16,12],[-.08,12.1],[0,12],[0,11.84]],.014);linie([[.3,12.5],[.28,12.1],[.32,11.84]],.014);linie([[.44,12.5],[.42,12.1],[.46,11.84]],.014);linie([[-.6,11.8],[.6,11.8]],.016)}};
  ['A','B','C'].forEach((s,i)=>{const id=30+i,sh=form(tafel);platte(s,id,sh,-TF,-TF+.035);
    const g=new T.ShapeGeometry(sh),p=g.attributes.position,q=g.attributes.uv;for(let k=0;k<p.count;k++){q.setXY(k,(p.getX(k)-u0)/1.16,(p.getY(k)-y0)/(yo-y0));p.setZ(k,-TF+.038)}an(s,id,g,{map:blatt(TAFEL[s])});
    [[0,15.24],[-.5,13.33],[.5,13.33],[-.5,11.72],[.5,11.72]].forEach(([u,y])=>{const c=new T.CylinderGeometry(.026,.034,.03,24);c.rotateX(PI/2);c.translate(u,y,-TF+.05);an(s,40+i,c)})});

  // Betonplatte, der Pfosten steht nahe an ihrem Rand
  box(env,100,-3.1,1.12,-.25,0,-2.7,2.9);
  root.add(obj,env);root.rotation.y=PI/2;root.updateMatrixWorld(true);
  return{titel:'Rivendell',schluessel:'rivendellpfosten-v1',datei:'rivendell-pfosten',groesse:20.5,objekt:obj,umgebung:env,umgebungSichtbar:c=>c.position.y>.2,root,axes:[]}}});
