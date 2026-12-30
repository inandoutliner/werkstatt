// Trinkbrunnen. Maße aus drei Fotos zurückgerechnet: Zylinderradius = 2 Einheiten.
// y oben, Boden bei y=0, Nische vorne bei +z, Hahn links bei -x. Winkel a: 0 = vorne, positiv = rechts.
(self.MODELLE??=[]).push({id:'trinkbrunnen',name:'Trinkbrunnen',beschreibung:'Zeichnung des Trinkbrunnens, drehbar',start:'Von vorne rechts',format:'hoch',
  blatt:(w,h)=>w<h?h/w:1.22, // Zoomfaktor je Blattformat
  ansichten:{'Von vorne rechts':[35,30,14.6],'Von vorne links':[-31,5,14.4],'Von hinten':[149,40,14.6],'Frontal':[0,0,14.4],'Rechte Seite':[90,0,14.4],'Linke Seite':[-90,0,14.4],'Rückseite':[180,10,14.4],'Von oben':[0,88,9],'Isometrie':[45,35,14.8]}, // Winkel links/rechts, oben/unten, Bildgröße
  anleitung:[['Säule mit Nische',1,[['1 3-7 9 15']]],['Trinkhahn',1,[['41-47',0,2,0]]],['Tropfsieb',1,[[2,0,1.7,0]]],['Druckknopf',1,[['10 11',0,0,3]]],['Schild',1,[[12,0,1.2,3]]],['Ablaufsieb',1,[[8,0,-.4,3.4,{p:[[0,5.7,1.24]]}]]],
    ['Wartungsklappe',1,[['13 14',0,0,-4]]],['Klappenschraube',6,[['16-21',0,0,-5.6,{p:[[1.6,9,-1.3],[-1.6,9,-1.3],[1.6,2,-1.3],[-1.6,2,-1.3]]}]]],['Fußring',1,[[30,0,-2.6,0,{p:[[2.3,.1,0],[-2.3,.1,0]]}]]],['Fußschraube',5,[['31-40',0,-1.1,0,{p:[]}]]]],
  bau(T){
  const V=(x,y,z)=>new T.Vector3(x,y,z), P=a=>a.map(([r,y])=>new T.Vector2(r,y)), PI=Math.PI;
  const root=new T.Group(), obj=new T.Group(), env=new T.Group(), zaun=new T.Group();
  const add=(g,id,geo,o={})=>{const m=new T.Mesh(geo);m.userData={id,wood:0,map:null,glass:0,can:0,...o};g.add(m);return m};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const R=2,H=11.77,NY0=5.68,NY1=9.6,HA=.67;
  // Haut aus Ringen, Enden geschlossen
  const loft=(rings,n)=>{
    const pos=[],idx=[];rings.forEach(r=>r.forEach(p=>pos.push(p.x,p.y,p.z)));
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
    for(const [k,flip] of [[0,0],[rings.length-1,1]]){
      const c=V(0,0,0),s=pos.length/3;rings[k].forEach(p=>c.add(p));c.divideScalar(n);
      rings[k].forEach(p=>pos.push(p.x,p.y,p.z));pos.push(c.x,c.y,c.z);
      for(let j=0;j<n;j++){const a=s+j,b=s+(j+1)%n;flip?idx.push(a,b,s+n):idx.push(b,a,s+n)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
  const along=(geo,a,b)=>{const d=b.clone().sub(a);geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));geo.translate(a.x,a.y,a.z);return geo};
  // Gewölbtes Blech: r darf vom Winkel abhängen
  const blech=(r,a0,a1,y0,y1,n=48)=>{const pos=[],uv=[],idx=[],f=typeof r==='function'?r:()=>r;
    for(let i=0;i<=n;i++){const t=i/n,a=lerp(a0,a1,t);for(const k of [0,1]){pos.push(f(a)*Math.sin(a),k?y1:y0,f(a)*Math.cos(a));uv.push(t,k)}}
    for(let i=0;i<n;i++){const a=i*2;idx.push(a,a+2,a+1,a+2,a+3,a+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g};
  const eben=(pts,uvs)=>{const g=new T.BufferGeometry(),q=[],u=[];for(let i=1;i<pts.length-1;i++)for(const k of [0,i,i+1]){q.push(...pts[k]);u.push(...(uvs?uvs[k]:[0,0]))}
    g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();return g};
  const tafel=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#000';f(x);const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
  // Lochblech: x,z in Einheiten
  const LOCH=.15,loch=tafel(1024,1024,x=>{const s=1024/3,d=LOCH*s;for(let j=0;j*d*.866<1024;j++)for(let i=0;i<1024/d+1;i++){x.beginPath();x.arc((i+(j%2)/2)*d,j*d*.866,d*.33,0,7);x.fill()}});

  // Mantel mit Ausschnitt, Deckel mit Tropfen (gleiche Nummer: eine Blechhülle)
  for(const [a,b] of [[.1,NY0],[NY0,NY1],[NY1,H-.1]])add(obj,1,blech(R,HA,2*PI-HA,a,b,120));
  add(obj,1,blech(R,-HA,HA,.1,NY0,40));
  add(obj,1,blech(R,-HA,HA,NY1,H-.1,40));
  const tr=[];{const cx=.72,r=.64,tip=-1.15; // Tropfen: Kreis plus geschwungene Flanken zur Spitze
    const w0=1.95,px=cx+r*Math.cos(w0),pz=r*Math.sin(w0),L=px-tip,m=Math.tan(w0-PI/2);
    for(let i=-32;i<=32;i++){const a=w0*i/32;tr.push([cx+r*Math.cos(a),r*Math.sin(a)])}
    const fl=[];for(let i=1;i<20;i++){const t=i/20,h=(2*t*t*t-3*t*t+1)*pz-(t*t*t-2*t*t+t)*L*m;fl.push([px-L*t,Math.max(.01,h)])}
    fl.forEach(p=>tr.push(p));tr.push([tip,0]);fl.reverse().forEach(p=>tr.push([p[0],-p[1]]))}
  const kreis=new T.Shape([...Array.from({length:40},(_,i)=>lerp(-HA,HA,i/40)),...Array.from({length:120},(_,i)=>lerp(HA,2*PI-HA,i/120))].map(a=>new T.Vector2(R*Math.sin(a),-R*Math.cos(a))));
  kreis.holes.push(new T.Path(tr.map(p=>new T.Vector2(...p)).reverse()));
  const deckel=new T.ExtrudeGeometry(kreis,{depth:.1,bevelEnabled:false});deckel.rotateX(-PI/2);deckel.translate(0,H-.1,0);add(obj,1,deckel);
  const sieb=new T.ShapeGeometry(new T.Shape(tr.map(p=>new T.Vector2(...p))));{const p=sieb.attributes.position,u=sieb.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+1.5)/3,(p.getY(i)+1.5)/3)}
  sieb.rotateX(-PI/2);sieb.translate(0,H-.085,0);add(obj,2,sieb,{map:loch});

  // Nische: Kasten, der sich nach hinten verjüngt
  const jx=R*Math.sin(HA),jz=R*Math.cos(HA),bx=.64,bz=.49;
  const bogen=y=>Array.from({length:33},(_,i)=>{const a=lerp(HA,-HA,i/32);return[R*Math.sin(a),y,R*Math.cos(a)]});
  add(obj,3,eben([[-bx,NY0,bz],[bx,NY0,bz],[bx,NY1,bz],[-bx,NY1,bz]]));
  add(obj,4,eben([[-jx,NY0,jz],[-bx,NY0,bz],[-bx,NY1,bz],[-jx,NY1,jz]]));
  add(obj,5,eben([[bx,NY0,bz],[jx,NY0,jz],[jx,NY1,jz],[bx,NY1,bz]]));
  add(obj,6,eben([[-bx,NY0,bz],[bx,NY0,bz],...bogen(NY0)]),{can:1});
  add(obj,7,eben([[-bx,NY1,bz],[bx,NY1,bz],...bogen(NY1)]));
  const abl=new T.CircleGeometry(.54,48);{const p=abl.attributes.position,u=abl.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+1.5)/3,(p.getY(i)+1.5)/3)}
  abl.rotateX(-PI/2);abl.translate(0,NY0+.02,1.24);add(obj,8,abl,{map:loch});
  const aus=new T.CylinderGeometry(.06,.06,.22,24);aus.translate(0,NY1-.1,1.24);add(obj,9,aus);

  // Druckknopf und Schild
  add(obj,10,along(new T.LatheGeometry(P([[0,-.02],[.27,-.02],[.27,.07],[.24,.1],[0,.1]]),48),V(0,10.69,R),V(0,10.69,R+1)));
  add(obj,11,along(new T.LatheGeometry(P([[.19,.08],[.19,.2],...Array.from({length:10},(_,i)=>[.19*Math.cos((i+1)/10*PI/2),.2+.12*Math.sin((i+1)/10*PI/2)])]),48),V(0,10.69,R),V(0,10.69,R+1)),{can:1});
  const schild=tafel(1024,524,x=>{x.fillRect(0,0,1024,10);x.fillRect(0,514,1024,10);
    x.beginPath();x.moveTo(205,38);x.bezierCurveTo(225,95,262,120,262,160);x.arc(205,160,57,0,PI);x.bezierCurveTo(148,120,185,95,205,38);x.lineWidth=9;x.stroke();
    x.beginPath();x.arc(205,160,50,.1,PI-.1);x.fill();
    x.font='700 104px Georgia,"Times New Roman",serif';x.fillText('mountain',300,118);x.fillText('fresh.',300,210);
    x.textAlign='center';x.font='500 58px Arial,sans-serif';x.fillText('Purified Drinking Water Systems',512,300,900);
    x.font='500 42px Arial,sans-serif';x.fillText('Sales & Service',512,350);
    x.font='700 60px Arial,sans-serif';x.fillText('0800 787 342',512,412);x.fillText('www.mountainfresh.co.nz',512,478,860)});
  add(obj,12,blech(R+.02,-.288,.288,11.03,11.62,24),{map:schild});

  // Wartungsklappe hinten: oben offener Spalt, zur Mitte hin gewölbt
  const K0=2.23,K1=2*PI-K0,kr=a=>R+.025+.11*Math.sin((a-K0)/(K1-K0)*PI)**.8,KT=9.22;
  add(obj,13,blech(kr,K0,K1,.55,KT,64));
  const spalt=(y,id)=>{const g=blech(R,K0,K1,0,1,64),p=g.attributes.position;for(let i=0;i<=64;i++){const a=lerp(K0,K1,i/64);p.setXYZ(i*2,kr(a)*Math.sin(a),y,kr(a)*Math.cos(a));p.setXYZ(i*2+1,(R-.005)*Math.sin(a),y,(R-.005)*Math.cos(a))}g.computeVertexNormals();add(obj,id,g)};
  spalt(KT,14);spalt(.55,13);
  add(obj,15,blech(a=>R+.012,K0,K1,KT,9.45,64));
  let id=16;
  for(const a of [K0+.07,K1-.07])for(const y of [KT-.18,5.56,2])add(obj,id,along(new T.SphereGeometry(.085,20,12),V(kr(a)*Math.sin(a),y,kr(a)*Math.cos(a)),V(2*R*Math.sin(a),y,2*R*Math.cos(a)))),id++;

  // Fußflansch mit fünf Schrauben
  add(obj,30,new T.LatheGeometry(P([[R-.02,.12],[2.6,.12],[2.615,.1],[2.615,0],[R-.02,0]]),120),{can:1});
  for(let k=0;k<5;k++){const a=.62+k*2*PI/5,x=2.33*Math.sin(a),z=2.33*Math.cos(a);
    const s=new T.CylinderGeometry(.14,.14,.03,32);s.translate(x,.135,z);add(obj,31+k,s);
    const b=new T.CylinderGeometry(.1,.1,.12,6).toNonIndexed();b.computeVertexNormals();b.translate(x,.2,z);add(obj,36+k,b)}

  // Trinkhahn: Fuß, schräges Ventil mit Kappe, Düse, Mundschutz
  const ring=(cx,y,r,kip=0)=>Array.from({length:48},(_,j)=>{const a=-j/48*2*PI;return V(cx+r*Math.cos(a),y+kip*Math.cos(a),r*Math.sin(a))});
  const HX=-1.48;
  add(obj,41,loft([ring(HX,H,.33),ring(HX,H+.05,.33)],48));
  add(obj,42,loft([ring(HX,H+.05,.29),ring(HX+.02,H+.3,.315),ring(HX+.04,H+.55,.345,-.03)],48));
  const v0=V(HX-.02,H+.12,0),v1=V(-1.76,12.55,0);
  add(obj,43,along(new T.LatheGeometry(P([[0,0],[.23,0],[.25,.68],[.27,.7],[0,.7]]),48),v0,v1));
  add(obj,44,along(new T.LatheGeometry(P([[.2,.7],[.2,.75],[.26,.76],[.26,.84],[.22,.87],[0,.87]]),48),v0,v1),{can:1});
  add(obj,45,along(new T.LatheGeometry(P([[.15,.86],[.15,.94],[.12,.97],[0,.97]]),40),v0,v1));
  const n0=V(-1.27,H+.5,0);
  add(obj,46,along(new T.LatheGeometry(P([[.15,0],[.13,.07],[.09,.09],[.08,.15],[.04,.15],[.035,.08],[0,.08]]),40),n0,V(-1.22,H+1.5,0)));
  const mitte=new T.CatmullRomCurve3([V(-1.55,12.2,0),V(-1.47,12.5,0),V(-1.27,12.82,0),V(-.92,13.06,0)]),bl=[];
  for(let i=0;i<=36;i++){const t=i/36,p=mitte.getPoint(t),d=mitte.getTangent(t),n=V(d.y,-d.x,0); // n zeigt zur Düse
    const w=.03+.27*Math.min(1,.7+t*1.2)*Math.sqrt(Math.max(0,1-Math.max(0,(t-.45)/.55)**2.4));
    bl.push(Array.from({length:48},(_,j)=>{const a=-j/48*2*PI,s=Math.cos(a),q=.03*Math.sin(a)+.13*s*s*(1-t*.6);return p.clone().add(V(n.x*q,n.y*q,w*s))}))}
  add(obj,47,loft(bl,48),{can:1});
  root.add(obj);

  // Umgebung: Asphalt, Holzkante, blauer Deckel, Zaun
  const box=(g,id,x0,x1,y0,y1,z0,z1,o)=>{const b=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);b.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);add(g,id,b,o)};
  box(env,100,-8,9,-.35,0,-4.9,5.5);box(env,101,-8,9,-.35,.25,-5.2,-4.9,{});
  const dx=3.83,dz=-.75,sch=(id,r,y0,y1)=>{const g=new T.CylinderGeometry(r,r,y1-y0,72);g.translate(dx,(y0+y1)/2,dz);add(env,id,g)};
  sch(102,1.08,-.05,.03);sch(103,.98,0,.06);
  const e=V(Math.sin(.6),0,Math.cos(.6)),f=V(e.z,0,-e.x),pt=(a,b,y)=>V(dx+e.x*a+f.x*b,y,dz+e.z*a+f.z*b);
  const steg=(id,a,b,w,y)=>{const d=b.clone().sub(a),g=new T.BoxGeometry(w,.04,d.length());g.rotateY(Math.atan2(d.x,d.z));g.translate((a.x+b.x)/2,y,(a.z+b.z)/2);add(env,id,g)};
  steg(104,pt(.55,0,0),pt(-.45,-.42,0),.13,.08);steg(104,pt(.55,0,0),pt(-.45,.42,0),.13,.08);steg(105,pt(.12,0,0),pt(-.16,0,0),.09,.1);
  for(const [a,b] of [[.62,.45],[.62,-.45],[.2,.62],[.2,-.62],[-.2,.74],[-.2,-.74],[-.7,.3],[-.7,-.3],[-.72,0],[-.45,0]])steg(106,pt(a+.08,b,0),pt(a-.08,b,0),.16,.075);
  const ZZ=-6.2,XS=[-18,-1,16];
  XS.forEach((x,i)=>{const g=new T.LatheGeometry(P([[.5,-.35],[.5,11.75],[.62,11.8],[.62,11.95],[.52,12],[.62,12.05],[.62,12.2],[.4,12.28],...Array.from({length:24},(_,k)=>{const a=-1.0+k/23*(PI/2+1.0);return[Math.max(0,.66*Math.cos(a)),12.9+.66*Math.sin(a)]})]),56);g.translate(x,0,ZZ);add(zaun,110+i,g)});
  let zi=120;for(let k=0;k<2;k++){const a=XS[k]+1.1,b=XS[k+1]-1.1,z0=ZZ-.1,z1=ZZ+.1;
    box(zaun,zi,a,b,11.1,11.3,ZZ-.2,ZZ+.2);box(zaun,zi,a,b,1.2,1.4,ZZ-.2,ZZ+.2);box(zaun,zi,a,a+.2,1.2,11.3,ZZ-.2,ZZ+.2);box(zaun,zi,b-.2,b,1.2,11.3,ZZ-.2,ZZ+.2);
    for(let i=1;i<12;i++){const x=lerp(a+.1,b-.1,i/12);box(zaun,zi,x-.09,x+.09,1.4,11.1,z0,z1)}
    for(const y of [2.6,9.3]){box(zaun,zi+1,XS[k]+.4,a,y-.3,y+.3,z0,z1);box(zaun,zi+1,b,XS[k+1]-.4,y-.3,y+.3,z0,z1)}
    zi+=2}
  env.add(zaun);root.add(env);root.updateMatrixWorld(true);
  return{titel:'Trinkbrunnen',schluessel:'trinkbrunnen-v1',datei:'trinkbrunnen',groesse:15.7,
    objekt:obj,umgebung:env,
    // von hinten verschwindet nur der Zaun, von unten die ganze Umgebung
    umgebungSichtbar:c=>{zaun.visible=c.position.z>ZZ+1.5;return c.position.y>.3},
    root,axes:[[V(0,-1,0),V(0,13.9,0)]]};
}});
